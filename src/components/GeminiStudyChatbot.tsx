import React, { useState, useEffect, useRef } from 'react';
import { 
  Bot, MessageSquare, Sparkles, Send, Mic, MicOff, Volume2, 
  VolumeX, Globe, X, Minimize2, Maximize2, Trash2, ArrowUpRight, 
  RotateCcw, BrainCircuit, BookOpen, GraduationCap, Zap, Check, HelpCircle
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import Markdown from 'react-markdown';

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
  modelUsed?: string;
  isGrounded?: boolean;
  searchQueries?: string[];
  sources?: Array<{ title: string; url: string }>;
}

interface GeminiStudyChatbotProps {
  initialSubject?: string;
  initialTopic?: string;
  isOpenDefault?: boolean;
}

export default function GeminiStudyChatbot({
  initialSubject,
  initialTopic,
  isOpenDefault = false,
}: GeminiStudyChatbotProps) {
  const [isOpen, setIsOpen] = useState(isOpenDefault);
  const [isExpanded, setIsExpanded] = useState(false);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [role, setRole] = useState<'academic_tutor' | 'formula_solver' | 'exam_specialist' | 'study_planner'>('academic_tutor');
  const [selectedModel, setSelectedModel] = useState<'gemini-3.5-flash' | 'gemini-3.1-flash-lite' | 'gemini-3.1-pro-preview'>('gemini-3.5-flash');
  const [isSearchGrounded, setIsSearchGrounded] = useState(false);
  
  // Voice Conversation Mode
  const [isVoiceMode, setIsVoiceMode] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [voiceSpeechFeedback, setVoiceFeedback] = useState('');
  const [isSpeakingAudio, setIsSpeakingAudio] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const recognitionRef = useRef<any>(null);

  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome-1',
      role: 'assistant',
      content: `👋 Hello! I am your **NoteVault AI Study Tutor & Academic Coach** (Curated by Ananya Nair, Developed by Hossain Azmal).
      
Ask me anything about your 1,000+ indexed books, complex derivations, formulas, or past exam patterns!
- ⚡ **Model:** ${selectedModel}
- 🎯 **Active Role:** Senior Academic Tutor
- 🌐 **Google Search Grounding:** Available for up-to-date syllabus & dates`,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      modelUsed: selectedModel,
    }
  ]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    if (isOpen) {
      scrollToBottom();
    }
  }, [messages, isOpen]);

  // Speech Recognition Setup
  useEffect(() => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (SpeechRecognition) {
      const recognition = new SpeechRecognition();
      recognition.continuous = false;
      recognition.interimResults = false;
      recognition.lang = 'en-US';

      recognition.onresult = (event: any) => {
        const transcript = event.results[0][0].transcript;
        if (isVoiceMode) {
          handleVoiceTurn(transcript);
        } else {
          setInput(transcript);
        }
        setIsListening(false);
      };

      recognition.onerror = () => {
        setIsListening(false);
      };

      recognition.onend = () => {
        setIsListening(false);
      };

      recognitionRef.current = recognition;
    }
  }, [isVoiceMode, role, selectedModel]);

  const toggleListening = () => {
    if (!recognitionRef.current) {
      alert('Speech recognition is not supported in this browser. Please use Chrome, Edge, or Safari.');
      return;
    }
    if (isListening) {
      recognitionRef.current.stop();
      setIsListening(false);
    } else {
      try {
        recognitionRef.current.start();
        setIsListening(true);
      } catch (err) {
        console.error(err);
      }
    }
  };

  const speakText = (text: string) => {
    if (!('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const cleanText = text.replace(/[*#_`]/g, '').slice(0, 300);
    const utterance = new SpeechSynthesisUtterance(cleanText);
    utterance.rate = 1.0;
    utterance.pitch = 1.0;
    utterance.onstart = () => setIsSpeakingAudio(true);
    utterance.onend = () => setIsSpeakingAudio(false);
    utterance.onerror = () => setIsSpeakingAudio(false);
    window.speechSynthesis.speak(utterance);
  };

  const stopSpeaking = () => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      setIsSpeakingAudio(false);
    }
  };

  const handleVoiceTurn = async (speechText: string) => {
    setVoiceFeedback(speechText);
    setIsLoading(true);

    const userMsg: ChatMessage = {
      id: Date.now().toString(),
      role: 'user',
      content: `🎙️ "${speechText}"`,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };
    setMessages(prev => [...prev, userMsg]);

    try {
      const res = await fetch('/api/voice-conversation', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userSpeechText: speechText,
          currentTopic: initialTopic || initialSubject || 'Academic Study',
          conversationContext: messages.slice(-4).map(m => `${m.role}: ${m.content}`).join('\n')
        })
      });

      const data = await res.json();
      const reply = data.spokenReply || "Let's review this step together!";

      const aiMsg: ChatMessage = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: reply,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        modelUsed: data.model || 'gemini-3.1-flash-live-preview',
      };
      setMessages(prev => [...prev, aiMsg]);
      speakText(reply);
    } catch (err: any) {
      console.error(err);
    } finally {
      setIsLoading(false);
      setVoiceFeedback('');
    }
  };

  const handleSendMessage = async (e?: React.FormEvent, customPrompt?: string) => {
    if (e) e.preventDefault();
    const promptToSend = customPrompt || input.trim();
    if (!promptToSend || isLoading) return;

    const userMessageId = Date.now().toString();
    const userMsg: ChatMessage = {
      id: userMessageId,
      role: 'user',
      content: promptToSend,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    const newHistory = [...messages, userMsg];
    setMessages(newHistory);
    setInput('');
    setIsLoading(true);

    try {
      if (isSearchGrounded) {
        // Use Google Search Grounding with gemini-3.5-flash
        const res = await fetch('/api/search-grounded', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            query: promptToSend,
            subjectContext: initialSubject || initialTopic
          })
        });

        const data = await res.json();
        const aiMsg: ChatMessage = {
          id: (Date.now() + 1).toString(),
          role: 'assistant',
          content: data.reply || data.fallbackMessage || 'Search complete.',
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          modelUsed: 'gemini-3.5-flash (Search Grounded)',
          isGrounded: true,
          searchQueries: data.searchQueries || [],
          sources: data.sources || [],
        };
        setMessages(prev => [...prev, aiMsg]);
      } else {
        // Multi-Turn Chat
        const res = await fetch('/api/chat', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            messages: newHistory.map(m => ({ role: m.role, content: m.content })),
            role,
            model: selectedModel,
          })
        });

        const data = await res.json();
        const aiMsg: ChatMessage = {
          id: (Date.now() + 1).toString(),
          role: 'assistant',
          content: data.reply || data.fallbackMessage || 'Could not generate answer.',
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          modelUsed: data.modelUsed || selectedModel,
        };
        setMessages(prev => [...prev, aiMsg]);
      }
    } catch (err: any) {
      console.error('Chat error:', err);
      const errorMsg: ChatMessage = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: `⚠️ NoteVault AI was temporarily unable to respond. Please ensure your internet connection is active and try again.`,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        modelUsed: selectedModel,
      };
      setMessages(prev => [...prev, errorMsg]);
    } finally {
      setIsLoading(false);
    }
  };

  const clearChat = () => {
    setMessages([
      {
        id: Date.now().toString(),
        role: 'assistant',
        content: `Conversation reset. How can I assist your study session today?`,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        modelUsed: selectedModel,
      }
    ]);
  };

  const samplePrompts = [
    { label: "⚡ Key Formulas", text: "Give me the top 5 must-memorize formulas for this subject with variable units." },
    { label: "🌐 Latest Syllabus Updates", text: "What are the latest high-yield exam weightages and syllabus circulars for CBSE 2025/2026?" },
    { label: "💡 Simplify Concept", text: "Explain this core concept using a memorable real-world analogy." },
    { label: "📝 Rapid 3-Question Quiz", text: "Generate a rapid 3-question MCQ quiz with step-by-step explanations." }
  ];

  return (
    <>
      {/* Floating Trigger Button */}
      {!isOpen && (
        <motion.button
          id="open-gemini-study-chat-btn"
          initial={{ scale: 0, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => setIsOpen(true)}
          className="fixed bottom-6 right-6 z-40 flex items-center gap-3 px-5 py-3.5 bg-gradient-to-r from-indigo-600 via-indigo-700 to-zinc-900 text-white rounded-full shadow-2xl hover:shadow-indigo-500/25 border border-indigo-400/30 font-bold text-sm backdrop-blur-md group"
          title="Open Gemini AI Study Tutor"
        >
          <div className="relative">
            <Bot className="h-5 w-5 text-indigo-200 group-hover:rotate-12 transition-transform" />
            <span className="absolute -top-1 -right-1 flex h-2.5 w-2.5">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500"></span>
            </span>
          </div>
          <span>Gemini Study Tutor</span>
          <span className="text-[10px] uppercase tracking-wider px-2 py-0.5 rounded-full bg-white/20 font-mono text-indigo-100">
            AI Live
          </span>
        </motion.button>
      )}

      {/* Main Chat Drawer / Window */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            id="gemini-study-chatbot-drawer"
            initial={{ opacity: 0, y: 40, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 40, scale: 0.96 }}
            transition={{ duration: 0.25 }}
            className={`fixed z-50 flex flex-col bg-white border border-zinc-200 shadow-2xl rounded-3xl overflow-hidden transition-all duration-300 ${
              isExpanded 
                ? 'inset-4 sm:inset-10 md:inset-16 w-auto h-auto' 
                : 'bottom-4 right-4 sm:bottom-6 sm:right-6 w-[92vw] sm:w-[480px] h-[640px] max-h-[85vh]'
            }`}
          >
            {/* Header */}
            <div className="bg-gradient-to-r from-zinc-900 via-indigo-950 to-zinc-900 text-white px-5 py-4 flex items-center justify-between shrink-0 border-b border-zinc-800">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-xl bg-indigo-600/30 border border-indigo-500/30 text-indigo-300">
                  <Bot className="h-5 w-5" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="font-bold text-sm sm:text-base leading-none">Gemini Study Tutor</h3>
                    <span className="flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                      <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
                      Live Multi-Turn
                    </span>
                  </div>
                  <p className="text-[11px] text-zinc-400 mt-1">
                    Powered by Google Gemini 3.5 & Live Grounding
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-1.5 text-zinc-400">
                <button
                  onClick={clearChat}
                  title="Reset conversation"
                  className="p-2 hover:bg-zinc-800 hover:text-white rounded-lg transition-colors"
                >
                  <RotateCcw className="h-4 w-4" />
                </button>
                <button
                  onClick={() => setIsExpanded(!isExpanded)}
                  title={isExpanded ? "Collapse view" : "Expand full screen"}
                  className="p-2 hover:bg-zinc-800 hover:text-white rounded-lg transition-colors hidden sm:block"
                >
                  {isExpanded ? <Minimize2 className="h-4 w-4" /> : <Maximize2 className="h-4 w-4" />}
                </button>
                <button
                  onClick={() => setIsOpen(false)}
                  title="Close chat"
                  className="p-2 hover:bg-zinc-800 hover:text-white rounded-lg transition-colors"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Sub-header Controls: Role, Model & Search Grounding Toggle */}
            <div className="bg-zinc-50 border-b border-zinc-200 px-4 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs">
              {/* Role Selector */}
              <div className="flex items-center gap-1 overflow-x-auto no-scrollbar py-0.5">
                <button
                  onClick={() => setRole('academic_tutor')}
                  className={`px-2.5 py-1 rounded-lg font-medium transition-all shrink-0 ${
                    role === 'academic_tutor' 
                      ? 'bg-indigo-600 text-white font-bold shadow-xs' 
                      : 'text-zinc-600 hover:bg-zinc-200/70'
                  }`}
                >
                  🎓 Academic Tutor
                </button>
                <button
                  onClick={() => setRole('formula_solver')}
                  className={`px-2.5 py-1 rounded-lg font-medium transition-all shrink-0 ${
                    role === 'formula_solver' 
                      ? 'bg-indigo-600 text-white font-bold shadow-xs' 
                      : 'text-zinc-600 hover:bg-zinc-200/70'
                  }`}
                >
                  ⚡ Formula Solver
                </button>
                <button
                  onClick={() => setRole('exam_specialist')}
                  className={`px-2.5 py-1 rounded-lg font-medium transition-all shrink-0 ${
                    role === 'exam_specialist' 
                      ? 'bg-indigo-600 text-white font-bold shadow-xs' 
                      : 'text-zinc-600 hover:bg-zinc-200/70'
                  }`}
                >
                  🎯 Exam Specialist
                </button>
              </div>

              {/* Model & Search Grounding Controls */}
              <div className="flex items-center gap-2">
                {/* Search Grounding Toggle */}
                <button
                  onClick={() => setIsSearchGrounded(!isSearchGrounded)}
                  className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg font-semibold transition-all border ${
                    isSearchGrounded
                      ? 'bg-blue-600 text-white border-blue-500 shadow-xs'
                      : 'bg-white text-zinc-600 border-zinc-200 hover:bg-zinc-100'
                  }`}
                  title="Enable Google Search Grounding for real-time syllabus and live web verification"
                >
                  <Globe className="h-3.5 w-3.5" />
                  <span>Google Search</span>
                  {isSearchGrounded && <Check className="h-3 w-3" />}
                </button>

                {/* Model Selector Dropdown */}
                <select
                  value={selectedModel}
                  onChange={(e) => setSelectedModel(e.target.value as any)}
                  className="bg-white border border-zinc-200 text-zinc-700 font-medium rounded-lg px-2 py-1 outline-none text-xs focus:ring-1 focus:ring-indigo-500"
                >
                  <option value="gemini-3.5-flash">gemini-3.5-flash</option>
                  <option value="gemini-3.1-flash-lite">gemini-3.1-flash-lite (Fast)</option>
                  <option value="gemini-3.1-pro-preview">gemini-3.1-pro-preview (Complex)</option>
                </select>
              </div>
            </div>

            {/* Live Voice Study Mode Banner (if toggled) */}
            {isVoiceMode && (
              <div className="bg-indigo-900 text-white px-4 py-3 flex items-center justify-between gap-3 border-b border-indigo-800">
                <div className="flex items-center gap-3">
                  <div className={`p-2 rounded-full ${isListening ? 'bg-rose-500 animate-pulse' : 'bg-indigo-700'}`}>
                    <Mic className="h-4 w-4 text-white" />
                  </div>
                  <div>
                    <h4 className="font-bold text-xs">Live Voice Study Session (gemini-3.1-flash-live-preview)</h4>
                    <p className="text-[11px] text-indigo-200">
                      {isListening ? 'Listening... Speak your question now' : isSpeakingAudio ? 'Speaking tutor answer...' : 'Tap mic to speak your doubt aloud'}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  {isSpeakingAudio && (
                    <button
                      onClick={stopSpeaking}
                      className="px-2.5 py-1 rounded bg-indigo-800 text-white text-[11px] font-bold flex items-center gap-1"
                    >
                      <VolumeX className="h-3.5 w-3.5" /> Stop Voice
                    </button>
                  )}
                  <button
                    onClick={() => setIsVoiceMode(false)}
                    className="text-xs text-indigo-300 hover:text-white"
                  >
                    Exit Voice
                  </button>
                </div>
              </div>
            )}

            {/* Chat Thread Messages */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-zinc-50/50">
              {messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'}`}
                >
                  <div className="flex items-center gap-2 mb-1 px-1">
                    <span className="text-[10px] font-semibold text-zinc-400">
                      {msg.role === 'user' ? 'You' : 'NoteVault Tutor'}
                    </span>
                    <span className="text-[10px] text-zinc-300">
                      {msg.timestamp}
                    </span>
                    {msg.modelUsed && (
                      <span className="text-[9px] px-1.5 py-0.5 rounded bg-zinc-200/80 text-zinc-600 font-mono">
                        {msg.modelUsed}
                      </span>
                    )}
                  </div>

                  <div
                    className={`rounded-2xl px-4 py-3 max-w-[88%] text-xs sm:text-sm leading-relaxed shadow-xs ${
                      msg.role === 'user'
                        ? 'bg-indigo-600 text-white rounded-tr-xs font-normal'
                        : 'bg-white text-zinc-800 border border-zinc-200 rounded-tl-xs'
                    }`}
                  >
                    {msg.role === 'assistant' ? (
                      <div className="prose prose-xs sm:prose-sm max-w-none text-zinc-800 space-y-2 [&_h1]:text-base [&_h2]:text-sm [&_h3]:text-xs [&_h1]:font-bold [&_h2]:font-bold [&_h3]:font-bold [&_ul]:list-disc [&_ul]:pl-4 [&_ol]:list-decimal [&_ol]:pl-4 [&_code]:bg-zinc-100 [&_code]:px-1 [&_code]:py-0.5 [&_code]:rounded [&_code]:font-mono [&_pre]:bg-zinc-900 [&_pre]:text-zinc-100 [&_pre]:p-3 [&_pre]:rounded-xl">
                        <Markdown>{msg.content}</Markdown>
                      </div>
                    ) : (
                      <p className="whitespace-pre-wrap">{msg.content}</p>
                    )}

                    {/* Google Search Grounding Citations */}
                    {msg.isGrounded && msg.sources && msg.sources.length > 0 && (
                      <div className="mt-3 pt-3 border-t border-zinc-100 space-y-1.5">
                        <div className="flex items-center gap-1.5 text-[11px] font-bold text-blue-700">
                          <Globe className="h-3 w-3" />
                          <span>Verified Search Sources:</span>
                        </div>
                        <div className="flex flex-wrap gap-1.5">
                          {msg.sources.slice(0, 4).map((source, idx) => (
                            <a
                              key={idx}
                              href={source.url}
                              target="_blank"
                              rel="noreferrer noopener"
                              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-blue-50 hover:bg-blue-100 text-blue-800 text-[10px] font-medium border border-blue-200 transition-colors"
                            >
                              <span className="truncate max-w-[150px]">{source.title}</span>
                              <ArrowUpRight className="h-2.5 w-2.5 shrink-0" />
                            </a>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Audio Playback Trigger on Assistant Answers */}
                    {msg.role === 'assistant' && (
                      <div className="mt-2.5 pt-2 border-t border-zinc-100 flex items-center justify-between text-[11px] text-zinc-400">
                        <button
                          onClick={() => speakText(msg.content)}
                          className="flex items-center gap-1 hover:text-indigo-600 transition-colors font-medium"
                          title="Listen to this explanation"
                        >
                          <Volume2 className="h-3.5 w-3.5" />
                          <span>Listen</span>
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              ))}

              {/* Loading State */}
              {isLoading && (
                <div className="flex flex-col items-start space-y-1">
                  <span className="text-[10px] font-semibold text-zinc-400 px-1">NoteVault Tutor</span>
                  <div className="bg-white border border-zinc-200 rounded-2xl rounded-tl-xs px-4 py-3 shadow-xs flex items-center gap-2.5 text-zinc-500 text-xs">
                    <div className="flex space-x-1.5">
                      <div className="w-2 h-2 rounded-full bg-indigo-600 animate-bounce" style={{ animationDelay: '0ms' }}></div>
                      <div className="w-2 h-2 rounded-full bg-indigo-600 animate-bounce" style={{ animationDelay: '150ms' }}></div>
                      <div className="w-2 h-2 rounded-full bg-indigo-600 animate-bounce" style={{ animationDelay: '300ms' }}></div>
                    </div>
                    <span>
                      {isSearchGrounded 
                        ? 'Grounding answer with Google Search...' 
                        : isVoiceMode 
                          ? 'Generating spoken tutor response...' 
                          : 'Synthesizing academic derivation...'}
                    </span>
                  </div>
                </div>
              )}

              <div ref={messagesEndRef} />
            </div>

            {/* Quick Topic Chips */}
            <div className="bg-white px-3 py-2 border-t border-zinc-200/80 flex items-center gap-1.5 overflow-x-auto no-scrollbar shrink-0">
              <span className="text-[10px] font-bold uppercase tracking-wider text-zinc-400 shrink-0">Quick Prompts:</span>
              {samplePrompts.map((p, idx) => (
                <button
                  key={idx}
                  onClick={() => handleSendMessage(undefined, p.text)}
                  className="px-2.5 py-1 rounded-full bg-zinc-100 hover:bg-indigo-50 hover:text-indigo-700 hover:border-indigo-200 text-zinc-600 text-[11px] whitespace-nowrap border border-zinc-200 transition-all shrink-0"
                >
                  {p.label}
                </button>
              ))}
            </div>

            {/* Input Bar */}
            <form
              onSubmit={(e) => handleSendMessage(e)}
              className="bg-white p-3 border-t border-zinc-200 flex items-center gap-2 shrink-0"
            >
              {/* Mic Voice Button */}
              <button
                type="button"
                onClick={() => {
                  setIsVoiceMode(true);
                  toggleListening();
                }}
                className={`p-2.5 rounded-xl border transition-all ${
                  isListening 
                    ? 'bg-rose-500 text-white border-rose-600 animate-pulse' 
                    : 'bg-zinc-100 hover:bg-zinc-200 text-zinc-700 border-zinc-200'
                }`}
                title={isListening ? "Listening... Click to stop" : "Speak your question (Live Voice API)"}
              >
                {isListening ? <Mic className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
              </button>

              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder={
                  isSearchGrounded 
                    ? "Ask anything with Google Search Grounding..." 
                    : "Ask formulas, theorems, or exam strategies..."
                }
                disabled={isLoading}
                className="flex-1 px-3.5 py-2.5 bg-zinc-100/90 border border-zinc-200 rounded-xl text-xs sm:text-sm text-zinc-800 placeholder-zinc-400 outline-none focus:bg-white focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
              />

              <button
                type="submit"
                disabled={!input.trim() || isLoading}
                className="p-2.5 bg-indigo-600 text-white rounded-xl hover:bg-indigo-700 disabled:opacity-40 disabled:cursor-not-allowed transition-all shadow-xs shrink-0"
                title="Send message"
              >
                <Send className="h-4 w-4" />
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
