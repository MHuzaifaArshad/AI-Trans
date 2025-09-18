"""
Chat service for conversational AI using OpenAI Chat API.
"""
from typing import List, Dict, Any
from app.models.chat_models import ChatMessage
from app.services.stt_service import get_openai_client

async def generate_chat_response(model: str, messages: List[ChatMessage]) -> str:
    """
    Generate AI response using OpenAI Chat Completions API.
    
    Args:
        model: OpenAI model name (e.g., "gpt-4o-mini")
        messages: List of chat messages with role and content
        
    Returns:
        str: Generated AI response text
        
    Raises:
        Exception: For API errors or response parsing issues
    """
    # Convert Pydantic models to dict format for OpenAI API
    message_dicts = [{"role": msg.role, "content": msg.content} for msg in messages]

    client = get_openai_client()

    response = client.chat.completions.create(
        model=model,
        messages=message_dicts,
        temperature=0.7,
        max_tokens=512
    )

    if hasattr(response, "choices") and response.choices:
        choice = response.choices[0]
        if hasattr(choice, "message") and hasattr(choice.message, "content"):
            return choice.message.content

    # Fallback for different response formats
    if isinstance(response, dict):
        choices = response.get("choices", [])
        if choices:
            message = choices[0].get("message", {})
            return message.get("content", "")

    raise Exception("Unable to extract response from OpenAI API")

async def transcribe_and_chat(audio_file, model: str = "gpt-4o-mini") -> Dict[str, str]:
    """
    Transcribe audio and generate AI chat response.
    
    Args:
        audio_file: Uploaded audio file
    model: OpenAI model name for chat completion
        
    Returns:
        dict: Contains transcription and AI reply
        
    Raises:
        Exception: For transcription or chat generation errors
    """
    from app.services.stt_service import transcribe_audio
    
    # Step 1: Transcribe audio
    transcription_result = await transcribe_audio(audio_file)
    if transcription_result["status"] != "success":
        raise Exception(f"Transcription failed: {transcription_result}")
    
    transcribed_text = transcription_result["transcription"]
    
    # Step 2: Generate chat response
    messages = [
        ChatMessage(role="system", content="You are a helpful voice AI assistant."),
        ChatMessage(role="user", content=transcribed_text)
    ]
    
    ai_reply = await generate_chat_response(model, messages)
    
    return {
        "transcription": transcribed_text,
        "reply": ai_reply
    }
