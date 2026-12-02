from fastapi import FastAPI, HTTPException, Depends
from fastapi.encoders import jsonable_encoder
from pydantic import BaseModel
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session

from database import get_db
from models import UserQueryHistory, PinnedDashboard
from services import process_user_query, generate_insights
from seed import seed_db

app = FastAPI(title="Talking BI API")

# Setup CORS for the frontend Vite server
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)


class ConversationTurn(BaseModel):
    query: str
    sql_query: str | None = None


class QueryRequest(BaseModel):
    query: str
    user_id: str | None = None
    history: list[ConversationTurn] = []


class QueryResponse(BaseModel):
    kpis: list[str]
    time_range: str | None
    chart_types: list[str]
    suggested_colors: list[str] = []
    sql_query: str
    explanation: str
    data: list[dict]
    columns: list[str]
    insights: str | None
    follow_ups: list[str] = []
    history_id: int | None = None


class PinRequest(BaseModel):
    user_id: str
    title: str | None = None
    query_text: str
    payload: dict


def _serialize_history_row(row: UserQueryHistory) -> dict:
    return {
        "id": row.id,
        "text": row.query_text,
        "time": row.created_at.strftime("%H:%M") if row.created_at else "",
        "created_at": row.created_at.isoformat() if row.created_at else None,
        "payload": row.payload,
    }


def _serialize_pinned_row(row: PinnedDashboard) -> dict:
    return {
        "id": row.id,
        "title": row.title,
        "text": row.query_text,
        "time": row.created_at.strftime("%b %d, %H:%M") if row.created_at else "",
        "created_at": row.created_at.isoformat() if row.created_at else None,
        "payload": row.payload,
    }


@app.on_event("startup")
def on_startup():
    try:
        seed_db()
    except Exception as e:
        print(f"Error seeding DB: {e}")


@app.post("/chat", response_model=QueryResponse)
def execute_chat(request: QueryRequest, db: Session = Depends(get_db)):
    try:
        history_turns = [turn.model_dump() for turn in request.history]
        result = process_user_query(request.query, history=history_turns)

        if "error" in result:
            raise HTTPException(status_code=400, detail=result["error"])

        analysis = generate_insights(request.query, result["data"], result.get("kpis"))

        response_data = QueryResponse(
            kpis=result["kpis"],
            time_range=result["time_range"],
            chart_types=result["chart_types"],
            suggested_colors=result.get("suggested_colors", []),
            sql_query=result["sql_query"],
            explanation=result["explanation"],
            data=result["data"],
            columns=result["columns"],
            insights=analysis["insights"],
            follow_ups=analysis.get("follow_ups", []),
        )

        if request.user_id:
            encoded_payload = jsonable_encoder(response_data.model_dump(exclude={"history_id"}))
            entry = UserQueryHistory(
                user_id=request.user_id,
                query_text=request.query,
                payload=encoded_payload,
            )
            db.add(entry)
            db.commit()
            db.refresh(entry)
            response_data.history_id = entry.id

            # Keep up to 25 recent history items per user
            stale_rows = (
                db.query(UserQueryHistory)
                .filter(UserQueryHistory.user_id == request.user_id)
                .order_by(UserQueryHistory.created_at.desc(), UserQueryHistory.id.desc())
                .offset(25)
                .all()
            )
            if stale_rows:
                for stale in stale_rows:
                    db.delete(stale)
                db.commit()

        return response_data
    except HTTPException:
        raise
    except Exception as e:
        import traceback
        import sys
        print(f"Server Error in /chat: {e}", file=sys.stderr)
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=str(e))


@app.get("/history/{user_id}")
def get_history(user_id: str, db: Session = Depends(get_db)):
    rows = (
        db.query(UserQueryHistory)
        .filter(UserQueryHistory.user_id == user_id)
        .order_by(UserQueryHistory.created_at.desc(), UserQueryHistory.id.desc())
        .limit(25)
        .all()
    )
    return [_serialize_history_row(row) for row in rows]


@app.delete("/history/{user_id}/{history_id}")
def delete_history_item(user_id: str, history_id: int, db: Session = Depends(get_db)):
    row = (
        db.query(UserQueryHistory)
        .filter(UserQueryHistory.user_id == user_id, UserQueryHistory.id == history_id)
        .first()
    )
    if not row:
        raise HTTPException(status_code=404, detail="History item not found")
    db.delete(row)
    db.commit()
    return {"deleted": history_id}


@app.delete("/history/{user_id}")
def clear_history(user_id: str, db: Session = Depends(get_db)):
    db.query(UserQueryHistory).filter(UserQueryHistory.user_id == user_id).delete()
    db.commit()
    return {"cleared": True}


@app.get("/pinned/{user_id}")
def get_pinned_dashboards(user_id: str, db: Session = Depends(get_db)):
    rows = (
        db.query(PinnedDashboard)
        .filter(PinnedDashboard.user_id == user_id)
        .order_by(PinnedDashboard.created_at.desc(), PinnedDashboard.id.desc())
        .all()
    )
    return [_serialize_pinned_row(row) for row in rows]


@app.post("/pinned")
def create_pinned_dashboard(request: PinRequest, db: Session = Depends(get_db)):
    title = (request.title or request.query_text).strip() or "Pinned Dashboard"
    entry = PinnedDashboard(
        user_id=request.user_id,
        title=title,
        query_text=request.query_text,
        payload=jsonable_encoder(request.payload),
    )
    db.add(entry)
    db.commit()
    db.refresh(entry)
    return _serialize_pinned_row(entry)


@app.delete("/pinned/{user_id}/{pinned_id}")
def delete_pinned_dashboard(user_id: str, pinned_id: int, db: Session = Depends(get_db)):
    row = (
        db.query(PinnedDashboard)
        .filter(PinnedDashboard.user_id == user_id, PinnedDashboard.id == pinned_id)
        .first()
    )
    if not row:
        raise HTTPException(status_code=404, detail="Pinned dashboard not found")
    db.delete(row)
    db.commit()
    return {"deleted": pinned_id}


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)

