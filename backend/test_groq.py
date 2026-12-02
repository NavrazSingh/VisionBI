import os
from langchain_groq import ChatGroq
from dotenv import load_dotenv

load_dotenv()

def test_groq():
    api_key = os.getenv("GROQ_API_KEY")
    if not api_key:
        print("No GROQ_API_KEY found")
        return
    try:
        llm = ChatGroq(temperature=0, groq_api_key=api_key, model_name="llama-3.3-70b-versatile")
        response = llm.invoke("Hi")
        print("Groq API success:", response.content)
    except Exception as e:
        print("Groq API failure:", e)

if __name__ == "__main__":
    test_groq()
