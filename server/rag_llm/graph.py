from langgraph.graph import StateGraph, END
from typing import List, Dict, TypedDict, Annotated
from langchain_core.messages import BaseMessage, AIMessage
from langchain.prompts import PromptTemplate
from server.db.rag_engine import retriever
from server.rag_llm.tasks import rag_chain
from langgraph.graph import add_messages
from langgraph.checkpoint.mongodb import MongoDBSaver
from .prompts import prompt
# from server.db.database import db, client
from dotenv import load_dotenv
load_dotenv()
class GraphState(TypedDict):
    """ 
       Represents the state of our graph. 
    Attributes:
       messages: The list of messages in the conversation. 
       question: The user's most recent question. 
       context: The retrieved documents from the RAG pipeline. 
       response: The final generated response. 
    """
    messages: Annotated[List[BaseMessage], add_messages]
    question: str
    context: str
    response: str
    
async def retrieve_node(state: GraphState):
    """Retrieve documents from the vector store."""
    print("--Retrieving Documents--")
    question = state['question']
    docs = await retriever.ainvoke(question)
    context = "\n\n".join([doc.page_content for doc in docs])
    print(context)
    return {"context": context}

async def generate_node(state: GraphState):
    """ Generate a response using the RAG chain."""
    print("--Generating Response--")
    question = state["question"]
    

    if not isinstance(question, str):
        question = str(question)
        
    context = state["context"]
    # actual_prompt = PromptTemplate(
    #     template=prompt,
    #     input_variables=["context", "question"]
    # )
    input_dict = {
        "context": context,
        "question": question
    }
    response_chunks = []
    # Stream rag_chain
    async for chunk in rag_chain.astream(input_dict):
        if hasattr(chunk, 'content'):
            response_chunks.append(chunk.content)
    full_response_content = "".join(response_chunks)
    # Chat history
    print(f"Final generated response length: {len(full_response_content)}")
    print(full_response_content)
    final_message = state["messages"] + [AIMessage(content=full_response_content)]
    
    return {
        "response": full_response_content,
        "messages": final_message
    }
    

def decide_to_retrieve_node(state: GraphState):
    """Determine whether to use RAG or a simple conversation."""
    print("--Deciding to retrieve--")
    print("--Decision: retrieve--")
    return "retrieve" 

chatbot = StateGraph(GraphState)

chatbot.add_node("retrieve", retrieve_node)
chatbot.add_node("generate", generate_node)

chatbot.add_edge("retrieve","generate")
chatbot.add_edge("generate", END)
chatbot.set_entry_point("retrieve")

# checkpointer = MongoDBSaver(client)

langgraph_app = chatbot.compile()   