import { Activity, FileText, ImageIcon, Heart, Pill, Home, Menu, X, Calendar, MessageSquare } from 'lucide-react';
import { useState } from 'react';
import type { View, UserRole } from '../App';

interface NavigationProps {
  currentView: View;
  onViewChange: (view: View) => void;
  onBackToLanding: () => void;
  userRole: UserRole;
}

export function Navigation({ currentView, onViewChange, onBackToLanding, userRole }: NavigationProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  if (userRole === 'doctor' || userRole === 'pharmacist') {
    return null; // Doctor and pharmacist have their own navigation
  }

  const navItems = [
    { view: 'symptom-checker' as View, icon: Activity, label: 'Symptom Checker', color: 'text-[#1E40AF]' },
    { view: 'chat' as View, icon: MessageSquare, label: 'AI Chatbot', color: 'text-[#2563EB]' },
    { view: 'prescription-analysis' as View, icon: FileText, label: 'Prescription', color: 'text-[#0D9488]' },
    { view: 'medical-image' as View, icon: ImageIcon, label: 'Medical Images', color: 'text-[#10B981]' },
    { view: 'health-dashboard' as View, icon: Heart, label: 'Dashboard', color: 'text-[#F97316]' },
    { view: 'medication-tracker' as View, icon: Pill, label: 'Medications', color: 'text-[#EF4444]' },
    { view: 'appointment-booking' as View, icon: Calendar, label: 'Book Doctor', color: 'text-[#4F46E5]' },
  ];

  return (
    <nav className="bg-white border-b-2 border-slate-200 sticky top-0 z-50 shadow-sm">
      <div className="container mx-auto px-6">
        <div className="flex items-center justify-between h-18">
          <div className="flex items-center space-x-8">
            <button
              onClick={onBackToLanding}
              className="flex items-center space-x-3 group"
              aria-label="Return to home"
            >
              <div className="w-10 h-10 bg-gradient-to-r from-[#1E40AF] to-[#0D9488] rounded-xl flex items-center justify-center group-hover:shadow-lg transition-all">
                <Home className="w-5 h-5 text-white" />
              </div>
              <div>
                <span className="font-bold text-xl text-slate-900" style={{ fontFamily: 'Inter, sans-serif' }}>MedNexa</span>
                <p className="text-xs text-slate-500">Patient Portal</p>
              </div>
            </button>
            
            <div className="hidden lg:flex space-x-2">
              {navItems.map((item) => {
                const Icon = item.icon;
                const isActive = currentView === item.view;
                return (
                  <button
                    key={item.view}
                    onClick={() => onViewChange(item.view)}
                    className={`flex items-center space-x-2 px-5 py-3 rounded-xl transition-all font-medium ${
                      isActive
                        ? 'bg-gradient-to-r from-blue-50 to-teal-50 border-2 border-[#1E40AF] shadow-sm'
                        : 'text-slate-600 hover:bg-slate-50 border-2 border-transparent'
                    }`}
                    aria-label={`Navigate to ${item.label}`}
                    aria-current={isActive ? 'page' : undefined}
                  >
                    <Icon className={`w-5 h-5 ${isActive ? item.color : 'text-slate-400'}`} />
                    <span className={`text-sm ${isActive ? 'text-slate-900' : ''}`}>{item.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Mobile Menu Button */}
          <button
            className="lg:hidden p-2 rounded-lg hover:bg-slate-100"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            aria-label="Toggle menu"
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>

        {/* Mobile Menu */}
        {mobileMenuOpen && (
          <div className="lg:hidden py-4 border-t border-slate-200">
            <div className="space-y-2">
              {navItems.map((item) => {
                const Icon = item.icon;
                const isActive = currentView === item.view;
                return (
                  <button
                    key={item.view}
                    onClick={() => {
                      onViewChange(item.view);
                      setMobileMenuOpen(false);
                    }}
                    className={`w-full flex items-center space-x-3 px-4 py-3 rounded-xl transition-all ${
                      isActive
                        ? 'bg-gradient-to-r from-blue-50 to-teal-50 border-2 border-[#1E40AF]'
                        : 'text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    <Icon className={`w-5 h-5 ${isActive ? item.color : 'text-slate-400'}`} />
                    <span className="text-sm font-medium">{item.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </nav>
  );
}