
import React, { useState, useRef, useEffect } from 'react';
import { getSafetyAdvice } from '../services/geminiService';
import { ChatMessage } from '../types';

const SafetyChat: React.FC = () => {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: '1',
      role: 'assistant',
      content: 'Hello. I am your Guardian Sentinel. I am monitoring your location and surroundings. Tell me about your current situation or ask for safety guidance.',
      timestamp: new Date()
    }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const [location, setLocation] = useState<string>("Detecting...");

  const quickPrompts = [
    { label: "Check my route", icon: "fa-route" },
    { label: "I feel followed", icon: "fa-eye" },
    { label: "Find safe zone", icon: "fa-shield-heart" },
    { label: "Help me stay calm", icon: "fa-heart" }
  ];

  useEffect(() => {
    if ("geolocation" in navigator) {
      navigator.geolocation.getCurrentPosition((pos) => {
        setLocation(`${pos.coords.latitude.toFixed(4)}, ${pos.coords.longitude.toFixed(4)}`);
      });
    }
  }, []);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTo({
        top: scrollRef.current.scrollHeight,
        behavior: 'smooth'
      });
    }
  }, [messages, isLoading]);

  const handleSend = async (text: string = input) => {
    const messageText = text.trim();
    if (!messageText || isLoading) return;

    const userMessage: ChatMessage = {
      id: Date.now().toString(),
      role: 'user',
      content: messageText,
      timestamp: new Date()
    };

    const newMessages = [...messages, userMessage];
    setMessages(newMessages);
    setInput('');
    setIsLoading(true);

    try {
      // Pass the updated history to the service
      const advice = await getSafetyAdvice(
        location, 
        new Date().toLocaleTimeString(), 
        messageText,
        newMessages
      );
      
      const assistantMessage: ChatMessage = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: advice || "I'm having trouble connecting. Please head to a well-lit area and stay alert.",
        timestamp: new Date()
      };

      setMessages(prev => [...prev, assistantMessage]);
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleQuickPrompt = (label: string) => {
    handleSend(label);
  };

  // Helper to format messages with basic markdown-like support (bolding and bullet points)
  const formatContent = (content: string) => {
    return content.split('\n').map((line, i) => {
      // Basic bolding support
      const boldedLine = line.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
      return (
        <p 
          key={i} 
          className={`${line.trim().startsWith('-') || line.trim().startsWith('•') ? 'pl-4 -indent-4' : ''} mb-1`}
          dangerouslySetInnerHTML={{ __html: boldedLine }}
        />
      );
    });
  };

  return (
    <div className="flex flex-col h-[calc(100vh-11rem)] md:h-[calc(100vh-9rem)] bg-white dark:bg-slate-900 rounded-[2.5rem] shadow-2xl border border-gray-100 dark:border-slate-800 overflow-hidden transition-all duration-500">
      {/* Header */}
      <div className="px-6 py-5 border-b border-gray-100 dark:border-slate-800 bg-white/50 dark:bg-slate-900/50 backdrop-blur-md flex items-center justify-between z-10">
        <div className="flex items-center gap-4">
          <div className="relative">
            <div className="w-12 h-12 bg-gradient-to-tr from-indigo-600 to-purple-600 rounded-2xl flex items-center justify-center text-white shadow-lg shadow-indigo-200 dark:shadow-none">
              <i className="fas fa-robot text-lg"></i>
            </div>
            <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-green-500 border-4 border-white dark:border-slate-900 rounded-full"></div>
          </div>
          <div>
            <h2 className="font-black text-sm text-gray-900 dark:text-white uppercase tracking-tight leading-none mb-1">Guardian Sentinel</h2>
            <div className="flex items-center gap-1.5">
              <div className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse"></div>
              <p className="text-[10px] text-gray-400 dark:text-slate-500 font-black uppercase tracking-widest">Secure Feed Active</p>
            </div>
          </div>
        </div>
        <div className="hidden sm:block text-right">
           <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Current Grid</p>
           <p className="text-[10px] font-mono font-bold text-indigo-500">{location}</p>
        </div>
      </div>

      {/* Chat Messages */}
      <div ref={scrollRef} className="flex-grow p-6 overflow-y-auto space-y-6 scroll-smooth bg-gray-50/30 dark:bg-slate-950/20">
        {messages.map((m) => (
          <div key={m.id} className={`flex flex-col ${m.role === 'user' ? 'items-end' : 'items-start'} animate-in slide-in-from-bottom-2 duration-300`}>
            <div className={`max-w-[88%] px-5 py-4 rounded-[2rem] text-sm shadow-sm transition-all duration-300 ${
              m.role === 'user' 
                ? 'bg-indigo-600 text-white rounded-tr-none' 
                : 'bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 border border-gray-100 dark:border-slate-700 rounded-tl-none font-medium'
            }`}>
              <div className="leading-relaxed text-sm md:text-base">
                {formatContent(m.content)}
              </div>
            </div>
            <span className="text-[9px] mt-2 font-black text-gray-400 dark:text-slate-600 uppercase tracking-widest px-2">
              {m.role === 'assistant' ? 'Sentinel' : 'You'} • {m.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
            </span>
          </div>
        ))}
        {isLoading && (
          <div className="flex flex-col items-start animate-in fade-in duration-300">
            <div className="bg-white dark:bg-slate-800 border border-gray-100 dark:border-slate-700 px-6 py-4 rounded-[2rem] rounded-tl-none shadow-sm">
              <div className="flex items-center gap-2">
                <div className="w-1.5 h-1.5 bg-indigo-500 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></div>
                <div className="w-1.5 h-1.5 bg-indigo-500 rounded-full animate-bounce" style={{ animationDelay: '200ms' }}></div>
                <div className="w-1.5 h-1.5 bg-indigo-500 rounded-full animate-bounce" style={{ animationDelay: '400ms' }}></div>
                <span className="text-[9px] font-black text-indigo-500 uppercase tracking-[0.2em] ml-2">Analyzing Risks...</span>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Quick Suggestions & Input */}
      <div className="p-6 bg-white dark:bg-slate-900 border-t border-gray-100 dark:border-slate-800 transition-all">
        {/* Quick Suggestion Chips */}
        <div className="flex gap-2 overflow-x-auto pb-4 mb-2 no-scrollbar scroll-smooth">
          {quickPrompts.map((prompt) => (
            <button
              key={prompt.label}
              onClick={() => handleQuickPrompt(prompt.label)}
              className="flex-shrink-0 flex items-center gap-2 px-4 py-2.5 bg-indigo-50 dark:bg-slate-800 hover:bg-indigo-100 dark:hover:bg-slate-700 border border-indigo-100 dark:border-slate-700 rounded-full transition-all active:scale-95 group"
            >
              <i className={`fas ${prompt.icon} text-indigo-500 group-hover:scale-110 transition-transform text-xs`}></i>
              <span className="text-[10px] font-black text-indigo-700 dark:text-indigo-300 uppercase tracking-widest">{prompt.label}</span>
            </button>
          ))}
        </div>

        <div className="flex gap-3 items-center">
          <div className="flex-grow relative group">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && handleSend()}
              placeholder="Report suspicious activity or ask for help..."
              className="w-full bg-gray-50 dark:bg-slate-800/50 border-2 border-transparent focus:border-indigo-500 dark:focus:border-indigo-500 rounded-2xl px-5 py-4 text-sm font-bold text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-slate-500 focus:outline-none transition-all shadow-inner"
            />
          </div>
          <button
            onClick={() => handleSend()}
            disabled={isLoading || !input.trim()}
            className="w-14 h-14 bg-indigo-600 text-white rounded-2xl flex items-center justify-center hover:bg-indigo-700 transition-all active:scale-90 disabled:opacity-30 disabled:scale-100 shadow-xl shadow-indigo-200 dark:shadow-none flex-shrink-0"
          >
            <i className="fas fa-paper-plane text-lg"></i>
          </button>
        </div>
        <p className="text-[9px] text-center mt-4 font-bold text-gray-400 uppercase tracking-[0.2em]">
          Conversations are encrypted and used only for real-time safety analysis.
        </p>
      </div>
    </div>
  );
};

export default SafetyChat;
