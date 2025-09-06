import os
from dotenv import load_dotenv
from langchain_text_splitters import RecursiveCharacterTextSplitter
from langchain_mongodb.vectorstores import MongoDBAtlasVectorSearch
from langchain_community.document_loaders import PyPDFLoader
# from langchain_core import Document 
from .database import knowledge_base_collection
from datetime import datetime
from langchain_huggingface import HuggingFaceEmbeddings

# Initialize Hugging Face embeddings
embedding_model = HuggingFaceEmbeddings(model_name="sentence-transformers/all-MiniLM-L6-v2")

load_dotenv()

collection = knowledge_base_collection


# embedding_model = GoogleGenerativeAIEmbeddings(api_key=os.getenv("GOOGLE_API_KEY"), model="models/gemini-embedding-001")

def load_pdf_documents(file_path: str):
    """
    Loads a PDF document, splits it into chunks, and returns a list of Document objects.
    """
    print(f"[{datetime.now()}] ---LOADING PDF FROM: {file_path}---")
    try:
        loader = PyPDFLoader(file_path)
        documents = loader.load()
        text_splitter = RecursiveCharacterTextSplitter(chunk_size=1000, chunk_overlap=200)
        splits = text_splitter.split_documents(documents)
        print(f"[{datetime.now()}] ---SPLIT PDF INTO {len(splits)} CHUNKS---")
        return splits
    except Exception as e:
        print(f"[{datetime.now()}] Error loading or splitting PDF: {e}")
        print(f"Please ensure '{file_path}' exists and is a valid PDF, and 'pypdf' is installed.")
        return []
    
    
# Initialize the MongoDB vector store and retriever
vector_store = MongoDBAtlasVectorSearch(
    collection=collection,
    embedding=embedding_model,
    index_name="vector_index"
)

retriever = vector_store.as_retriever()
    
         