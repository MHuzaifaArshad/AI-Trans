import React, { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Globe, Users, Send, Home } from 'lucide-react';
import useMultiLanguageWebSocket from '../hooks/useMultiLanguageWebSocket';

const LANGUAGES = [
  { code: 'en', name: 'English', flag: '🇺🇸' },
  { code: 'es', name: 'Spanish', flag: '🇪🇸' },
  { code: 'fr', name: 'French', flag: '🇫🇷' },
  { code: 'de', name: 'German', flag: '🇩🇪' },
  { code: 'it', name: 'Italian', flag: '🇮🇹' },
  { code: 'pt', name: 'Portuguese', flag: '🇵🇹' },
  { code: 'ru', name: 'Russian', flag: '🇷🇺' },
  { code: 'zh', name: 'Chinese', flag: '🇨🇳' },
  { code: 'ja', name: 'Japanese', flag: '🇯🇵' },
  { code: 'ko', name: 'Korean', flag: '🇰🇷' },
];

const SimpleMultiLanguageDashboard = ({ user, onLogout }) => {
  const [roomId, setRoomId] = useState('demo-room');
  const [userId, setUserId] = useState(user?.username || 'user-' + Math.random().toString(36).substr(2, 9));
  const [userLanguage, setUserLanguage] = useState('en');
  const [isSetup, setIsSetup] = useState(false);
  const [messageText, setMessageText] = useState('');
  const messagesEndRef = useRef(null);

  const { isConnected, messages, roomUsers, isReconnecting, sendMessage } = useMultiLanguageWebSocket(
    isSetup ? roomId : null,
    userId,
    userLanguage
  );

  const handleJoinRoom = () => {
    if (!roomId || !userId || !userLanguage) return;
    setIsSetup(true);
  };

  const handleSendMessage = (e) => {
    e.preventDefault();
    if (!messageText.trim()) return;
    sendMessage(messageText);
    setMessageText('');
  };

  const handleVoiceToText = async () => {
    try {
      console.log('🎤 Starting voice input...');
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream);
      const chunks = [];

      mediaRecorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunks.push(e.data);
      };

      mediaRecorder.onstop = async () => {
        try {
          const blob = new Blob(chunks, { type: 'audio/webm' });
          const formData = new FormData();
          formData.append('file', blob, 'audio.webm');

          console.log('📤 Sending audio for transcription...');
          const stt = await fetch('http://localhost:8000/transcribe', {
            method: 'POST',
            headers: { 'X-API-Key': localStorage.getItem('voice_ai_api_key') || 'fast_API_KEY' },
            body: formData
          });

          if (stt.ok) {
            const data = await stt.json();
            const text = data.transcription || data.text || '';
            console.log('✅ Transcription result:', text);
            if (text) sendMessage(text);
          } else {
            console.error('❌ Transcription failed:', stt.status, stt.statusText);
          }
        } catch (error) {
          console.error('⚠️ Error processing voice input:', error);
        } finally {
          stream.getTracks().forEach((t) => t.stop());
        }
      };

      mediaRecorder.start();
      console.log('⏱️ Recording started (3 seconds)...');
      setTimeout(() => {
        mediaRecorder.stop();
        console.log('🛑 Recording stopped');
      }, 3000);
    } catch (error) {
      console.error('🎙️ Voice input failed:', error);
      alert('Voice input failed. Please check microphone permissions.');
    }
  };

  const getLanguageFlag = (code) => LANGUAGES.find((l) => l.code === code)?.flag || '🌐';
  const getLanguageName = (code) => LANGUAGES.find((l) => l.code === code)?.name || code.toUpperCase();

  if (!isSetup) {
    return (
      <div className="min-h-screen bg-black">
        <div className="absolute inset-0 bg-gradient-to-br from-black via-gray-900 to-black opacity-80" />
        <div className="relative z-10 min-h-screen flex items-center justify-center p-4">
          <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} className="glass-dark-panel p-10 w-full max-w-lg">
            <div className="text-center mb-10">
              <div className="flex items-center justify-center mb-6">
                <div className="w-16 h-16 bg-gray-800 rounded-full flex items-center justify-center border border-gray-700">
                  <Globe className="w-8 h-8 text-gray-300" />
                </div>
              </div>
              <h1 className="text-3xl font-bold text-white mb-2">Multi-Language Chat</h1>
              <p className="text-gray-400">Real-time translation between languages</p>
            </div>

            <form onSubmit={(e) => { e.preventDefault(); handleJoinRoom(); }} className="space-y-6">
              <input className="dark-input" value={roomId} onChange={(e) => setRoomId(e.target.value)} placeholder="Room ID" required />
              <input className="dark-input" value={userId} onChange={(e) => setUserId(e.target.value)} placeholder="Your Name" required />
              <select className="dark-input" value={userLanguage} onChange={(e) => setUserLanguage(e.target.value)}>
                {LANGUAGES.map((lang) => (
                  <option key={lang.code} value={lang.code} className="bg-gray-800 text-white">
                    {lang.flag} {lang.name}
                  </option>
                ))}
              </select>

              <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} className="dark-btn-primary w-full">
                Join Room
              </motion.button>
            </form>
          </motion.div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-black">
      <div className="absolute inset-0 bg-gradient-to-br from-black via-gray-900 to-black opacity-80" />
      <div className="relative z-10 min-h-screen flex flex-col">
        {/* Header */}
        <motion.header initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} className="glass-dark-panel m-6 p-6 flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <Globe className="w-6 h-6 text-gray-300" />
            <h1 className="text-xl font-semibold text-white">Room: {roomId} • {getLanguageName(userLanguage)} {getLanguageFlag(userLanguage)}</h1>
          </div>
          <div className="flex items-center space-x-4">
            <span className={isConnected ? 'text-green-400' : 'text-red-400'}>
              {isConnected ? 'Connected' : isReconnecting ? 'Reconnecting...' : 'Disconnected'}
            </span>
            <span className="text-gray-400">👥 {roomUsers.length}</span>
          </div>
        </motion.header>

        {/* Chat */}
        <div className="glass-dark-panel flex-1 mx-6 mb-6 p-6 flex flex-col">
          <div className="flex-1 overflow-y-auto space-y-3 mb-4">
            <AnimatePresence>
              {messages.map((m, i) => (
                <motion.div key={m.id || i} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className={`flex ${m.user_id === userId ? 'justify-end' : 'justify-start'}`}>
                  <div className={`px-4 py-2 rounded-2xl ${m.user_id === userId ? 'bg-blue-600 text-white' : 'bg-gray-700 text-gray-200'}`}>
                    <div className="text-xs opacity-70">{m.user_id} • {new Date(m.timestamp).toLocaleTimeString()}</div>
                    <div>{m.content}</div>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
            <div ref={messagesEndRef} />
          </div>

          {/* Input + Voice */}
          <form onSubmit={handleSendMessage} className="flex space-x-2">
            <input
              value={messageText}
              onChange={(e) => setMessageText(e.target.value)}
              className="dark-input flex-1"
              placeholder="Type your message..."
              disabled={!isConnected}
            />
            <motion.button type="button" onClick={handleVoiceToText} className="dark-btn-primary px-3">🎤</motion.button>
            <motion.button type="submit" disabled={!messageText.trim()} className="dark-btn-primary px-4">
              <Send className="w-5 h-5" />
            </motion.button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default SimpleMultiLanguageDashboard;
