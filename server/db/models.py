from pydantic import BaseModel, Field
from datetime import datetime
from typing import List, Optional

class Message(BaseModel):
    user: str
    message: str
    timestamp: datetime = Field(default_factory=datetime.now)
    
class ChatSession(BaseModel):
    session_id: str
    user_id: Optional[str] = None
    history: List[Message] = []
