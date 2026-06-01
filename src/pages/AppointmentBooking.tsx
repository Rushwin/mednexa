import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, CheckCircle2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { Doctor, TimeSlot, bookAppointment } from '../services/api';
import DoctorSearch from '../components/booking/DoctorSearch';
import TimeSlotSelection from '../components/booking/TimeSlotSelection';
import AppointmentForm from '../components/booking/AppointmentForm';
import BookingConfirmation from '../components/booking/BookingConfirmation';

const AppointmentBooking = () => {
  const [step, setStep] = useState(1);
  const [selectedDoctor, setSelectedDoctor] = useState<Doctor | null>(null);
  const [selectedDate, setSelectedDate] = useState<string>('');
  const [selectedSlot, setSelectedSlot] = useState<TimeSlot | null>(null);
  const [formData, setFormData] = useState<any>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleDoctorSelect = (doctor: Doctor) => {
    setSelectedDoctor(doctor);
    setStep(2);
  };

  const handleSlotSelect = (date: string, slot: TimeSlot) => {
    setSelectedDate(date);
    setSelectedSlot(slot);
    setStep(3);
  };

  const handleFormSubmit = async (data: any) => {
    setIsSubmitting(true);
    setFormData(data);
    
    // Simulate API call
    await bookAppointment({ doctor: selectedDoctor?.id, slot: selectedSlot?.id, data });
    
    setIsSubmitting(false);
    setStep(4);
  };

  const renderStepIndicator = () => {
    const steps = [
      { id: 1, label: 'Find Doctor' },
      { id: 2, label: 'Select Time' },
      { id: 3, label: 'Details' },
      { id: 4, label: 'Confirmation' },
    ];

    return (
      <div className="flex items-center justify-between mb-12 max-w-2xl mx-auto">
        {steps.map((s) => (
          <div key={s.id} className="flex flex-col items-center relative z-10">
            <motion.div 
              initial={false}
              animate={{ 
                backgroundColor: step > s.id ? '#10b981' : step === s.id ? '#2563eb' : '#ffffff',
                borderColor: step > s.id ? '#10b981' : step === s.id ? '#2563eb' : '#cbd5e1',
                color: step >= s.id ? '#ffffff' : '#94a3b8',
                scale: step === s.id ? 1.1 : 1
              }}
              className="w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm border-2 shadow-sm"
            >
              {step > s.id ? <CheckCircle2 size={20} /> : s.id}
            </motion.div>
            <span className={`text-xs mt-3 font-medium transition-colors ${step >= s.id ? 'text-slate-800' : 'text-slate-400'}`}>
              {s.label}
            </span>
          </div>
        ))}
        {/* Progress Line */}
        <div className="absolute left-1/2 -translate-x-1/2 top-5 w-full max-w-xl h-1 bg-slate-200 -z-0 hidden md:block rounded-full overflow-hidden">
          <motion.div 
            initial={{ width: '0%' }}
            animate={{ width: `${((step - 1) / 3) * 100}%` }}
            transition={{ duration: 0.5, ease: "easeInOut" }}
            className="h-full bg-blue-600 rounded-full" 
          />
        </div>
      </div>
    );
  };

  const stepVariants = {
    initial: { x: 20, opacity: 0 },
    animate: { x: 0, opacity: 1, transition: { duration: 0.4, ease: "easeOut" } },
    exit: { x: -20, opacity: 0, transition: { duration: 0.3 } }
  };

  return (
    <div className="max-w-5xl mx-auto relative">
      <header className="flex justify-between items-center mb-10">
        <div>
          <h1 className="text-3xl font-bold text-slate-800">Book Appointment</h1>
          <p className="text-slate-500 mt-1">Schedule a consultation with our specialists.</p>
        </div>
        <Link to="/dashboard" className="flex items-center text-blue-600 hover:text-blue-800 font-medium bg-blue-50 px-4 py-2 rounded-full transition-colors">
          <ArrowLeft size={18} className="mr-2" /> Dashboard
        </Link>
      </header>

      {renderStepIndicator()}

      <div className="relative bg-white/40 backdrop-blur-sm rounded-3xl p-1 md:p-6 min-h-[400px]">
        <AnimatePresence mode="wait">
          {isSubmitting && (
            <motion.div 
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              className="absolute inset-0 bg-white/80 backdrop-blur-md z-20 flex flex-col items-center justify-center rounded-3xl"
            >
              <div className="w-16 h-16 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin mb-4"></div>
              <div className="text-xl font-semibold text-blue-800">Processing Booking...</div>
              <p className="text-slate-500 mt-2">Securing your time slot and encrypting data.</p>
            </motion.div>
          )}

          {step === 1 && (
            <motion.div key="step1" variants={stepVariants} initial="initial" animate="animate" exit="exit">
              <DoctorSearch onDoctorSelect={handleDoctorSelect} />
            </motion.div>
          )}

          {step === 2 && selectedDoctor && (
            <motion.div key="step2" variants={stepVariants} initial="initial" animate="animate" exit="exit">
              <TimeSlotSelection 
                doctor={selectedDoctor} 
                onBack={() => setStep(1)} 
                onSlotSelect={handleSlotSelect} 
              />
            </motion.div>
          )}

          {step === 3 && selectedDoctor && selectedSlot && (
            <motion.div key="step3" variants={stepVariants} initial="initial" animate="animate" exit="exit">
              <AppointmentForm 
                doctor={selectedDoctor}
                date={selectedDate}
                timeSlot={selectedSlot}
                onBack={() => setStep(2)}
                onSubmit={handleFormSubmit}
              />
            </motion.div>
          )}

          {step === 4 && selectedDoctor && selectedSlot && formData && (
            <motion.div key="step4" variants={stepVariants} initial="initial" animate="animate" exit="exit">
              <BookingConfirmation 
                doctor={selectedDoctor}
                date={selectedDate}
                timeSlot={selectedSlot}
                formData={formData}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};

export default AppointmentBooking;
