import React, { useState } from 'react';
import { FileText, AlertTriangle, UploadCloud } from 'lucide-react';
import ReactMarkdown from 'react-markdown';

const PrescriptionScanner = () => {
  const [file, setFile] = useState<File | null>(null);
  const [result, setResult] = useState('');
  const [loading, setLoading] = useState(false);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0]);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file) return;
    
    setLoading(true);
    const formData = new FormData();
    formData.append('file', file);

    try {
      const response = await fetch('http://localhost:8000/api/prescription-analyzer', {
        method: 'POST',
        body: formData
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
        <div className="w-12 h-12 bg-emerald-100 text-emerald-600 rounded-2xl flex items-center justify-center">
          <FileText size={24} />
        </div>
        <div>
          <h1 className="text-3xl font-bold text-slate-800">Prescription Analyzer</h1>
          <p className="text-slate-500">Upload a photo of a prescription for AI extraction.</p>
        </div>
      </div>
      
      <div className="bg-amber-50 border border-amber-200 text-amber-800 p-4 rounded-xl flex items-start gap-3 mb-8">
        <AlertTriangle className="shrink-0 mt-0.5" size={20} />
        <p className="text-sm"><strong>Disclaimer:</strong> This tool uses OCR and Vision AI. It may misread text. Always verify with your pharmacist.</p>
      </div>

      <div className="grid md:grid-cols-2 gap-8">
        <form onSubmit={handleSubmit} className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100 h-fit flex flex-col items-center">
          <label className="w-full h-40 border-2 border-dashed border-emerald-200 rounded-xl flex flex-col items-center justify-center cursor-pointer hover:bg-emerald-50 transition">
            <UploadCloud size={32} className="text-emerald-500 mb-2" />
            <span className="text-sm font-semibold text-slate-600">
              {file ? file.name : "Click to upload prescription image"}
            </span>
            <input type="file" accept="image/*" className="hidden" onChange={handleFileChange} />
          </label>
          <button 
            type="submit" 
            disabled={loading || !file}
            className="mt-6 w-full bg-emerald-500 text-white font-bold py-3 rounded-xl hover:bg-emerald-600 disabled:opacity-50 transition-colors"
          >
            {loading ? 'Analyzing...' : 'Extract Details'}
          </button>
        </form>

        <div className="bg-slate-50 p-6 rounded-3xl shadow-inner border border-slate-200 min-h-[300px]">
          <h2 className="text-lg font-bold text-slate-800 mb-4">Extracted Info</h2>
          {result ? (
            <div className="prose prose-slate max-w-none text-sm">
              <ReactMarkdown>{result}</ReactMarkdown>
            </div>
          ) : (
            <p className="text-slate-400 italic flex h-full items-center justify-center">Extraction will appear here...</p>
          )}
        </div>
      </div>
    </div>
  );
};

export default PrescriptionScanner;
