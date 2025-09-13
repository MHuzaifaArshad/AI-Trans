# Debug Instructions for Voice & Translation Issues

## Current Issues
1. **Voice transcription returning 500 error**
2. **Translation not working** - messages show same content for original and translated

## Debug Steps

### 1. Test Groq Client
```bash
python debug_transcription.py
```

This will test:
- Groq API key validity
- Translation functionality
- Audio transcription (with dummy data)

### 2. Check Backend Logs
When you test voice input, check the backend terminal for:

**Transcription logs:**
```
Transcription request received: filename=audio.webm, content_type=audio/webm
File size: X bytes, filename: audio.webm
Transcription successful: {...}
```

**Translation logs:**
```
Processing message from Guest1 in en: 'hello'
Room users: ['Guest1', 'Guest2']
User languages: {'Guest1': 'en', 'Guest2': 'es'}
Target user: Guest1, target_lang: en, user_lang: en
Sending original to sender: Guest1
Target user: Guest2, target_lang: es, user_lang: en
Translating for user Guest2 from en to es
translate_text called: text='hello', target_language='es'
Translation prompt: Translate this text to es. Only return the translation, no explanation:

hello
Translation result: 'hola'
Sending translated message: {...}
```

### 3. Check Frontend Console
Look for:
- User language info: `User info: { userId, userLanguage }`
- Message sending: `Sending message: { type, content, timestamp }`
- Received messages: `Received message: {...}`

## Expected Behavior

### ✅ **Working Translation**
- User 1 (English) sends "hello"
- User 2 (Spanish) receives: `{ content: "hola", original_content: "hello", language: "es" }`

### ❌ **Not Working Translation**
- User 1 (English) sends "hello"  
- User 2 (Spanish) receives: `{ content: "hello", original_content: "hello", language: "es" }`

## Common Issues & Solutions

### Issue: "Translation not working"
**Check:**
1. Are users selecting **different languages**?
2. Backend logs show "Translating for user X from Y to Z"
3. Groq client is initialized (check debug script)

### Issue: "Voice transcription 500 error"
**Check:**
1. Run `python debug_transcription.py`
2. Check if GROQ_API_KEY is set
3. Check backend logs for specific error

### Issue: "Both users have same language"
**Solution:**
- Make sure users select different languages when joining
- Check frontend console for user language info

## Files Modified for Debugging

### Backend
- `app/routes/transcribe.py` - Added detailed error logging
- `app/routes/multi_lang_simple.py` - Added print statements for debugging
- `app/services/stt_service.py` - Added file content logging

### Frontend
- `frontend/src/hooks/useMultiLanguageWebSocket.js` - Added console logging

### Testing
- `debug_transcription.py` - Test script for Groq and transcription

## Next Steps

1. **Run debug script**: `python debug_transcription.py`
2. **Check backend logs** when testing voice input
3. **Verify user languages** are different in frontend console
4. **Test with different languages** (English + Spanish)

The debug output will show exactly where the issues are occurring!
