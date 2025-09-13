# Project Overview and Recent Revisions

## What the project does
- FastAPI backend with Groq integration for STT (Whisper) and Chat (LLaMA).
- React/Vite frontend (plus a Next variant) for chat and voice.
- Multi-language, two-person real-time translation over WebSocket with per-user language and TTS of translated text.

## Core Features
- Chat (/chat) with Groq models (llama-3.1-8b-instant).
- Transcription (/transcribe) receiving `file` FormData.
- Multi-language WS `/api/v2/ws/multi-language/{room_id}` with per-user language mapping.
- 2-user room enforcement in WS.
- Frontend hook `useMultiLanguageWebSocket` for realtime translation and TTS.

## Key Revisions
- Fixed login/CORS and aligned frontend to backend ports.
- Corrected chat payload to `{ model, messages:[{role,content}] }`; switched to `llama-3.1-8b-instant`.
- Recorder: ensured `stopRecording()` returns a Promise and guards AudioContext closing.
- Next page and Dashboard now use correct STT field name `file`.
- WebSocket simple endpoint returns JSON; client tolerates any legacy echoes.
- Added sender_type to messages so user/AI attribution renders correctly.
- Implemented 2-user max in multi-language rooms.
- Added auto TTS for translated incoming messages in the hook.
- Added `SimpleMultiLanguageDashboard` route at `/simple-ml` and a header link from `Dashboard`.
- Clarified purpose of voice in Dashboard (AI chat) vs simple-ml (translation).

## How to use
- Backend: `uvicorn main:app --reload --port 8000` (ensure `.env` has GROQ_API_KEY, API_KEY=fast_API_KEY).
- Frontend: `npm run dev` and open `http://localhost:3000`.
- Chat: use Dashboard to type/speak; responses from Groq chat.
- Real-time translation: open `/simple-ml` in two browsers, pick different languages, join same room, type or use quick voice capture to translate and speak to the other party.
