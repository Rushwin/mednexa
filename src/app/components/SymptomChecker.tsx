import { useState, useRef, useEffect } from 'react';
import { Send, Bot, User, AlertTriangle, Clock, CheckCircle, Sparkles } from 'lucide-react';
import { Navigation } from './Navigation';
import { ConfidenceScore, UrgencyRibbon, SeverityBadge } from './UIComponents';
import type { View, UserRole } from '../App';
import { API_BASE_URL } from '@/config';

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  diagnosis?: {
    condition: string;
    confidence: number;
    urgency: 'low' | 'medium' | 'high';
    recommendations: string[];
  };
}

interface SymptomCheckerProps {
  onViewChange: (view: View) => void;
  onBackToLanding: () => void;
  userRole: UserRole;
}

export function SymptomChecker({ onViewChange, onBackToLanding, userRole }: SymptomCheckerProps) {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      role: 'assistant',
      content: "Hello! I'm MedNexa's AI Symptom Checker. I can help you understand your symptoms and provide guidance. Please describe what you're experiencing, including when symptoms started, severity, and any other relevant details.",
    },
  ]);
  const [input, setInput] = useState('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const analyzeSymptoms = async (userInput: string): Promise<Message['diagnosis']> => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/symptom-checker`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ symptoms: userInput })
      });
      
      const data = await response.json();
      const analysisText = data.analysis;
      
      // The backend now returns a stringified JSON in the 'analysis' field
      // e.g. "{\"condition\": \"...\", \"confidence\": 85, \"urgency\": \"low\", \"recommendations\": []}"
      try {
        const parsed = JSON.parse(analysisText);
        return {
          condition: parsed.condition || 'General Assessment Needed',
          confidence: parsed.confidence || 85,
          urgency: parsed.urgency || 'low',
          recommendations: parsed.recommendations || ['Monitor your symptoms closely', 'Consult with a healthcare provider']
        };
      } catch (e) {
        // Fallback if parsing fails
        return {
          condition: 'General Assessment Needed',
          confidence: 45,
          urgency: 'low',
          recommendations: [
            'Monitor your symptoms closely',
            'Consult with a healthcare provider for accurate diagnosis'
          ],
        };
      }
    } catch (err) {
      console.error(err);
      return {
        condition: 'Backend Connection Error',
        confidence: 0,
        urgency: 'low',
        recommendations: ['Ensure the FastAPI backend is running on port 8000.', 'Check your API key.'],
      };
    }
  };

  const handleSend = () => {
    const userQuery = input.trim();
    if (!userQuery || isAnalyzing) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: userQuery,
    };

    setMessages((prev) => [...prev, userMessage]);
    setInput('');
    setIsAnalyzing(true);

    // Simulate AI analysis delay
    setTimeout(async () => {
      const diagnosis = await analyzeSymptoms(userQuery);
      const assistantMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: `Based on your symptoms, I've completed the analysis using our multimodal AI diagnostic engine:`,
        diagnosis,
      };

      setMessages((prev) => [...prev, assistantMessage]);
      setIsAnalyzing(false);
    }, 500);
  };

  return (
    <div className="min-h-screen flex flex-col bg-background-clinical">
      <Navigation
        currentView="symptom-checker"
        onViewChange={onViewChange}
        onBackToLanding={onBackToLanding}
        userRole={userRole}
      />

      <div className="flex-1 container mx-auto px-6 py-8 max-w-5xl">
        {/* Header Card */}
        <div className="bg-gradient-to-r from-[#1E40AF] to-[#0D9488] rounded-2xl p-8 mb-6 text-white shadow-lg">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold mb-2" style={{ fontFamily: 'Inter, sans-serif' }}>AI Symptom Checker</h1>
              <p className="text-blue-100">AI-powered conversational diagnosis with confidence scoring</p>
            </div>
            <Sparkles className="w-12 h-12 text-blue-200" />
          </div>
        </div>

        <div className="bg-white rounded-2xl shadow-xl border border-slate-200 h-[calc(100vh-280px)] flex flex-col">
          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-6 space-y-6">
            {messages.map((message) => (
              <div
                key={message.id}
                className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div className={`flex space-x-3 max-w-3xl ${message.role === 'user' ? 'flex-row-reverse space-x-reverse' : ''}`}>
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 shadow-md ${
                    message.role === 'user' ? 'bg-[#1E40AF]' : 'bg-gradient-to-br from-[#0D9488] to-[#10B981]'
                  }`}>
                    {message.role === 'user' ? (
                      <User className="w-5 h-5 text-white" />
                    ) : (
                      <Bot className="w-5 h-5 text-white" />
                    )}
                  </div>
                  <div className={`flex-1 ${message.role === 'user' ? 'text-right' : ''}`}>
                    <div className={`inline-block p-5 rounded-xl shadow-sm ${
                      message.role === 'user'
                        ? 'bg-[#1E40AF] text-white'
                        : 'bg-slate-50 text-slate-900 border border-slate-200'
                    }`}>
                      {message.content}
                    </div>
                    
                    {message.diagnosis && (
                      <div className="mt-6 space-y-4">
                        {/* Urgency Ribbon */}
                        <UrgencyRibbon urgency={message.diagnosis.urgency} />

                        {/* Diagnosis Card */}
                        <div className="bg-white border-2 border-slate-200 rounded-xl p-6 shadow-md">
                          <div className="flex items-start justify-between mb-4">
                            <div className="flex-1">
                              <p className="text-xs uppercase tracking-wider text-slate-500 font-semibold mb-2">Potential Diagnosis</p>
                              <h3 className="text-xl font-bold text-slate-900" style={{ fontFamily: 'Inter, sans-serif' }}>
                                {message.diagnosis.condition}
                              </h3>
                            </div>
                            <SeverityBadge 
                              severity={
                                message.diagnosis.urgency === 'high' ? 'critical' :
                                message.diagnosis.urgency === 'medium' ? 'attention' : 'normal'
                              } 
                            />
                          </div>
                          <ConfidenceScore 
                            score={message.diagnosis.confidence} 
                            label="Diagnostic Confidence"
                            size="lg"
                          />
                        </div>

                        {/* Recommendations */}
                        <div className="bg-gradient-to-br from-blue-50 to-teal-50 border border-blue-200 rounded-xl p-6">
                          <div className="flex items-center space-x-2 mb-4">
                            <CheckCircle className="w-5 h-5 text-[#0D9488]" />
                            <h4 className="font-semibold text-slate-900" style={{ fontFamily: 'Inter, sans-serif' }}>Clinical Recommendations</h4>
                          </div>
                          <ul className="space-y-3">
                            {message.diagnosis.recommendations.map((rec, idx) => (
                              <li key={idx} className="flex items-start space-x-3">
                                <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-[#0D9488] text-white text-xs font-semibold flex-shrink-0 mt-0.5">
                                  {idx + 1}
                                </span>
                                <span className="text-sm text-slate-700 leading-relaxed">{rec}</span>
                              </li>
                            ))}
                          </ul>
                        </div>

                        {/* AI Disclaimer */}
                        <div className="bg-amber-50 border border-amber-200 rounded-lg p-4">
                          <div className="flex items-start space-x-3">
                            <AlertTriangle className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
                            <div className="text-xs text-amber-900">
                              <p className="font-semibold mb-1">AI-Generated Assessment</p>
                              <p>This assessment is for informational purposes only and does not constitute medical advice. Please consult a healthcare provider for proper diagnosis and treatment.</p>
                            </div>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))}
            
            {isAnalyzing && (
              <div className="flex justify-start">
                <div className="flex space-x-3 max-w-3xl">
                  <div className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 shadow-md bg-gradient-to-br from-[#0D9488] to-[#10B981]">
                    <Bot className="w-5 h-5 text-white" />
                  </div>
                  <div className="bg-slate-50 border border-slate-200 p-5 rounded-xl shadow-sm">
                    <div className="flex items-center space-x-3">
                      <div className="flex items-center space-x-2">
                        <div className="w-2 h-2 bg-[#0D9488] rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                        <div className="w-2 h-2 bg-[#0D9488] rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                        <div className="w-2 h-2 bg-[#0D9488] rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                      </div>
                      <span className="text-sm text-slate-600">Analyzing symptoms...</span>
                    </div>
                  </div>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Input Area */}
          <div className="p-6 border-t border-slate-200 bg-slate-50">
            <div className="flex space-x-4">
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && handleSend()}
                placeholder="Describe your symptoms in detail..."
                className="flex-1 px-5 py-4 border-2 border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#1E40AF] focus:border-transparent bg-white transition-all text-slate-900 placeholder:text-slate-400"
                disabled={isAnalyzing}
                aria-label="Symptom description"
              />
              <button
                onClick={handleSend}
                disabled={!input.trim() || isAnalyzing}
                className="bg-gradient-to-r from-[#1E40AF] to-[#0D9488] text-white px-8 py-4 rounded-xl hover:shadow-lg disabled:opacity-50 disabled:cursor-not-allowed transition-all flex items-center space-x-2 font-semibold"
                aria-label="Send message"
              >
                <Send className="w-5 h-5" />
                <span>Analyze</span>
              </button>
            </div>
            <p className="text-xs text-slate-500 mt-3 flex items-center space-x-1">
              <span>⚕️</span>
              <span>AI assistant for informational purposes only. Not a substitute for professional medical advice.</span>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}