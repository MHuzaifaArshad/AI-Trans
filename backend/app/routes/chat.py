
"""
Chat routes for LLM interactions using OpenAI API.
"""
from fastapi import APIRouter, Depends, UploadFile, File, Form
from fastapi.responses import JSONResponse
from app.auth import verify_api_key
from app.models.chat_models import ChatTestRequest, ChatRequest
from app.services.chat_service import generate_chat_response, transcribe_and_chat
from openai import OpenAI

router = APIRouter()

@router.post("/chat-test", dependencies=[Depends(verify_api_key)])
async def chat_test(request: ChatTestRequest):
    """
    Secured endpoint to test OpenAI chat completion.
    Accepts model and message, returns OpenAI raw response.
    """
    try:
        client = OpenAI()
        resp = client.chat.completions.create(
            model=request.model or "gpt-4o-mini",
            messages=[{"role": "user", "content": request.message}]
        )
        return resp
    except Exception as e:
        return JSONResponse(
            status_code=500, 
            content={"status": "error", "detail": str(e)}
        )

@router.post("/chat", dependencies=[Depends(verify_api_key)])
async def chat(request: ChatRequest):
    """
    Secured endpoint for conversational AI using OpenAI Chat API.
    Accepts model and messages, returns AI-generated reply.
    """
    try:
        model = request.model or "gpt-4o-mini"
        ai_reply = await generate_chat_response(model, request.messages)
        return {
            "status": "success",
            "model": model,
            "reply": ai_reply
        }
    except Exception as e:
        return JSONResponse(
            status_code=500,
            content={"status": "error", "detail": str(e)}
        )

@router.post("/transcribe-and-chat", dependencies=[Depends(verify_api_key)])
async def transcribe_and_chat_endpoint(
    file: UploadFile = File(...),
    model: str = Form(default="gpt-4o-mini")
):
    """
    Secured endpoint that combines transcription and chat.
    Transcribes audio file and generates AI response.
    """
    try:
        result = await transcribe_and_chat(file, model)
        return {
            "status": "success",
            "transcription": result["transcription"],
            "reply": result["reply"]
        }
    except ValueError as e:
        return JSONResponse(
            status_code=400,
            content={"status": "error", "detail": str(e)}
        )
    except Exception as e:
        return JSONResponse(
            status_code=500,
            content={"status": "error", "detail": str(e)}
        )
