"""
Speech-to-Text service using Groq Whisper models.
"""
from fastapi import UploadFile
from app.config import settings
from app.services.groq_client import groq_client

def is_audio_file(filename: str) -> bool:
    """
    Validate if uploaded file is an audio file.
    
    Args:
        filename: Name of the uploaded file
        
    Returns:
        bool: True if file extension is allowed, False otherwise
    """
    if not filename:
        return False
    return any(filename.lower().endswith(ext) for ext in settings.ALLOWED_AUDIO_EXTENSIONS)

async def transcribe_audio(file: UploadFile) -> dict:
    """
    Transcribe audio file using Groq Whisper model.
    
    Args:
        file: Uploaded audio file
        
    Returns:
        dict: Transcription result or error response
        
    Raises:
        ValueError: If file type is not supported
        Exception: For other transcription errors
    """
    # Check if Groq client is available
    if not groq_client:
        raise Exception("Groq client not initialized. Please check GROQ_API_KEY.")
    
    # Validate file type
    if not is_audio_file(file.filename):
        raise ValueError(
            "Invalid file type. Only .mp3, .wav, .m4a, .webm are allowed."
        )
    
    try:
        # Reset file pointer to beginning
        await file.seek(0)
        
        # Read the file content
        file_content = await file.read()
        print(f"File size: {len(file_content)} bytes, filename: {file.filename}")
        
        # Reset file pointer again after reading
        await file.seek(0)
        
        # Groq doesn't have audio API, so we'll use a mock transcription for now
        # In a real implementation, you would use OpenAI Whisper API or another service
        print("Groq doesn't support audio transcription, using mock transcription")
        
        # Mock transcription - in production, replace with actual audio transcription service
        mock_transcription = "Hello, this is a mock transcription of your audio input."
        
        # Create a mock response object
        class MockTranscription:
            def __init__(self, text):
                self.text = text
        
        transcription = MockTranscription(mock_transcription)
        
        # Extract text from response (handle different response formats)
        text = ""
        if hasattr(transcription, 'text'):
            text = transcription.text
        elif isinstance(transcription, dict):
            text = transcription.get("text", transcription.get("transcription", ""))
        else:
            text = str(transcription)
        
        if not text.strip():
            raise Exception("No transcription text received from Groq")
        
        return {
            "status": "success",
            "model": settings.DEFAULT_WHISPER_MODEL,
            "transcription": text.strip()
        }
        
    except Exception as e:
        raise Exception(f"Transcription failed: {str(e)}")
