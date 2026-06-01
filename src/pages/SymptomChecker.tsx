import React, { useState } from 'react';
import { Activity, AlertTriangle } from 'lucide-react';
import ReactMarkdown from 'react-markdown';

const SymptomChecker = () => {
  const [symptoms, setSymptoms] = useState('');
  const [result, setResult] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!symptoms.trim()) return;
    
    setLoading(true);
    try {
      const response = await fetch('http://localhost:8000/api/symptom-checker', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ symptoms })
      });
      const data = await response.json();
      setResult(data.analysis);
    } catch (err) {
      setResult('Error connecting to AI Backend. Ensure the FastAPI server is running and API key is set.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto p-6">
      <div className="flex items-center gap-4 mb-8">
        <div className="w-12 h-12 bg-orange-100 text-orange-500 rounded-2xl flex items-center justify-center">
          <Activity size={24} />
        </div>
        <div>
          <h1 className="text-3xl font-bold text-slate-800">AI Symptom Checker</h1>
          <p className="text-slate-500">Describe how you feel to get preliminary medical guidance.</p>
        </div>
      </div>
      
      <div className="bg-amber-50 border border-amber-200 text-amber-800 p-4 rounded-xl flex items-start gap-3 mb-8">
        <AlertTriangle className="shrink-0 mt-0.5" size={20} />
        <p className="text-sm"><strong>Disclaimer:</strong> This tool is powered by AI and is for informational purposes only. It does not replace professional medical advice, diagnosis, or treatment. Always consult with a doctor.</p>
      </div>

      <div className="grid md:grid-cols-2 gap-8">
        <form onSubmit={handleSubmit} className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100 h-fit">
          <label className="block text-sm font-semibold text-slate-700 mb-2">Describe your symptoms in detail</label>
          <textarea 
            className="w-full h-40 p-4 border border-slate-200 rounded-xl focus:ring-2 focus:ring-orange-500 focus:outline-none resize-none"
            placeholder="e.g. I have a headache, mild fever, and a sore throat since yesterday..."
            value={symptoms}
            onChange={(e) => setSymptoms(e.target.value)}
          ></textarea>
          <button 
            type="submit" 
            disabled={loading || !symptoms.trim()}
            className="mt-4 w-full bg-orange-500 text-white font-bold py-3 rounded-xl hover:bg-orange-600 disabled:opacity-50 transition-colors"
          >
            {loading ? 'Analyzing...' : 'Analyze Symptoms'}
          </button>
        </form>

        <div className="bg-slate-50 p-6 rounded-3xl shadow-inner border border-slate-200 min-h-[300px]">
          <h2 className="text-lg font-bold text-slate-800 mb-4">AI Analysis Result</h2>
          {result ? (
            <div className="prose prose-slate max-w-none text-sm">
              <ReactMarkdown>{result}</ReactMarkdown>
            </div>
          ) : (
            <p className="text-slate-400 italic flex h-full items-center justify-center">Results will appear here...</p>
          )}
        </div>
      </div>
    </div>
  );
};

export default SymptomChecker;
