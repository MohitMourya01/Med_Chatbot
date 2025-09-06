import uvicorn
from fastapi import FastAPI
from server.routers import chatbot # Import your chatbot router
# from server.db import rag_engine  # Import your rag_engine
from fastapi.middleware.cors import CORSMiddleware

app = FastAPI(
    title="Custom Gemini RAG Chatbot",
    description="A RAG-based conversational agent using FastAPI, LangGraph, and MongoDB.",
)

app.include_router(chatbot.router, prefix="/api/v1", tags=["Chatbot"])

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # change to your frontend domain in prod
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
) 

@app.get("/")
async def root():
    """Root endpoint to confirm the API is running."""
    return {"message": "Welcome to the RAG Chatbot API!"}

if __name__ == "__main__":
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
