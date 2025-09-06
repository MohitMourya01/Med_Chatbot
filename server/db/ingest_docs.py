from datetime import datetime
from database import knowledge_base_collection
from rag_engine import load_pdf_documents
from langchain_google_genai import GoogleGenerativeAIEmbeddings
from dotenv import load_dotenv
from langchain_mongodb.vectorstores import MongoDBAtlasVectorSearch
import os
from langchain_huggingface import HuggingFaceEmbeddings

# Initialize Hugging Face embeddings
embedding_model = HuggingFaceEmbeddings(model_name="sentence-transformers/all-MiniLM-L6-v2")


BASE_DIR = os.path.dirname(os.path.abspath(__file__))
PDF_FILE_PATH = os.path.join(BASE_DIR, '..', 'documents', 'dopamine-detox.pdf')

load_dotenv()

def ingest_documents_mongodb():
    """ 
    Loads documents from PDF, generates embeddings, and sttores then in MongoDB. 
    """
    
    print(f"[{datetime.now()}] -- Starting docuemnt ingestion--")
    
    if knowledge_base_collection.count_documents({}) > 0:
        print(f"[{datetime.now()}] Knowledge base collection is not empty. Skipping ingestion.")
        print(f"If you want to re-ingest, please clear the '{knowledge_base_collection}' collection manually.")
        return
    
    # PDF_FILE_PATH = "./documents/dopamine-detox.pdf"
    # Load and chunk the PDF documents
    documents = load_pdf_documents(PDF_FILE_PATH)
    
    if not documents:
        print(f"[{datetime.now()}] No documents to ingest. Exiting.")
        return 
    
    print(f"[{datetime.now()}]  --Generating Embeddings and storing in mongodb--")
    
    try:
        # This will create embeddings and insert documents into the specified collection
     
        MongoDBAtlasVectorSearch.from_documents(
            documents=documents,
            embedding=embedding_model,
            collection=knowledge_base_collection,
            index_name="vector_index" # Ensure this matches your Atlas Vector Search index name
        )
        print(f"[{datetime.now()}] ---DOCUMENT INGESTION COMPLETE---")
    except Exception as e:
        print(f"[{datetime.now()}] Error during embedding generation or MongoDB insertion: {e}")
        print("Please ensure your MongoDB Atlas Vector Search index 'vector_index' is correctly configured.")

if __name__ == "__main__":
    ingest_documents_mongodb()
        
    