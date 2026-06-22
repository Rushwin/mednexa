import { useState, useEffect } from 'react';
import { Calendar, User, Mail, FileText, CheckCircle2, ChevronLeft, Building2, Stethoscope, AlertTriangle } from 'lucide-react';
import { Navigation } from './Navigation';
import type { View, UserRole } from '../App';
import { API_BASE_URL } from '@/config';

interface AppointmentBookingProps {
  onViewChange: (view: View) => void;
  onBackToLanding: () => void;
  userRole: UserRole;
  selectedDoctorId: string;
  onDoctorSelect: (id: string) => void;
}

interface Slot {
  time: string;
  booked: boolean;
}

interface Doctor {
  id: string;
  name: string;
  department: string;
  specialty: string;
  email: string;
  avatar: string;
  slots: Slot[];
}

export function AppointmentBooking({ onViewChange, onBackToLanding, userRole, selectedDoctorId, onDoctorSelect }: AppointmentBookingProps) {
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [selectedDepartment, setSelectedDepartment] = useState<string>('All');
  const [selectedDoctor, setSelectedDoctor] = useState<Doctor | null>(null);
  const [selectedSlot, setSelectedSlot] = useState<string | null>(null);
  
  // Booking Form State
  const [patientName, setPatientName] = useState('');
  const [patientEmail, setPatientEmail] = useState('');
  const [notes, setNotes] = useState('');
  const [isBooking, setIsBooking] = useState(false);
  const [bookingSuccess, setBookingSuccess] = useState<any | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Departments List
  const departments = ['All', 'Cardiology', 'Neurology', 'Dermatology', 'Pediatrics', 'Orthopedics'];

  // Load doctors from backend on mount
  useEffect(() => {
    fetchDoctors();
  }, []);

  const fetchDoctors = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/doctors`);
      if (!response.ok) throw new Error('Failed to load doctors');
      const data = await response.json();
      setDoctors(data);
    } catch (err) {
      console.error(err);
      setError('Unable to connect to the backend server. Please verify it is running on port 8000.');
    }
  };

  const handleDoctorSelect = (doctor: Doctor) => {
    setSelectedDoctor(doctor);
    onDoctorSelect(doctor.id); // Sync doctor globally
    setSelectedSlot(null);
    setBookingSuccess(null);
    setError(null);
  };

  const handleSlotSelect = (time: string, booked: boolean) => {
    if (booked) return;
    setSelectedSlot(time === selectedSlot ? null : time);
  };

  const handleBookAppointment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedDoctor || !selectedSlot || !patientName || !patientEmail) return;

    setIsBooking(true);
    setError(null);

    try {
      const response = await fetch(`${API_BASE_URL}/api/book-appointment`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          doctor_id: selectedDoctor.id,
          time_slot: selectedSlot,
          patient_name: patientName,
          patient_email: patientEmail,
          notes: notes
        })
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.detail || 'Failed to complete booking');
      }

      setBookingSuccess(result);
      
      // Update local slots to mark as booked immediately
      setDoctors(prevDocs => 
        prevDocs.map(doc => {
          if (doc.id === selectedDoctor.id) {
            return {
              ...doc,
              slots: doc.slots.map(slot => 
                slot.time === selectedSlot ? { ...slot, booked: true } : slot
              )
            };
          }
          return doc;
        })
      );
      
      // Refresh current doctor state with the updated slots
      setSelectedDoctor(prevDoc => {
        if (!prevDoc) return null;
        return {
          ...prevDoc,
          slots: prevDoc.slots.map(slot => 
            slot.time === selectedSlot ? { ...slot, booked: true } : slot
          )
        };
      });

    } catch (err: any) {
      setError(err.message || 'System error. Please try again.');
    } finally {
      setIsBooking(false);
    }
  };

  const filteredDoctors = selectedDepartment === 'All'
    ? doctors
    : doctors.filter(doc => doc.department === selectedDepartment);

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <Navigation
        currentView="appointment-booking"
        onViewChange={onViewChange}
        onBackToLanding={onBackToLanding}
        userRole={userRole}
      />

      <div className="flex-1 container mx-auto px-6 py-8 max-w-7xl">
        {/* Header */}
        <div className="bg-gradient-to-r from-indigo-700 to-purple-600 rounded-2xl p-8 mb-8 text-white shadow-lg">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold mb-2" style={{ fontFamily: 'Inter, sans-serif' }}>Doctor Appointments</h1>
              <p className="text-indigo-100 font-medium">Select a specialist and secure your time slot instantly</p>
            </div>
            <Calendar className="w-12 h-12 text-indigo-200" />
          </div>
        </div>

        {error && (
          <div className="mb-6 bg-red-50 border border-red-200 text-red-800 rounded-xl p-4 flex items-center space-x-3 shadow-sm">
            <AlertTriangle className="w-6 h-6 text-red-600 flex-shrink-0" />
            <div>
              <p className="font-semibold">Backend Connection Issue</p>
              <p className="text-sm">{error}</p>
            </div>
          </div>
        )}

        {/* Doctor Selection Phase */}
        {!selectedDoctor && (
          <div className="space-y-6">
            {/* Filter bar */}
            <div className="flex flex-wrap gap-2 pb-3 border-b border-slate-200">
              {departments.map(dept => (
                <button
                  key={dept}
                  onClick={() => setSelectedDepartment(dept)}
                  className={`px-5 py-2.5 rounded-xl font-semibold text-sm transition-all ${
                    selectedDepartment === dept
                      ? 'bg-indigo-600 text-white shadow-md'
                      : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
                  }`}
                >
                  {dept}
                </button>
              ))}
            </div>

            {/* Doctors Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredDoctors.map(doctor => (
                <div key={doctor.id} className="bg-white border border-slate-200 rounded-2xl p-6 hover:shadow-xl transition-all duration-300 flex flex-col justify-between group">
                  <div className="flex items-start space-x-4 mb-6">
                    <img
                      src={doctor.avatar}
                      alt={doctor.name}
                      className="w-16 h-16 rounded-full object-cover border-2 border-indigo-100 group-hover:scale-105 transition-transform"
                    />
                    <div>
                      <h3 className="font-bold text-lg text-slate-900 group-hover:text-indigo-600 transition-colors">{doctor.name}</h3>
                      <p className="text-xs font-semibold text-indigo-600 bg-indigo-50 px-2.5 py-1 rounded-full inline-block mt-1 mb-2">
                        {doctor.department}
                      </p>
                      <p className="text-sm text-slate-500 flex items-center space-x-1.5">
                        <Stethoscope className="w-4 h-4 text-slate-400" />
                        <span>{doctor.specialty}</span>
                      </p>
                    </div>
                  </div>

                  <button
                    onClick={() => handleDoctorSelect(doctor)}
                    className="w-full bg-slate-950 hover:bg-indigo-600 text-white font-semibold py-3.5 rounded-xl transition-colors flex items-center justify-center space-x-2"
                  >
                    <span>Choose Time Slot</span>
                  </button>
                </div>
              ))}
            </div>
            
            {filteredDoctors.length === 0 && (
              <div className="text-center py-16 bg-white border border-dashed border-slate-200 rounded-2xl">
                <Building2 className="w-12 h-12 text-slate-300 mx-auto mb-3" />
                <p className="text-slate-500 font-medium">No doctors currently active in this department.</p>
              </div>
            )}
          </div>
        )}

        {/* Slot Grid & Booking Confirmation Phase */}
        {selectedDoctor && (
          <div className="space-y-6">
            <button
              onClick={() => { setSelectedDoctor(null); setSelectedSlot(null); setBookingSuccess(null); }}
              className="flex items-center space-x-2 text-slate-600 hover:text-slate-900 font-semibold transition-colors"
            >
              <ChevronLeft className="w-5 h-5" />
              <span>Back to Doctors</span>
            </button>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              {/* Doctor Details + Slot Selector */}
              <div className="lg:col-span-2 space-y-6">
                <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm flex items-start space-x-4">
                  <img
                    src={selectedDoctor.avatar}
                    alt={selectedDoctor.name}
                    className="w-20 h-20 rounded-full object-cover border-2 border-indigo-100"
                  />
                  <div>
                    <h2 className="font-bold text-2xl text-slate-900">{selectedDoctor.name}</h2>
                    <p className="text-sm font-semibold text-indigo-600 bg-indigo-50 px-2.5 py-1 rounded-full inline-block mt-1 mb-2">
                      {selectedDoctor.department}
                    </p>
                    <p className="text-sm text-slate-500">{selectedDoctor.specialty}</p>
                    <p className="text-xs text-slate-400 mt-1">{selectedDoctor.email}</p>
                  </div>
                </div>

                {/* Theater-Style Grid Card */}
                {!bookingSuccess && (
                  <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-6">
                    <div>
                      <h3 className="font-semibold text-lg text-slate-900">Select Available Slot</h3>
                      <p className="text-xs text-slate-500 mt-0.5">Slots are booked like a theater ticketing grid</p>
                    </div>

                    {/* Slot Theater Grid */}
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                      {selectedDoctor.slots.map(slot => {
                        const isSelected = selectedSlot === slot.time;
                        return (
                          <button
                            key={slot.time}
                            onClick={() => handleSlotSelect(slot.time, slot.booked)}
                            className={`p-4 border-2 rounded-xl text-center font-bold text-sm transition-all flex flex-col items-center justify-center space-y-1 ${
                              slot.booked
                                ? 'bg-slate-100 border-slate-200 text-slate-400 cursor-not-allowed'
                                : isSelected
                                ? 'bg-indigo-600 border-indigo-700 text-white shadow-md transform scale-105'
                                : 'bg-emerald-50 hover:bg-emerald-100 border-emerald-200 hover:border-emerald-400 text-emerald-700 cursor-pointer'
                            }`}
                          >
                            <span>{slot.time}</span>
                            <span className="text-[10px] font-normal uppercase">
                              {slot.booked ? 'Booked' : isSelected ? 'Selected' : 'Available'}
                            </span>
                          </button>
                        );
                      })}
                    </div>

                    {/* Legend */}
                    <div className="flex items-center space-x-6 text-xs border-t border-slate-100 pt-4 font-semibold text-slate-600">
                      <div className="flex items-center space-x-2">
                        <div className="w-4 h-4 bg-slate-100 border border-slate-200 rounded"></div>
                        <span>Booked (Gray)</span>
                      </div>
                      <div className="flex items-center space-x-2">
                        <div className="w-4 h-4 bg-emerald-50 border border-emerald-200 rounded"></div>
                        <span>Available (Green)</span>
                      </div>
                      <div className="flex items-center space-x-2">
                        <div className="w-4 h-4 bg-indigo-600 rounded"></div>
                        <span>Selected (Blue)</span>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Booking Confirmation / Ticket */}
              <div className="lg:col-span-1">
                {!bookingSuccess ? (
                  <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-md space-y-6 sticky top-24">
                    <h3 className="font-semibold text-lg text-slate-900 border-b border-slate-100 pb-3">
                      Booking Information
                    </h3>

                    {selectedSlot ? (
                      <form onSubmit={handleBookAppointment} className="space-y-4">
                        <div className="bg-indigo-50 border border-indigo-100 rounded-xl p-4 space-y-2 text-indigo-900">
                          <p className="text-xs uppercase font-bold tracking-wider text-indigo-500">Selected Booking</p>
                          <p className="font-bold text-sm">{selectedDoctor.name}</p>
                          <p className="text-xs">{selectedDoctor.department} • Today at {selectedSlot}</p>
                        </div>

                        <div>
                          <label className="block text-xs font-semibold text-slate-600 mb-1.5 uppercase">
                            Patient Name
                          </label>
                          <div className="relative">
                            <User className="w-4 h-4 text-slate-400 absolute left-3 top-3.5" />
                            <input
                              type="text"
                              required
                              value={patientName}
                              onChange={(e) => setPatientName(e.target.value)}
                              placeholder="John Doe"
                              className="w-full pl-9 pr-4 py-3 border border-slate-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                            />
                          </div>
                        </div>

                        <div>
                          <label className="block text-xs font-semibold text-slate-600 mb-1.5 uppercase">
                            Patient Email
                          </label>
                          <div className="relative">
                            <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-3.5" />
                            <input
                              type="email"
                              required
                              value={patientEmail}
                              onChange={(e) => setPatientEmail(e.target.value)}
                              placeholder="john.doe@email.com"
                              className="w-full pl-9 pr-4 py-3 border border-slate-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                            />
                          </div>
                        </div>

                        <div>
                          <label className="block text-xs font-semibold text-slate-600 mb-1.5 uppercase">
                            Symptoms / Reason for Visit
                          </label>
                          <div className="relative">
                            <FileText className="w-4 h-4 text-slate-400 absolute left-3 top-3.5" />
                            <textarea
                              value={notes}
                              onChange={(e) => setNotes(e.target.value)}
                              placeholder="Brief description of your visit..."
                              rows={3}
                              className="w-full pl-9 pr-4 py-3 border border-slate-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-none"
                            />
                          </div>
                        </div>

                        <button
                          type="submit"
                          disabled={isBooking}
                          className="w-full bg-gradient-to-r from-indigo-600 to-purple-600 text-white font-semibold py-4 rounded-xl shadow-md hover:shadow-lg disabled:opacity-50 transition-all flex items-center justify-center space-x-2"
                        >
                          {isBooking ? (
                            <>
                              <div className="animate-spin rounded-full h-5 w-5 border-2 border-white border-t-transparent" />
                              <span>Securing Slot...</span>
                            </>
                          ) : (
                            <span>Confirm Appointment</span>
                          )}
                        </button>
                      </form>
                    ) : (
                      <div className="text-center py-16 text-slate-400">
                        <Calendar className="w-12 h-12 mx-auto mb-3 text-slate-300" />
                        <p className="text-sm font-semibold">Please select a time slot from the theater grid</p>
                      </div>
                    )}
                  </div>
                ) : (
                  /* Success Ticket Layout */
                  <div className="bg-white border-2 border-dashed border-slate-200 rounded-2xl p-6 shadow-lg space-y-6 sticky top-24 relative overflow-hidden">
                    {/* Visual ticket notch effects */}
                    <div className="absolute top-1/2 -left-3 w-6 h-6 bg-slate-50 border border-slate-200 rounded-full transform -translate-y-1/2" />
                    <div className="absolute top-1/2 -right-3 w-6 h-6 bg-slate-50 border border-slate-200 rounded-full transform -translate-y-1/2" />

                    <div className="text-center space-y-2">
                      <div className="w-12 h-12 bg-emerald-100 rounded-full flex items-center justify-center mx-auto text-emerald-600">
                        <CheckCircle2 className="w-6 h-6" />
                      </div>
                      <h3 className="font-bold text-xl text-slate-900">Booking Confirmed</h3>
                      <p className="text-xs text-emerald-600 font-semibold bg-emerald-50 px-2 py-0.5 rounded-full inline-block">
                        Slot Secured
                      </p>
                    </div>

                    <div className="border-t border-b border-dashed border-slate-200 py-4 text-sm space-y-3">
                      <div className="flex justify-between">
                        <span className="text-slate-500">Doctor</span>
                        <span className="font-semibold text-slate-800">{selectedDoctor.name}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-500">Department</span>
                        <span className="font-semibold text-slate-800">{selectedDoctor.department}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-500">Time Slot</span>
                        <span className="font-bold text-indigo-600">{selectedSlot}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-500">Date</span>
                        <span className="font-semibold text-slate-800">Today</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-500">Patient</span>
                        <span className="font-semibold text-slate-800">{patientName}</span>
                      </div>
                    </div>

                    <div className="bg-indigo-50 border border-indigo-100 rounded-xl p-3 text-xs text-indigo-800 space-y-1">
                      <p className="font-bold">📧 Notification Dispatched</p>
                      <p className="leading-relaxed">
                        A booking alert has been sent to <strong>{selectedDoctor.email}</strong>.
                      </p>
                    </div>

                    <button
                      onClick={() => {
                        setSelectedDoctor(null);
                        setSelectedSlot(null);
                        setBookingSuccess(null);
                        setPatientName('');
                        setPatientEmail('');
                        setNotes('');
                      }}
                      className="w-full bg-slate-950 hover:bg-indigo-600 text-white font-semibold py-3 rounded-xl transition-colors"
                    >
                      Book Another Visit
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
