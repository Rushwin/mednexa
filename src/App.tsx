import React from 'react';
import { Routes, Route } from 'react-router-dom';
import HomePage from './pages/HomePage';
import PatientDashboard from './pages/PatientDashboard';
import DoctorPortal from './pages/DoctorPortal';
import PharmacistPortal from './pages/PharmacistPortal';
import AppointmentBooking from './pages/AppointmentBooking';
import SymptomChecker from './pages/SymptomChecker';
import PrescriptionScanner from './pages/PrescriptionScanner';
import Chatbot from './pages/Chatbot';
import AppLayout from './components/layout/AppLayout';

const App = () => {
  return (
    <AppLayout>
      <Routes>
      <Route path="/" element={<HomePage />} />
      <Route path="/dashboard" element={<PatientDashboard />} />
      <Route path="/doctor" element={<DoctorPortal />} />
      <Route path="/pharmacist" element={<PharmacistPortal />} />
      <Route path="/symptom-checker" element={<SymptomChecker />} />
      <Route path="/scan-rx" element={<PrescriptionScanner />} />
      <Route path="/chat" element={<Chatbot />} />
      <Route path="/my-health" element={<div className="p-8">Health Monitoring (Coming Soon)</div>} />
      
      {/* Appointment Booking */}
      <Route path="/book-appointment" element={<AppointmentBooking />} />
    </Routes>
    </AppLayout>
  );
};

export default App;
