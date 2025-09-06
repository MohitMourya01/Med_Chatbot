from pymongo import MongoClient
from dotenv import load_dotenv
import os

load_dotenv()

MONGODB_URI = os.getenv("MONGODB_URL")
DB_NAME = os.getenv("DB_NAME")
COLLECTION_NAME = os.getenv("COLLECTION_NAME")

client = MongoClient(MONGODB_URI)
db = client[DB_NAME]

chat_session_collection = db["chat_session"]
knowledge_base_collection = db["knowledge_base"]

def get_db():
    """Returns the database client."""
    return db