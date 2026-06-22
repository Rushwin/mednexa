import { useState } from 'react';
import { LandingPage } from './components/LandingPage';
import { SymptomChecker } from './components/SymptomChecker';
import { PrescriptionAnalysis } from './components/PrescriptionAnalysis';
import { MedicalImageAnalysis } from './components/MedicalImageAnalysis';
import { HealthDashboard } from './components/HealthDashboard';
import { DoctorPortal } from './components/DoctorPortal';
import { PharmacistPortal } from './components/PharmacistPortal';
import { MedicationTracker } from './components/MedicationTracker';
import { AppointmentBooking } from './components/AppointmentBooking';
import { Chatbot } from './components/Chatbot';

export type UserRole = 'patient' | 'doctor' | 'pharmacist' | null;
export type View = 'landing' | 'symptom-checker' | 'chat' | 'prescription-analysis' | 'medical-image' | 'health-dashboard' | 'doctor-portal' | 'pharmacist-portal' | 'medication-tracker' | 'appointment-booking';

export default function App() {
  const [userRole, setUserRole] = useState<UserRole>(null);
  const [currentView, setCurrentView] = useState<View>('landing');
  const [selectedDoctorId, setSelectedDoctorId] = useState<string>('doc_1');

  const handleRoleSelect = (role: UserRole) => {
    setUserRole(role);
    if (role === 'patient') {
      setCurrentView('symptom-checker');
    } else if (role === 'doctor') {
      setCurrentView('doctor-portal');
    } else if (role === 'pharmacist') {
      setCurrentView('pharmacist-portal');
    }
  };

  const handleViewChange = (view: View) => {
    setCurrentView(view);
  };

  const handleBackToLanding = () => {
    setUserRole(null);
    setCurrentView('landing');
  };

  if (currentView === 'landing') {
    return <LandingPage onRoleSelect={handleRoleSelect} />;
  }

  return (
    <div className="min-h-screen bg-slate-50">
      {currentView === 'symptom-checker' && (
        <SymptomChecker 
          onViewChange={handleViewChange} 
          onBackToLanding={handleBackToLanding}
          userRole={userRole}
        />
      )}
      {currentView === 'chat' && (
        <Chatbot 
          onViewChange={handleViewChange} 
          onBackToLanding={handleBackToLanding}
          userRole={userRole}
        />
      )}
      {currentView === 'prescription-analysis' && (
        <PrescriptionAnalysis 
          onViewChange={handleViewChange} 
          onBackToLanding={handleBackToLanding}
          userRole={userRole}
        />
      )}
      {currentView === 'medical-image' && (
        <MedicalImageAnalysis 
          onViewChange={handleViewChange} 
          onBackToLanding={handleBackToLanding}
          userRole={userRole}
        />
      )}
      {currentView === 'health-dashboard' && (
        <HealthDashboard 
          onViewChange={handleViewChange} 
          onBackToLanding={handleBackToLanding}
          userRole={userRole}
        />
      )}
      {currentView === 'medication-tracker' && (
        <MedicationTracker 
          onViewChange={handleViewChange} 
          onBackToLanding={handleBackToLanding}
          userRole={userRole}
        />
      )}
      {currentView === 'appointment-booking' && (
        <AppointmentBooking 
          onViewChange={handleViewChange} 
          onBackToLanding={handleBackToLanding}
          userRole={userRole}
          selectedDoctorId={selectedDoctorId}
          onDoctorSelect={setSelectedDoctorId}
        />
      )}
      {currentView === 'doctor-portal' && (
        <DoctorPortal 
          onViewChange={handleViewChange} 
          onBackToLanding={handleBackToLanding}
          selectedDoctorId={selectedDoctorId}
          onDoctorSelect={setSelectedDoctorId}
        />
      )}
      {currentView === 'pharmacist-portal' && (
        <PharmacistPortal 
          onViewChange={handleViewChange} 
          onBackToLanding={handleBackToLanding}
        />
      )}
    </div>
  );
}
