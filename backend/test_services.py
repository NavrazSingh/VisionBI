import os
from services import process_user_query
from dotenv import load_dotenv

load_dotenv()

def test_query():
    query = "Show me total revenue by category"
    try:
        result = process_user_query(query)
        print("SQL Query:", result.get("sql_query"))
        print("Explanation:", result.get("explanation"))
        print("Data Count:", len(result.get("data", [])))
        print("First Row:", result.get("data", [])[0] if result.get("data") else "No data")
    except Exception as e:
        print("Query Failure:", e)
        import traceback
        traceback.print_exc()

if __name__ == "__main__":
    test_query()
