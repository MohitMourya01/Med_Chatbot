from fastapi import APIRouter, HTTPException, Body
from fastapi.responses import StreamingResponse
from typing import Dict, Any, List
from pydantic import BaseModel
from uuid import uuid4
import json
import asyncio
from server.db.database import chat_session_collection, get_db
from server.rag_llm.graph import langgraph_app
from server.db.models import ChatSession, Message
from langchain_core.messages import AIMessage, HumanMessage, BaseMessage
import traceback

router = APIRouter()

class ChatRequest(BaseModel):
    session_id: str = str(uuid4())
    user_id: str 
    message: str


def convert_to_langchain_messages(db_messages: List[Message]) -> List[BaseMessage]:
    langchain_msgs = []
    for msg in db_messages:
        if msg.user == "user":
            langchain_msgs.append(HumanMessage(content=msg.message))
        elif msg.user == "bot":
            langchain_msgs.append(AIMessage(content=msg.message))
    return langchain_msgs


def convert_to_db_messages(lc_messages: List[BaseMessage]) -> List[Message]:
    db_msgs = []
    for msg in lc_messages:
        if isinstance(msg, HumanMessage):
            db_msgs.append(Message(user="user", message=msg.content))
        elif isinstance(msg, AIMessage):
            db_msgs.append(Message(user="bot", message=msg.content))
        # Add other message types if you start using them (e.g., SystemMessage, ToolMessage)
    return db_msgs
  

@router.post("/chat")
async def chat_with_bot(request: ChatRequest):        
    session_id = request.session_id
    user_id = request.user_id
    user_message = request.message

    # Find or create a new chat session
    chat_session_doc = chat_session_collection.find_one({"session_id": session_id})
    if not chat_session_doc:
        chat_session = ChatSession(session_id=session_id, user_id=user_id, history=[])
        chat_session_collection.insert_one(chat_session.model_dump())
    else:
        if "session_id" not in chat_session_doc:
            chat_session_doc["session_id"] = session_id
        chat_session = ChatSession(**chat_session_doc)

    chat_session.history.append(Message(user="user", message=user_message))
    # print(f"[BACKEND] Saving user message to session {session_id}. History now: {[m.message for m in chat_session.history]}")

    langchain_messages_for_graph = convert_to_langchain_messages(chat_session.history)

    initial_input = {
        "messages": langchain_messages_for_graph,
        "question": user_message,
        "context": "",
        "response": ""
    }

    async def response_generator():
        full_bot_response_content = ""
        
        try:
            async for s in langgraph_app.astream(initial_input):
                if isinstance(s, dict) and "generate" in s and isinstance(s["generate"], dict) and "response" in s["generate"]:
                    current_response_chunk = s["generate"]["response"]
                    
                    # new_chunk = current_response_chunk[len(full_bot_response_content):]
                    
                    
                    if current_response_chunk:
                        full_bot_response_content += current_response_chunk
                        yield f"data: {json.dumps({'type': 'chunk', 'content': current_response_chunk})}\n\n"
                        # yield f"data: {new_chunk}\n\n"
                        
            
            chat_session.history.append(Message(user="bot", message=full_bot_response_content))
            chat_session_collection.update_one(
                {"session_id": session_id},
                {"$set": {"history": [msg.model_dump() for msg in chat_session.history]}},
                upsert=True
            )
            yield "data: {}\n\n"      

        except Exception as e:
            print(f"Error during streaming in response_generator: {e}")
            traceback.print_exc()

            error_message = str(e) if str(e) else "An unknown error occurred during streaming."
            yield f"data: {json.dumps({'type': 'error', 'content': error_message})}\n\n"

    return StreamingResponse(response_generator(), media_type="text/event-stream", headers={"X-Accel-Buffering": "no"})


@router.get("/history")
async def get_all_chat_history():
    chat_sessions_cursor = chat_session_collection.find({})
    chat_sessions = list(chat_sessions_cursor)

    if not chat_sessions:
        raise HTTPException(status_code=404, detail="No chat sessions found")

    result = []
    for session_doc in chat_sessions:
        chat_session = ChatSession(**session_doc)
        result.append({
            "session_id": chat_session.session_id,
            "history": chat_session.history
        })

    return {"sessions": result}


@router.delete("/delete/{session_id}")
async def delete_chat_session(session_id: str):
    """
    Deletes a chat session from the database.
    """
    result = chat_session_collection.delete_one({"session_id": session_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Chat session not found")
    return {"message": f"Chat session {session_id} deleted successfully."}
            
        