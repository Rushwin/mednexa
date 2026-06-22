import { useState } from 'react';
import { Upload, ImageIcon, AlertCircle, Info, TrendingUp } from 'lucide-react';
import { Navigation } from './Navigation';
import type { View, UserRole } from '../App';
import { API_BASE_URL } from '@/config';

interface MedicalImageAnalysisProps {
  onViewChange: (view: View) => void;
  onBackToLanding: () => void;
  userRole: UserRole;
}

interface ImageAnalysis {
  imageType: string;
  findings: {
    area: string;
    description: string;
    severity: 'normal' | 'attention' | 'urgent';
  }[];
  aiConfidence: number;
  summary: string;
  nextSteps: string[];
}

export function MedicalImageAnalysis({ onViewChange, onBackToLanding, userRole }: MedicalImageAnalysisProps) {
  const [selectedImage, setSelectedImage] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysis, setAnalysis] = useState<ImageAnalysis | null>(null);
  const [imageType, setImageType] = useState<string>('xray');

  const handleImageSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      setSelectedImage(file);
      setAnalysis(null);

      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const analyzeImage = async () => {
    if (!selectedImage) return;

    setIsAnalyzing(true);

    try {
      const formData = new FormData();
      formData.append('file', selectedImage);

      const response = await fetch(`${API_BASE_URL}/api/medical-image-analyzer`, {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        throw new Error('Failed to analyze image');
      }

      const data = await response.json();
      const parsed = JSON.parse(data.analysis);
      setAnalysis({
        imageType: parsed.imageType || 'Medical Scan',
        findings: parsed.findings || [],
        aiConfidence: parsed.aiConfidence ?? 85,
        summary: parsed.summary || '',
        nextSteps: parsed.nextSteps || [],
      });
    } catch (error) {
      console.error("Error analyzing medical image:", error);
      setAnalysis({
        imageType: "Analysis Error",
        findings: [
          { area: "System Connection", description: "Could not connect to FastAPI server.", severity: "urgent" }
        ],
        aiConfidence: 0,
        summary: "Failed to perform AI analysis. Please verify your backend server is running.",
        nextSteps: [
          "Ensure FastAPI is active on port 8000.",
          "Ensure GEMINI_API_KEY is configured in your backend .env file."
        ]
      });
    } finally {
      setIsAnalyzing(false);
    }
  };

  const getSeverityBadge = (severity: 'normal' | 'attention' | 'urgent') => {
    switch (severity) {
      case 'normal':
        return <span className="px-2 py-1 bg-green-100 text-green-800 text-xs rounded-full">Normal</span>;
      case 'attention':
        return <span className="px-2 py-1 bg-orange-100 text-orange-800 text-xs rounded-full">Needs Attention</span>;
      case 'urgent':
        return <span className="px-2 py-1 bg-red-100 text-red-800 text-xs rounded-full">Urgent</span>;
    }
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Navigation
        currentView="medical-image"
        onViewChange={onViewChange}
        onBackToLanding={onBackToLanding}
        userRole={userRole}
      />

      <div className="flex-1 container mx-auto px-6 py-8 max-w-7xl">
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-2">Medical Image Analysis</h1>
          <p className="text-slate-600">
            AI-powered analysis of X-rays, MRIs, CT scans, and other medical imaging
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Upload Section */}
          <div className="space-y-6">
            <div className="bg-white rounded-xl shadow-lg p-8">
              <h2 className="text-xl font-semibold mb-6">Upload Medical Image</h2>
              
              <div className="mb-6">
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  Image Type
                </label>
                <select
                  value={imageType}
                  onChange={(e) => setImageType(e.target.value)}
                  className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="xray">X-Ray</option>
                  <option value="mri">MRI</option>
                  <option value="ct">CT Scan</option>
                  <option value="ultrasound">Ultrasound</option>
                </select>
              </div>

              <div className="border-2 border-dashed border-slate-300 rounded-lg p-12 text-center hover:border-blue-500 transition-colors">
                <input
                  type="file"
                  id="image-upload"
                  accept="image/*"
                  onChange={handleImageSelect}
                  className="hidden"
                />
                <label htmlFor="image-upload" className="cursor-pointer">
                  <Upload className="w-16 h-16 text-slate-400 mx-auto mb-4" />
                  <p className="font-medium mb-2">Click to upload medical image</p>
                  <p className="text-sm text-slate-500">PNG, JPG, DICOM (max 50MB)</p>
                </label>
              </div>

              {imagePreview && (
                <div className="mt-6">
                  <div className="bg-slate-900 rounded-lg p-4 mb-4">
                    <img
                      src={imagePreview}
                      alt="Medical scan preview"
                      className="w-full h-64 object-contain"
                    />
                  </div>
                  <button
                    onClick={analyzeImage}
                    disabled={isAnalyzing}
                    className="w-full bg-blue-600 text-white py-3 rounded-lg hover:bg-blue-700 disabled:bg-slate-300 transition-colors font-medium"
                  >
                    {isAnalyzing ? 'Analyzing Image...' : 'Analyze Image'}
                  </button>
                </div>
              )}
            </div>

            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <div className="flex items-start space-x-3">
                <Info className="w-5 h-5 text-blue-600 mt-0.5 flex-shrink-0" />
                <div className="text-sm text-blue-900">
                  <p className="font-medium mb-1">Important Notice</p>
                  <p>This AI analysis is intended to assist healthcare professionals and should not replace professional medical diagnosis. Always consult with a qualified radiologist or physician.</p>
                </div>
              </div>
            </div>
          </div>

          {/* Analysis Results */}
          <div className="bg-white rounded-xl shadow-lg p-8">
            <h2 className="text-xl font-semibold mb-6">AI Analysis Results</h2>
            
            {!analysis && !isAnalyzing && (
              <div className="text-center py-12">
                <ImageIcon className="w-16 h-16 text-slate-300 mx-auto mb-4" />
                <p className="text-slate-500">Upload and analyze an image to see AI-powered insights</p>
              </div>
            )}

            {isAnalyzing && (
              <div className="text-center py-12">
                <div className="inline-block animate-spin rounded-full h-12 w-12 border-4 border-slate-200 border-t-blue-600 mb-4" />
                <p className="text-slate-600">Analyzing medical image...</p>
                <p className="text-sm text-slate-500 mt-2">Processing with AI vision models</p>
              </div>
            )}

            {analysis && (
              <div className="space-y-6 max-h-[700px] overflow-y-auto">
                {/* Image Type & Confidence */}
                <div className="bg-slate-50 rounded-lg p-4">
                  <div className="flex items-center justify-between mb-3">
                    <div>
                      <p className="text-sm text-slate-600">Image Type</p>
                      <p className="font-semibold text-lg">{analysis.imageType}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm text-slate-600">AI Confidence</p>
                      <div className="flex items-center space-x-2">
                        <div className="bg-slate-200 rounded-full h-2 w-24">
                          <div
                            className="bg-green-600 h-2 rounded-full"
                            style={{ width: `${analysis.aiConfidence}%` }}
                          />
                        </div>
                        <span className="font-semibold">{analysis.aiConfidence}%</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Summary */}
                <div>
                  <h3 className="font-semibold mb-2">Summary</h3>
                  <p className="text-slate-700 leading-relaxed">{analysis.summary}</p>
                </div>

                {/* Findings */}
                <div>
                  <h3 className="font-semibold mb-3">Detailed Findings</h3>
                  <div className="space-y-3">
                    {analysis.findings.map((finding, idx) => (
                      <div key={idx} className="border border-slate-200 rounded-lg p-4">
                        <div className="flex items-start justify-between mb-2">
                          <h4 className="font-medium">{finding.area}</h4>
                          {getSeverityBadge(finding.severity)}
                        </div>
                        <p className="text-sm text-slate-600">{finding.description}</p>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Next Steps */}
                <div>
                  <h3 className="font-semibold mb-3 flex items-center space-x-2">
                    <TrendingUp className="w-5 h-5 text-blue-600" />
                    <span>Recommended Next Steps</span>
                  </h3>
                  <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                    <ul className="space-y-2">
                      {analysis.nextSteps.map((step, idx) => (
                        <li key={idx} className="flex items-start space-x-2 text-sm">
                          <span className="text-blue-600 mt-1">•</span>
                          <span>{step}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                {/* Disclaimer */}
                <div className="bg-orange-50 border border-orange-200 rounded-lg p-4">
                  <div className="flex items-start space-x-3">
                    <AlertCircle className="w-5 h-5 text-orange-600 mt-0.5 flex-shrink-0" />
                    <div className="text-sm text-orange-900">
                      <p className="font-medium">Professional Review Required</p>
                      <p className="mt-1">These AI-generated findings must be reviewed and confirmed by a licensed radiologist or physician before any clinical decisions are made.</p>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
