import { Activity, FileText, ImageIcon, Heart, Users, ShieldCheck, Brain, Pill } from 'lucide-react';
import type { UserRole } from '../App';

interface LandingPageProps {
  onRoleSelect: (role: UserRole) => void;
}

export function LandingPage({ onRoleSelect }: LandingPageProps) {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-blue-50">
      {/* Hero Section */}
      <div className="container mx-auto px-6 py-16">
        <div className="text-center mb-20">
          <div className="flex items-center justify-center mb-8">
            <div className="relative">
              <div className="absolute inset-0 bg-gradient-to-r from-[#1E40AF] to-[#0D9488] rounded-2xl blur-xl opacity-30"></div>
              <div className="relative bg-gradient-to-r from-[#1E40AF] to-[#0D9488] p-5 rounded-2xl shadow-lg">
                <Brain className="w-14 h-14 text-white" />
              </div>
            </div>
          </div>
          <h1 className="text-6xl font-bold mb-6 bg-gradient-to-r from-[#1E40AF] via-[#0D9488] to-[#10B981] bg-clip-text text-transparent" style={{ fontFamily: 'Inter, sans-serif' }}>
            MedNexa
          </h1>
          <p className="text-xl text-slate-700 max-w-3xl mx-auto mb-4 leading-relaxed">
            AI-powered medical intelligence platform that helps you manage your health through accurate diagnostics, 
            prescription safety, and personalized guidance.
          </p>
          <div className="inline-flex items-center gap-2 text-sm text-slate-600 bg-white px-4 py-2 rounded-full border border-slate-200 shadow-sm">
            <ShieldCheck className="w-4 h-4 text-[#10B981]" />
            <span>HIPAA Compliant • Clinical-Grade AI • Trusted by Healthcare Professionals</span>
          </div>
          
          {/* Role Selection */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-5xl mx-auto mb-20 mt-16">
            <button
              onClick={() => onRoleSelect('patient')}
              className="group bg-white p-10 rounded-2xl shadow-md hover:shadow-2xl transition-all duration-300 border-2 border-transparent hover:border-[#1E40AF] relative overflow-hidden"
              aria-label="Access patient portal"
            >
              <div className="absolute inset-0 bg-gradient-to-br from-blue-50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity"></div>
              <div className="relative">
                <div className="w-16 h-16 bg-blue-100 rounded-xl flex items-center justify-center mx-auto mb-6 group-hover:scale-110 transition-transform">
                  <Heart className="w-8 h-8 text-[#1E40AF]" />
                </div>
                <h3 className="text-xl font-semibold mb-3 text-slate-900">I'm a Patient</h3>
                <p className="text-sm text-slate-600 leading-relaxed">Access symptom checker, prescription analysis, and personalized health monitoring</p>
              </div>
            </button>
            
            <button
              onClick={() => onRoleSelect('doctor')}
              className="group bg-white p-10 rounded-2xl shadow-md hover:shadow-2xl transition-all duration-300 border-2 border-transparent hover:border-[#0D9488] relative overflow-hidden"
              aria-label="Access doctor portal"
            >
              <div className="absolute inset-0 bg-gradient-to-br from-teal-50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity"></div>
              <div className="relative">
                <div className="w-16 h-16 bg-teal-100 rounded-xl flex items-center justify-center mx-auto mb-6 group-hover:scale-110 transition-transform">
                  <Users className="w-8 h-8 text-[#0D9488]" />
                </div>
                <h3 className="text-xl font-semibold mb-3 text-slate-900">I'm a Doctor</h3>
                <p className="text-sm text-slate-600 leading-relaxed">Enhanced diagnostic support, AI note summarization, and clinical decision tools</p>
              </div>
            </button>
            
            <button
              onClick={() => onRoleSelect('pharmacist')}
              className="group bg-white p-10 rounded-2xl shadow-md hover:shadow-2xl transition-all duration-300 border-2 border-transparent hover:border-[#10B981] relative overflow-hidden"
              aria-label="Access pharmacist portal"
            >
              <div className="absolute inset-0 bg-gradient-to-br from-emerald-50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity"></div>
              <div className="relative">
                <div className="w-16 h-16 bg-emerald-100 rounded-xl flex items-center justify-center mx-auto mb-6 group-hover:scale-110 transition-transform">
                  <Pill className="w-8 h-8 text-[#10B981]" />
                </div>
                <h3 className="text-xl font-semibold mb-3 text-slate-900">I'm a Pharmacist</h3>
                <p className="text-sm text-slate-600 leading-relaxed">Prescription validation, drug interaction alerts, and safety monitoring</p>
              </div>
            </button>
          </div>
        </div>

        {/* Features Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-20">
          <div className="bg-white p-8 rounded-xl shadow-sm border border-slate-200 hover:shadow-md transition-shadow">
            <div className="w-14 h-14 bg-gradient-to-br from-blue-100 to-blue-50 rounded-xl flex items-center justify-center mb-5">
              <Activity className="w-7 h-7 text-[#1E40AF]" />
            </div>
            <h3 className="font-semibold text-lg mb-3 text-slate-900">AI Symptom Checker</h3>
            <p className="text-sm text-slate-600 leading-relaxed">
              Conversational analysis with confidence-scored diagnoses and urgency levels
            </p>
            <div className="mt-4 inline-flex items-center text-xs text-[#1E40AF] font-medium">
              <span className="monospace">AI Confidence: 85-95%</span>
            </div>
          </div>

          <div className="bg-white p-8 rounded-xl shadow-sm border border-slate-200 hover:shadow-md transition-shadow">
            <div className="w-14 h-14 bg-gradient-to-br from-teal-100 to-teal-50 rounded-xl flex items-center justify-center mb-5">
              <FileText className="w-7 h-7 text-[#0D9488]" />
            </div>
            <h3 className="font-semibold text-lg mb-3 text-slate-900">Prescription Analysis</h3>
            <p className="text-sm text-slate-600 leading-relaxed">
              OCR-based validation for drug interactions and dosage safety
            </p>
            <div className="mt-4 inline-flex items-center text-xs text-[#0D9488] font-medium">
              <span className="monospace">OCR Accuracy: 99.2%</span>
            </div>
          </div>

          <div className="bg-white p-8 rounded-xl shadow-sm border border-slate-200 hover:shadow-md transition-shadow">
            <div className="w-14 h-14 bg-gradient-to-br from-emerald-100 to-emerald-50 rounded-xl flex items-center justify-center mb-5">
              <ImageIcon className="w-7 h-7 text-[#10B981]" />
            </div>
            <h3 className="font-semibold text-lg mb-3 text-slate-900">Medical Image Analysis</h3>
            <p className="text-sm text-slate-600 leading-relaxed">
              AI-driven insights from X-rays, MRIs, and other medical scans
            </p>
            <div className="mt-4 inline-flex items-center text-xs text-[#10B981] font-medium">
              <span className="monospace">Detection Rate: 94%</span>
            </div>
          </div>

          <div className="bg-white p-8 rounded-xl shadow-sm border border-slate-200 hover:shadow-md transition-shadow">
            <div className="w-14 h-14 bg-gradient-to-br from-orange-100 to-orange-50 rounded-xl flex items-center justify-center mb-5">
              <Heart className="w-7 h-7 text-[#F97316]" />
            </div>
            <h3 className="font-semibold text-lg mb-3 text-slate-900">Health Monitoring</h3>
            <p className="text-sm text-slate-600 leading-relaxed">
              Digital twin with personalized health plans and risk predictions
            </p>
            <div className="mt-4 inline-flex items-center text-xs text-[#F97316] font-medium">
              <span className="monospace">Risk Model: R² = 0.89</span>
            </div>
          </div>
        </div>

        {/* Benefits Section */}
        <div className="bg-white rounded-3xl shadow-xl border border-slate-200 p-16 mb-16">
          <h2 className="text-4xl font-bold text-center mb-16 text-slate-900">Why Healthcare Professionals Choose MedNexa</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-16">
            <div className="text-center">
              <div className="w-20 h-20 bg-gradient-to-br from-blue-500 to-blue-600 rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-lg">
                <ShieldCheck className="w-10 h-10 text-white" />
              </div>
              <h3 className="font-semibold text-xl mb-4 text-slate-900">For Patients</h3>
              <p className="text-slate-600 leading-relaxed">Safer, faster health insights with AI-powered analysis and personalized care recommendations</p>
            </div>
            
            <div className="text-center">
              <div className="w-20 h-20 bg-gradient-to-br from-teal-500 to-teal-600 rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-lg">
                <Brain className="w-10 h-10 text-white" />
              </div>
              <h3 className="font-semibold text-xl mb-4 text-slate-900">For Doctors</h3>
              <p className="text-slate-600 leading-relaxed">Enhanced diagnostic support with AI-assisted decision making and streamlined clinical workflows</p>
            </div>
            
            <div className="text-center">
              <div className="w-20 h-20 bg-gradient-to-br from-emerald-500 to-emerald-600 rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-lg">
                <Pill className="w-10 h-10 text-white" />
              </div>
              <h3 className="font-semibold text-xl mb-4 text-slate-900">For Pharmacists</h3>
              <p className="text-slate-600 leading-relaxed">Efficient prescription review with automated interaction alerts and safety validation</p>
            </div>
          </div>
        </div>

        {/* Trust Indicators */}
        <div className="bg-gradient-to-r from-slate-900 to-slate-800 rounded-2xl p-12 text-center text-white shadow-xl">
          <p className="text-sm uppercase tracking-wider text-slate-400 mb-4">Trusted Globally</p>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            <div>
              <p className="text-4xl font-bold mb-1">10K+</p>
              <p className="text-sm text-slate-400">Healthcare Professionals</p>
            </div>
            <div>
              <p className="text-4xl font-bold mb-1">500K+</p>
              <p className="text-sm text-slate-400">Patients Served</p>
            </div>
            <div>
              <p className="text-4xl font-bold mb-1">99.9%</p>
              <p className="text-sm text-slate-400">Uptime Guarantee</p>
            </div>
            <div>
              <p className="text-4xl font-bold mb-1">HIPAA</p>
              <p className="text-sm text-slate-400">Compliant Platform</p>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="text-center text-slate-600 text-sm mt-16 space-y-2">
          <p className="font-medium">Making healthcare more accessible, accurate, and actionable</p>
          <p>Blending AI with real-world medical expertise</p>
          <p className="text-xs text-slate-500 mt-4">⚕️ This platform provides medical information support and should be used alongside professional medical advice</p>
        </div>
      </div>
    </div>
  );
}