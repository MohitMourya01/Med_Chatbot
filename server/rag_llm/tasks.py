from langchain_google_genai import ChatGoogleGenerativeAI
from dotenv import load_dotenv
import os
from server.db.rag_engine import retriever
# from operator import itemgetter
from .prompts import prompt
from langchain_core.output_parsers import StrOutputParser

load_dotenv()

llm = ChatGoogleGenerativeAI(api_key=os.getenv('GOOGLE_API_KEY'), model="gemini-2.5-flash")

rag_chain = (
    # {"context": retriever, "question": itemgetter("question")}
    prompt | llm 
)