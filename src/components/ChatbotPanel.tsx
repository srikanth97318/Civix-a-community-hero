/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useRef, useEffect, FormEvent } from 'react';
import { ChatMessage } from '../types';
import { Send, Sparkles, HelpCircle, AlertCircle, Bot, User, Loader2, ArrowRight } from 'lucide-react';

export default function ChatbotPanel() {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      sender: 'bot',
      text: "Hello! I am the **Civix Assistant**, your hyperlocal AI civic navigator. \n\nI can help you:\n- Check if a local pothole or utility issue has already been reported.\n- Find out which municipal department is responsible for specific complaints.\n- Get details on how our civic point reward system works.\n\nWhat can I help you with today?",
      createdAt: new Date().toISOString()
    }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  // Auto scroll to bottom
  useEffect(() => {
    scrollRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  const handleSend = async (e?: FormEvent) => {
    if (e) e.preventDefault();
    if (!input.trim() || isLoading) return;

    const userMsg: ChatMessage = {
      id: `msg_${Date.now()}`,
      sender: 'user',
      text: input,
      createdAt: new Date().toISOString()
    };

    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setIsLoading(true);

    try {
      const res = await fetch('/api/ai/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: userMsg.text,
          history: messages
        })
      });

      const data = await res.json();
      if (res.ok && data.text) {
        const botMsg: ChatMessage = {
          id: `msg_${Date.now() + 1}`,
          sender: 'bot',
          text: data.text,
          createdAt: new Date().toISOString()
        };
        setMessages(prev => [...prev, botMsg]);
      } else {
        const errMsg: ChatMessage = {
          id: `msg_${Date.now() + 2}`,
          sender: 'bot',
          text: "I apologize, but I'm having trouble communicating with my municipal database systems right now. Please try again soon.",
          createdAt: new Date().toISOString()
        };
        setMessages(prev => [...prev, errMsg]);
      }
    } catch (e) {
      console.error(e);
      const errMsg: ChatMessage = {
        id: `msg_${Date.now() + 2}`,
        sender: 'bot',
        text: "I encountered a network error. Please check your connection.",
        createdAt: new Date().toISOString()
      };
      setMessages(prev => [...prev, errMsg]);
    } finally {
      setIsLoading(false);
    }
  };

  // Pre-configured chips for quick queries
  const QUICK_PROMPTS = [
    "Are there any open pothole reports on Market St?",
    "Who is responsible for street light repairs?",
    "How do I earn points?"
  ];

  // Helper to format simple markdown **bold** and bullet lines
  const formatText = (text: string) => {
    return text.split('\n').map((line, idx) => {
      let formatted = line;
      // Bold **
      const boldRegex = /\*\*(.*?)\*\*/g;
      formatted = formatted.replace(boldRegex, '<strong>$1</strong>');
      
      // Bullets
      if (formatted.startsWith('- ')) {
        return <li key={idx} className="ml-4 list-disc mt-1" dangerouslySetInnerHTML={{ __html: formatted.substring(2) }} />;
      }
      return <p key={idx} className="leading-relaxed min-h-[14px]" dangerouslySetInnerHTML={{ __html: formatted }} />;
    });
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-100 shadow-sm flex flex-col h-[520px] overflow-hidden">
      {/* Header */}
      <div className="p-4 border-b border-slate-100 bg-gradient-to-r from-indigo-50/20 to-slate-50/20 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="p-2 bg-indigo-600 rounded-xl text-white shadow-sm shadow-indigo-100">
            <Bot className="w-4 h-4 animate-pulse" />
          </div>
          <div>
            <h3 className="font-bold text-slate-800 text-sm">Civic AI Guide</h3>
            <span className="text-[10px] text-slate-500 font-mono font-semibold flex items-center gap-1">
              <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse"></span>
              Grounded in Neighborhood Logs
            </span>
          </div>
        </div>

        <Sparkles className="w-4 h-4 text-indigo-600" />
      </div>

      {/* Message Thread */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-slate-50/50">
        {messages.map((msg) => {
          const isBot = msg.sender === 'bot';
          return (
            <div key={msg.id} className={`flex gap-3 max-w-[85%] ${isBot ? '' : 'ml-auto flex-row-reverse'}`}>
              <div className={`p-2 rounded-xl flex-shrink-0 ${isBot ? 'bg-indigo-50 text-indigo-600' : 'bg-slate-200 text-slate-700'}`}>
                {isBot ? <Bot className="w-4 h-4" /> : <User className="w-4 h-4" />}
              </div>

              <div className={`p-3.5 rounded-2xl text-xs space-y-1 shadow-sm leading-relaxed ${
                isBot 
                  ? 'bg-white border border-slate-100 text-slate-700 rounded-tl-none' 
                  : 'bg-indigo-600 text-white rounded-tr-none'
              }`}>
                {formatText(msg.text)}
              </div>
            </div>
          );
        })}

        {isLoading && (
          <div className="flex gap-3 max-w-[85%]">
            <div className="p-2 rounded-xl bg-indigo-50 text-indigo-600 flex-shrink-0">
              <Bot className="w-4 h-4" />
            </div>
            <div className="p-3 bg-white border border-slate-100 rounded-2xl rounded-tl-none shadow-sm flex items-center gap-2 text-xs text-slate-400">
              <Loader2 className="w-3.5 h-3.5 animate-spin text-indigo-600" />
              <span>Checking active neighborhood records...</span>
            </div>
          </div>
        )}

        <div ref={scrollRef} />
      </div>

      {/* Suggested Quick Queries */}
      {messages.length === 1 && !isLoading && (
        <div className="px-4 py-2 border-t border-slate-100 bg-white/50 space-y-1.5">
          <p className="text-[10px] font-bold text-slate-400 font-mono uppercase tracking-wider">Suggested Queries:</p>
          <div className="flex flex-col gap-1 text-xs text-left">
            {QUICK_PROMPTS.map((prompt) => (
              <button
                key={prompt}
                onClick={() => {
                  setInput(prompt);
                }}
                className="flex items-center gap-1.5 text-slate-600 hover:text-indigo-600 text-left font-medium hover:bg-slate-50 p-1.5 rounded-lg transition-all border border-dashed border-slate-200/50 hover:border-indigo-200"
              >
                <ArrowRight className="w-3.5 h-3.5 text-indigo-600" />
                <span className="truncate">{prompt}</span>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Input Controls */}
      <form onSubmit={handleSend} className="p-3 border-t border-slate-100 bg-white flex gap-2 items-center">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask about active street reports, reward points, or city rules..."
          className="flex-1 text-xs px-3.5 py-2.5 border border-slate-200 rounded-xl bg-slate-50/50 focus:bg-white outline-none focus:ring-2 focus:ring-indigo-100 focus:border-indigo-500 transition-all"
        />

        <button
          type="submit"
          disabled={!input.trim() || isLoading}
          className="bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-100 text-white disabled:text-slate-400 p-2.5 rounded-xl transition-all shadow-md hover:shadow-indigo-50"
        >
          <Send className="w-4 h-4" />
        </button>
      </form>
    </div>
  );
}
