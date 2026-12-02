import os
import json
import sys
import pandas as pd
from sqlalchemy import text
from typing import List, Optional
from pydantic import BaseModel, Field

from langchain_groq import ChatGroq
from langchain_core.prompts import ChatPromptTemplate
from database import engine

class QueryExtraction(BaseModel):
    kpis: List[str] = Field(description="The key performance indicators to extract (e.g., total_revenue, top_products, active_customers).")
    time_range: Optional[str] = Field(description="The time range mentioned in the query (e.g., 'last 6 months', '2023').")
    chart_types: List[str] = Field(description="Recommended chart types based on the query. Allowed: 'line', 'bar', 'pie', 'scatter', 'area', 'donut', 'funnel', 'table'. Recommend EXACTLY 3 or 4 different visual charts if the user asks for 'all types'.")
    suggested_colors: List[str] = Field(description="List of CSS colors or hex codes explicitly asked for or best suited (e.g. ['#EF4444', 'blue']). Leave empty if none specified.")
    sql_query: str = Field(description="A PostgreSQL valid SQL query that accurately answers the user's request using the available schema.")
    explanation: str = Field(description="Brief explanation of what the SQL query does.")

class InsightsAndFollowUps(BaseModel):
    insights: str = Field(description="3-4 concise bullet points of crisp, business-value insights based on the data. Do not mention SQL.")
    follow_ups: List[str] = Field(description="Exactly 3 specific, relevant follow-up questions the user can click next to drill deeper into this result or explore related metrics in the database.")

llm = None

def get_llm():
    global llm
    if llm is None:
        groq_api_key = os.getenv("GROQ_API_KEY")
        if not groq_api_key or groq_api_key == "your_groq_api_key_here":
            raise ValueError("GROQ_API_KEY is not configured.")
        llm = ChatGroq(temperature=0, groq_api_key=groq_api_key, model_name="qwen/qwen3.8-27b")
    return llm

SCHEMA_CONTEXT = """
You are an expert PostgreSQL data analyst. 
You have access to the following database schema.

Table products:
- id (Integer, primary key)
- name (String)
- category (String)
- price (Float)

Table customers:
- id (Integer, primary key)
- name (String)
- region (String)

Table orders:
- id (Integer, primary key)
- customer_id (Integer, foreign key to customers.id)
- order_date (Date)
- total_amount (Float)

Table order_items:
- id (Integer, primary key)
- order_id (Integer, foreign key to orders.id)
- product_id (Integer, foreign key to products.id)
- quantity (Integer)
- price_at_purchase (Float)
"""

def _format_history_context(history: Optional[list]) -> str:
    if not history:
        return ""
    recent = history[-3:]
    lines = ["Recent conversation context (most recent last):"]
    for idx, turn in enumerate(recent, start=1):
        q = turn.get("query", "")
        sql = turn.get("sql_query") or ""
        if q:
            lines.append(f"{idx}. User asked: {q}")
            if sql:
                lines.append(f"   Prior SQL: {sql}")
    return "\n".join(lines)


def process_user_query(user_query: str, history: Optional[list] = None):
    chat_llm = get_llm()
    history_context = _format_history_context(history)
    system_prompt = (
        SCHEMA_CONTEXT
        + "\n\nGiven the user query, formulate a PostgreSQL SQL query to fetch the necessary data. "
        "Return structured JSON matching the requested model. If the user asks for colors, populate suggested_colors. "
        "If they ask for 'all types of charts', rigorously provide 3-4 diverse types from the allowed list. "
        "If the user's request is a follow-up referring to prior results (e.g., 'filter that', 'break down by region', 'compare'), "
        "use the recent conversation context below to preserve relevant filters and metrics."
    )
    if history_context:
        system_prompt += "\n\n" + history_context

    prompt = ChatPromptTemplate.from_messages([
        ("system", system_prompt),
        ("human", "{query}")
    ])
    
    structured_llm = chat_llm.with_structured_output(QueryExtraction)
    chain = prompt | structured_llm
    
    extraction_raw = chain.invoke({"query": user_query})
    
    # Handle case where LLM structured output parser returns a dict instead of Pydantic model
    if isinstance(extraction_raw, dict):
        extraction = QueryExtraction(**extraction_raw)
    else:
        extraction = extraction_raw
    
    # Execute SQL using pandas
    try:
        df = pd.read_sql_query(text(extraction.sql_query), engine)
        data = df.to_dict(orient="records")
        columns = df.columns.tolist()
    except Exception as e:
        data = []
        columns = []
        return {
            "error": str(e),
            "sql_query": extraction.sql_query
        }
        
    return {
        "kpis": extraction.kpis,
        "time_range": extraction.time_range,
        "chart_types": extraction.chart_types,
        "suggested_colors": extraction.suggested_colors,
        "sql_query": extraction.sql_query,
        "explanation": extraction.explanation,
        "data": data,
        "columns": columns
    }


def generate_insights(user_query: str, data: list, kpis: Optional[list] = None):
    chat_llm = get_llm()
    data_sample = data[:20] if data else []

    system_msg = (
        "You are an expert Data Analyst BI tool. Analyze the provided query and SQL results.\n"
        "1) Write 3-4 bullet points of crisp, business-value insights based on the data (do not mention SQL).\n"
        "2) Propose exactly 3 concise, relevant follow-up questions the user can click next to drill deeper "
        "(e.g., segment by region/category, inspect monthly trend, find top products or customers). "
        "Every follow-up MUST be answerable using only the schema below:\n"
        + SCHEMA_CONTEXT
    )
    human_msg = "User Request: {query}\nKPIs: {kpis}\nData Sample: {data}"

    try:
        structured_llm = chat_llm.with_structured_output(InsightsAndFollowUps)
        prompt = ChatPromptTemplate.from_messages([
            ("system", system_msg),
            ("human", human_msg),
        ])
        raw = (prompt | structured_llm).invoke({
            "query": user_query,
            "kpis": ", ".join(kpis or []),
            "data": str(data_sample),
        })
        parsed = InsightsAndFollowUps(**raw) if isinstance(raw, dict) else raw
        follow_ups = [q.strip() for q in (parsed.follow_ups or []) if q and q.strip()][:4]
        return {
            "insights": parsed.insights,
            "follow_ups": follow_ups,
        }
    except Exception as exc:
        print(f"Structured insights failed, using JSON fallback: {exc}", file=sys.stderr)
        fallback_prompt = ChatPromptTemplate.from_messages([
            (
                "system",
                system_msg
                + '\n\nRespond ONLY with valid JSON matching: {{"insights": "<bullet points>", "follow_ups": ["q1", "q2", "q3"]}}',
            ),
            ("human", human_msg),
        ])
        response = (fallback_prompt | chat_llm).invoke({
            "query": user_query,
            "kpis": ", ".join(kpis or []),
            "data": str(data_sample),
        })
        content = (response.content or "").strip()
        if content.startswith("```"):
            content = content.strip("`")
            if content.startswith("json"):
                content = content[4:].strip()
        try:
            parsed_json = json.loads(content)
            follow_ups = [q.strip() for q in (parsed_json.get("follow_ups") or []) if isinstance(q, str) and q.strip()][:4]
            return {
                "insights": parsed_json.get("insights") or content,
                "follow_ups": follow_ups,
            }
        except Exception:
            return {
                "insights": response.content,
                "follow_ups": [],
            }
