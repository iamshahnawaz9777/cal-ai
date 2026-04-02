import React, { useState, useRef, useEffect } from 'react';
import { Send, Mic, Sparkles, Loader2, User, MessageSquare } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import { motion, AnimatePresence } from 'motion/react';
import { getAICoaching } from '../services/gemini';
import { UserProfile, FoodLog } from '../types';
import { cn } from '../lib/utils';

interface Message {
  role: 'user' | 'ai';
  content: string;
  timestamp: number;
}

export const AIChat = ({ profile }: { profile: UserProfile }) => {
  const [messages, setMessages] = useState<Message[]>([
    {
      role: 'ai',
      content: `Hi ${profile.name}! I'm your Cal AI coach. How can I help you reach your goal to **${profile.goal.replace('_', ' ')}** today?`,
      timestamp: Date.now()
    }
  ]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isTyping]);

  const handleSend = async () => {
    if (!input.trim() || isTyping) return;

    const userMsg: Message = {
      role: 'user',
      content: input,
      timestamp: Date.now()
    };

    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setIsTyping(true);

    try {
      const response = await getAICoaching(messages, input, profile);
      const aiMsg: Message = {
        role: 'ai',
        content: response || "I'm sorry, I couldn't process that. Could you try again?",
        timestamp: Date.now()
      };
      setMessages(prev => [...prev, aiMsg]);
    } catch (error) {
      console.error('AI Chat error:', error);
      setMessages(prev => [...prev, {
        role: 'ai',
        content: "I'm having trouble connecting right now. Please check your internet and try again.",
        timestamp: Date.now()
      }]);
    } finally {
      setIsTyping(false);
    }
  };

  const suggestions = [
    "How's my calorie intake today?",
    "Plan my meals for tomorrow",
    "Suggest a workout plan",
    "Show me my worst day this week"
  ];

  return (
    <div className="flex flex-col h-full bg-[#0D1117]">
      {/* Header */}
      <div className="p-4 border-b border-gray-800 flex items-center justify-between bg-[#1F2937]/50 backdrop-blur-md sticky top-0 z-10">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 bg-teal-600 rounded-xl flex items-center justify-center shadow-lg shadow-teal-500/20">
            <Sparkles size={24} className="text-white" />
          </div>
          <div>
            <h1 className="font-bold">Ask AI</h1>
            <div className="flex items-center space-x-1">
              <div className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse" />
              <span className="text-[10px] text-gray-400 uppercase font-bold tracking-widest">Online</span>
            </div>
          </div>
        </div>
      </div>

      {/* Messages */}
      <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 space-y-6 scroll-smooth">
        {messages.map((msg, idx) => (
          <motion.div
            key={idx}
            initial={{ opacity: 0, y: 10, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            className={cn(
              "flex flex-col max-w-[85%]",
              msg.role === 'user' ? "ml-auto items-end" : "mr-auto items-start"
            )}
          >
            <div className={cn(
              "p-4 rounded-2xl text-sm leading-relaxed shadow-sm",
              msg.role === 'user' 
                ? "bg-teal-600 text-white rounded-tr-none" 
                : "bg-gray-800 text-gray-200 rounded-tl-none border border-gray-700"
            )}>
              <div className="markdown-body">
                <ReactMarkdown>{msg.content}</ReactMarkdown>
              </div>
            </div>
            <span className="text-[10px] text-gray-500 mt-1.5 font-bold uppercase tracking-widest">
              {msg.role === 'user' ? 'You' : 'Cal AI'} • {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
            </span>
          </motion.div>
        ))}
        {isTyping && (
          <motion.div 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex flex-col items-start mr-auto max-w-[85%]"
          >
            <div className="bg-gray-800 p-4 rounded-2xl rounded-tl-none border border-gray-700 flex items-center space-x-2">
              <div className="w-1.5 h-1.5 bg-teal-500 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
              <div className="w-1.5 h-1.5 bg-teal-500 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
              <div className="w-1.5 h-1.5 bg-teal-500 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
            </div>
          </motion.div>
        )}
      </div>

      {/* Input Area */}
      <div className="p-4 bg-[#0D1117] border-t border-gray-800 space-y-4">
        {messages.length === 1 && (
          <div className="flex flex-wrap gap-2">
            {suggestions.map((s, i) => (
              <button
                key={i}
                onClick={() => setInput(s)}
                className="px-4 py-2 bg-gray-800 hover:bg-gray-700 text-xs font-bold text-gray-300 rounded-full border border-gray-700 transition-colors"
              >
                {s}
              </button>
            ))}
          </div>
        )}
        <div className="flex items-center space-x-2 bg-gray-900 rounded-2xl p-2 border border-gray-800 focus-within:border-teal-500 transition-colors">
          <button className="p-2 text-gray-500 hover:text-teal-500 transition-colors">
            <Mic size={20} />
          </button>
          <input
            type="text"
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyPress={e => e.key === 'Enter' && handleSend()}
            placeholder="Ask anything..."
            className="flex-1 bg-transparent outline-none text-sm py-2"
          />
          <button
            onClick={handleSend}
            disabled={!input.trim() || isTyping}
            className={cn(
              "p-2 rounded-xl transition-all",
              input.trim() && !isTyping ? "bg-teal-600 text-white shadow-lg shadow-teal-500/20" : "text-gray-600"
            )}
          >
            <Send size={20} />
          </button>
        </div>
      </div>
    </div>
  );
};
