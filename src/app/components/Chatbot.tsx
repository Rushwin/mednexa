import React, { useState, useRef, useEffect } from 'react';
import { MessageSquare, Send, Bot, User, Sparkles } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import { Navigation } from './Navigation';
import type { View, UserRole } from '../App';
import { API_BASE_URL } from '@/config';

interface ChatbotProps {
  onViewChange: (view: View) => void;
  onBackToLanding: () => void;
  userRole: UserRole;
}

interface Message {
  role: 'user' | 'assistant';
  content: string;
}

export function Chatbot({ onViewChange, onBackToLanding, userRole }: ChatbotProps) {
  const [messages, setMessages] = useState<Message[]>([
    { role: 'assistant', content: 'Hello! I am your advanced AI Medical Assistant. I can answer medical questions, explain clinical terms, and search our clinical database for details. How can I help you today?' }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || loading) return;

    const userMessage = input.trim();
    setMessages(prev => [...prev, { role: 'user', content: userMessage }]);
    setInput('');
    setLoading(true);

    try {
      const response = await fetch(`${API_BASE_URL}/api/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: userMessage, session_id: 'patient_default' })
      });
      if (!response.ok) throw new Error('Network response was not ok');
      const data = await response.json();
      setMessages(prev => [...prev, { role: 'assistant', content: data.response }]);
    } catch (err) {
      console.error(err);
      setMessages(prev => [...prev, { role: 'assistant', content: '**Error connecting to the AI Chatbot server.** Please ensure the FastAPI server is running and the database is configured.' }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-background-clinical">
      <Navigation
        currentView="chat"
        onViewChange={onViewChange}
        onBackToLanding={onBackToLanding}
        userRole={userRole}
      />

      <div className="flex-1 container mx-auto px-6 py-8 max-w-5xl">
        {/* Header Card */}
        <div className="bg-gradient-to-r from-blue-700 to-indigo-600 rounded-2xl p-8 mb-6 text-white shadow-lg">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold mb-2 font-display">AI Clinical Chatbot</h1>
              <p className="text-blue-100">Medical Knowledge Base Q&A powered by RAG and Azure Inference</p>
            </div>
            <Sparkles className="w-12 h-12 text-blue-200" />
          </div>
        </div>

        <div className="bg-white rounded-2xl shadow-xl border border-slate-200 h-[calc(100vh-280px)] flex flex-col">
          {/* Chat History */}
          <div className="flex-1 overflow-y-auto p-6 space-y-6">
            {messages.map((message, idx) => (
              <div
                key={idx}
                className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div className={`flex space-x-3 max-w-3xl ${message.role === 'user' ? 'flex-row-reverse space-x-reverse' : ''}`}>
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 shadow-md ${
                    message.role === 'user' ? 'bg-[#1E40AF]' : 'bg-gradient-to-br from-blue-600 to-indigo-500'
                  }`}>
                    {message.role === 'user' ? (
                      <User className="w-5 h-5 text-white" />
                    ) : (
                      <Bot className="w-5 h-5 text-white" />
                    )}
                  </div>
                  <div className="flex-1">
                    <div className={`p-5 rounded-xl shadow-sm text-sm ${
                      message.role === 'user'
                        ? 'bg-[#1E40AF] text-white rounded-tr-none'
                        : 'bg-slate-50 text-slate-900 border border-slate-200 rounded-tl-none prose prose-slate max-w-none'
                    }`}>
                      {message.role === 'user' ? (
                        message.content
                      ) : (
                        <ReactMarkdown>{message.content}</ReactMarkdown>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            ))}
            
            {loading && (
              <div className="flex justify-start">
                <div className="flex space-x-3 max-w-3xl">
                  <div className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 shadow-md bg-gradient-to-br from-blue-600 to-indigo-500">
                    <Bot className="w-5 h-5 text-white" />
                  </div>
                  <div className="bg-slate-50 border border-slate-200 p-5 rounded-xl shadow-sm">
                    <div className="flex items-center space-x-3">
                      <div className="flex items-center space-x-2">
                        <div className="w-2 h-2 bg-blue-600 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                        <div className="w-2 h-2 bg-blue-600 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                        <div className="w-2 h-2 bg-blue-600 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                      </div>
                      <span className="text-sm text-slate-600">Consulting AI Knowledge Base...</span>
                    </div>
                  </div>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Chat Input */}
          <div className="p-6 border-t border-slate-200 bg-slate-50">
            <form onSubmit={handleSubmit} className="flex space-x-4">
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask about medications, dosages, symptoms, or heart health..."
                className="flex-1 px-5 py-4 border-2 border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-transparent bg-white transition-all text-slate-900 placeholder:text-slate-400"
                disabled={loading}
              />
              <button
                type="submit"
                disabled={!input.trim() || loading}
                className="bg-gradient-to-r from-blue-700 to-indigo-600 text-white px-8 py-4 rounded-xl hover:shadow-lg disabled:opacity-50 disabled:cursor-not-allowed transition-all flex items-center space-x-2 font-semibold"
              >
                <Send className="w-5 h-5" />
                <span>Ask</span>
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
