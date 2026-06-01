import { useState, useEffect } from 'react';
import { Users, FileText, ClipboardList, Search, Clock, CheckCircle, AlertTriangle, Activity, User, ShieldAlert, Image as ImageIcon, Send, ArrowRight, Download, BrainCircuit, RefreshCw } from 'lucide-react';
import type { View } from '../App';

interface DoctorPortalProps {
  onViewChange: (view: View) => void;
  onBackToLanding: () => void;
  selectedDoctorId: string;
  onDoctorSelect: (id: string) => void;
}

interface Patient {
  id: string;
  name: string;
  age: number;
  gender: 'M' | 'F';
  lastVisit: string;
  status: 'stable' | 'attention' | 'critical';
  conditions: string[];
  medications: string[];
}

interface DoctorProfile {
  id: string;
  name: string;
  department: string;
  email: string;
}

export function DoctorPortal({ onViewChange, onBackToLanding, selectedDoctorId, onDoctorSelect }: DoctorPortalProps) {
  // Available doctor profiles in the system
  const doctorProfiles: DoctorProfile[] = [
    { id: 'doc_1', name: 'Dr. Sarah Jenkins', department: 'Cardiology', email: 'adhilabdul49@gmail.com' },
    { id: 'doc_2', name: 'Dr. Robert Chen', department: 'Neurology', email: 'adhilabdul49@gmail.com' },
    { id: 'doc_3', name: 'Dr. Emily Taylor', department: 'Dermatology', email: 'adhilabdul49@gmail.com' },
    { id: 'doc_4', name: 'Dr. Michael Adams', department: 'Pediatrics', email: 'adhilabdul49@gmail.com' },
    { id: 'doc_5', name: 'Dr. James Wilson', department: 'Orthopedics', email: 'adhilabdul49@gmail.com' }
  ];

  const [activeDoctor, setActiveDoctor] = useState<DoctorProfile>(doctorProfiles[0]);
  const [activeTab, setActiveTab] = useState<'appointments' | 'patients' | 'scribe' | 'prescription'>('appointments');
  const [selectedPatient, setSelectedPatient] = useState<Patient | null>(null);
  
  // Backend lists
  const [appointments, setAppointments] = useState<any[]>([]);
  const [doctorSlots, setDoctorSlots] = useState<any[]>([]);
  const [selectedQueueSlot, setSelectedQueueSlot] = useState<string | null>(null);
  const [isLoadingAppointments, setIsLoadingAppointments] = useState(false);

  // Note Summarizer State
  const [rawNotes, setRawNotes] = useState('');
  const [isSummarizing, setIsSummarizing] = useState(false);
  const [summarizedResult, setSummarizedResult] = useState<any | null>(null);

  // Diagnostic Support State
  const [isDiagnosing, setIsDiagnosing] = useState(false);
  const [diagnosticResult, setDiagnosticResult] = useState<any | null>(null);

  // Prescription Writer State
  const [proposedMedName, setProposedMedName] = useState('');
  const [proposedMedDosage, setProposedMedDosage] = useState('');
  const [proposedMedFreq, setProposedMedFreq] = useState('');
  const [isCheckingInteractions, setIsCheckingInteractions] = useState(false);
  const [interactionResult, setInteractionResult] = useState<any | null>(null);
  const [prescriptionSuccess, setPrescriptionSuccess] = useState(false);

  // Scan analysis state (in-portal scan upload)
  const [selectedScan, setSelectedScan] = useState<File | null>(null);
  const [isAnalyzingScan, setIsAnalyzingScan] = useState(false);
  const [scanResult, setScanResult] = useState<any | null>(null);

  // Default mock patient records
  const patientsList: Patient[] = [
    {
      id: 'p_1',
      name: 'John Smith',
      age: 52,
      gender: 'M',
      lastVisit: '2026-05-15',
      status: 'stable',
      conditions: ['Hypertension', 'Type 2 Diabetes'],
      medications: ['Lisinopril 10mg QD', 'Metformin 500mg BID']
    },
    {
      id: 'p_2',
      name: 'Sarah Johnson',
      age: 38,
      gender: 'F',
      lastVisit: '2026-05-18',
      status: 'attention',
      conditions: ['Asthma', 'Anxiety'],
      medications: ['Albuterol HFA inhaler', 'Sertraline 50mg QD']
    },
    {
      id: 'p_3',
      name: 'Michael Brown',
      age: 65,
      gender: 'M',
      lastVisit: '2026-05-12',
      status: 'critical',
      conditions: ['Cardiovascular Disease', 'High Cholesterol'],
      medications: ['Atorvastatin 20mg QHS', 'Aspirin 81mg QD']
    }
  ];

  // Sync selected doctor from props when loaded
  useEffect(() => {
    const match = doctorProfiles.find(d => d.id === selectedDoctorId);
    if (match) {
      setActiveDoctor(match);
      setSelectedQueueSlot(null);
    }
  }, [selectedDoctorId]);

  // Fetch appointments for active doctor
  useEffect(() => {
    fetchAppointments();
  }, [activeDoctor]);

  const fetchAppointments = async () => {
    setIsLoadingAppointments(true);
    try {
      const response = await fetch(`http://localhost:8000/api/doctor/appointments?doctor_id=${activeDoctor.id}`);
      if (!response.ok) throw new Error('Failed to load appointments');
      const data = await response.json();
      setAppointments(data);

      const docsRes = await fetch('http://localhost:8000/api/doctors');
      if (docsRes.ok) {
        const doctorsList = await docsRes.json();
        const currentDoc = doctorsList.find((d: any) => d.id === activeDoctor.id);
        if (currentDoc) {
          setDoctorSlots(currentDoc.slots || []);
        }
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoadingAppointments(false);
    }
  };

  const handleMarkCompleted = async (timeSlot: string) => {
    try {
      const response = await fetch('http://localhost:8000/api/doctor/appointments/complete', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ doctor_id: activeDoctor.id, time_slot: timeSlot })
      });
      if (response.ok) {
        // Refresh appointment list
        fetchAppointments();
      }
    } catch (err) {
      console.error('Error completing appointment:', err);
    }
  };

  const handleSlotClick = (slot: { time: string; booked: boolean }) => {
    setSelectedQueueSlot(slot.time === selectedQueueSlot ? null : slot.time);
    
    if (slot.booked) {
      setTimeout(() => {
        const cardEl = document.getElementById(`booking-card-${slot.time.replace(/\s+/g, '-')}`);
        if (cardEl) {
          cardEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
      }, 100);
    }
  };

  // Note Summarizer Trigger
  const handleSummarizeNotes = async () => {
    if (!rawNotes.trim()) return;
    setIsSummarizing(true);
    setSummarizedResult(null);

    try {
      const response = await fetch('http://localhost:8000/api/doctor/summarize-notes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ notes: rawNotes })
      });
      const data = await response.json();
      const parsed = JSON.parse(data.analysis);
      setSummarizedResult(parsed);
    } catch (err) {
      console.error(err);
      setSummarizedResult({
        summary: "Error communicating with AI scribe server. Ensure backend is running.",
        vitals: { bloodPressure: "N/A", heartRate: "N/A", glucose: "N/A" },
        medications: [],
        recommendations: []
      });
    } finally {
      setIsSummarizing(false);
    }
  };

  // Clinical Copilot Differential Diagnosis
  const handleConsultCopilot = async (patient: Patient) => {
    setIsDiagnosing(true);
    setDiagnosticResult(null);

    try {
      const query = `Conditions: ${patient.conditions.join(', ')}. Active Medications: ${patient.medications.join(', ')}. Age: ${patient.age}, Gender: ${patient.gender}.`;
      const response = await fetch('http://localhost:8000/api/doctor/differential', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ conditions_and_symptoms: query })
      });
      const data = await response.json();
      const parsed = JSON.parse(data.analysis);
      setDiagnosticResult(parsed);
    } catch (err) {
      console.error(err);
    } finally {
      setIsDiagnosing(false);
    }
  };

  // Prescription Interaction Checker
  const handleCheckInteractions = async () => {
    if (!selectedPatient || !proposedMedName) return;
    setIsCheckingInteractions(true);
    setInteractionResult(null);
    setPrescriptionSuccess(false);

    try {
      const response = await fetch('http://localhost:8000/api/doctor/check-interactions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          patient_conditions: selectedPatient.conditions,
          patient_medications: selectedPatient.medications,
          new_med_name: proposedMedName,
          new_med_dosage: proposedMedDosage
        })
      });
      const data = await response.json();
      const parsed = JSON.parse(data.analysis);
      setInteractionResult(parsed);
    } catch (err) {
      console.error(err);
    } finally {
      setIsCheckingInteractions(false);
    }
  };

  const handleConfirmPrescription = () => {
    if (!selectedPatient || !proposedMedName) return;
    
    // Add proposed prescription to local patient state
    const fullRx = `${proposedMedName} ${proposedMedDosage} ${proposedMedFreq}`;
    selectedPatient.medications.push(fullRx);
    
    setPrescriptionSuccess(true);
    setProposedMedName('');
    setProposedMedDosage('');
    setProposedMedFreq('');
    setInteractionResult(null);
  };

  // Scan file handler
  const handleScanSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      setSelectedScan(file);
      setScanResult(null);
    }
  };

  const handleAnalyzeScan = async () => {
    if (!selectedScan) return;
    setIsAnalyzingScan(true);

    try {
      const formData = new FormData();
      formData.append('file', selectedScan);
      
      const response = await fetch('http://localhost:8000/api/medical-image-analyzer', {
        method: 'POST',
        body: formData
      });
      const data = await response.json();
      const parsed = JSON.parse(data.analysis);
      setScanResult(parsed);
    } catch (err) {
      console.error(err);
    } finally {
      setIsAnalyzingScan(false);
    }
  };

  const getSeverityBadge = (severity: 'none' | 'minor' | 'moderate' | 'severe') => {
    switch (severity) {
      case 'none':
        return 'bg-green-100 text-green-800 border-green-200';
      case 'minor':
        return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'moderate':
        return 'bg-orange-100 text-orange-800 border-orange-200';
      case 'severe':
        return 'bg-red-100 text-red-800 border-red-200';
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans">
      {/* Header navbar */}
      <nav className="bg-slate-900 text-white border-b border-slate-800 sticky top-0 z-50 shadow-md">
        <div className="container mx-auto px-6">
          <div className="flex items-center justify-between h-18">
            <button onClick={onBackToLanding} className="flex items-center space-x-3 group">
              <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center shadow-md group-hover:bg-indigo-700 transition-colors">
                <Activity className="w-5 h-5 text-white" />
              </div>
              <div className="text-left">
                <span className="font-bold text-xl">MedNexa</span>
                <p className="text-[10px] text-indigo-300 font-semibold uppercase tracking-wider">Clinical Suite</p>
              </div>
            </button>

            {/* Doctor Profile Selection Switcher */}
            <div className="flex items-center space-x-4">
              <div className="flex flex-col text-right">
                <span className="text-sm font-semibold">{activeDoctor.name}</span>
                <span className="text-xs text-indigo-300 font-medium">{activeDoctor.department}</span>
              </div>
              <select
                value={activeDoctor.id}
                onChange={(e) => {
                  const match = doctorProfiles.find(d => d.id === e.target.value);
                  if (match) {
                    setActiveDoctor(match);
                    onDoctorSelect(match.id); // Sync globally
                    setSelectedPatient(null);
                    setDiagnosticResult(null);
                    setInteractionResult(null);
                  }
                }}
                className="bg-slate-800 border border-slate-700 text-white rounded-lg px-3 py-1.5 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500 cursor-pointer"
              >
                {doctorProfiles.map(d => (
                  <option key={d.id} value={d.id}>{d.name}</option>
                ))}
              </select>
            </div>
          </div>
        </div>
      </nav>

      {/* Main Workspace */}
      <div className="flex-1 container mx-auto px-6 py-8 max-w-7xl grid grid-cols-1 lg:grid-cols-4 gap-8">
        
        {/* Navigation Tabs (Sidebar) */}
        <div className="lg:col-span-1 space-y-4">
          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-2">
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-4 px-2">Workspace Navigation</h3>
            <button
              onClick={() => setActiveTab('appointments')}
              className={`w-full flex items-center justify-between px-4 py-3 rounded-xl transition-all ${
                activeTab === 'appointments'
                  ? 'bg-indigo-50 text-indigo-700 font-bold border border-indigo-100 shadow-sm'
                  : 'text-slate-600 hover:bg-slate-100 border border-transparent font-semibold'
              }`}
            >
              <div className="flex items-center space-x-3">
                <Clock className="w-5 h-5" />
                <span>Appointments</span>
              </div>
              {appointments.filter(a => a.status === 'active').length > 0 && (
                <span className="bg-indigo-600 text-white text-[10px] font-bold px-2 py-0.5 rounded-full">
                  {appointments.filter(a => a.status === 'active').length}
                </span>
              )}
            </button>

            <button
              onClick={() => setActiveTab('patients')}
              className={`w-full flex items-center space-x-3 px-4 py-3 rounded-xl transition-all ${
                activeTab === 'patients'
                  ? 'bg-indigo-50 text-indigo-700 font-bold border border-indigo-100 shadow-sm'
                  : 'text-slate-600 hover:bg-slate-100 border border-transparent font-semibold'
              }`}
            >
              <Users className="w-5 h-5" />
              <span>Patient Records</span>
            </button>

            <button
              onClick={() => setActiveTab('scribe')}
              className={`w-full flex items-center space-x-3 px-4 py-3 rounded-xl transition-all ${
                activeTab === 'scribe'
                  ? 'bg-indigo-50 text-indigo-700 font-bold border border-indigo-100 shadow-sm'
                  : 'text-slate-600 hover:bg-slate-100 border border-transparent font-semibold'
              }`}
            >
              <BrainCircuit className="w-5 h-5" />
              <span>AI Notes Scribe</span>
            </button>

            <button
              onClick={() => setActiveTab('prescription')}
              className={`w-full flex items-center space-x-3 px-4 py-3 rounded-xl transition-all ${
                activeTab === 'prescription'
                  ? 'bg-indigo-50 text-indigo-700 font-bold border border-indigo-100 shadow-sm'
                  : 'text-slate-600 hover:bg-slate-100 border border-transparent font-semibold'
              }`}
            >
              <ShieldAlert className="w-5 h-5" />
              <span>Smart Prescriptions</span>
            </button>
          </div>

          {/* Quick Doctor Vitals Card */}
          <div className="bg-gradient-to-br from-slate-900 to-indigo-950 text-white rounded-2xl p-5 shadow-lg space-y-4">
            <h4 className="font-bold text-sm border-b border-slate-800 pb-2">Shift Overview</h4>
            <div className="grid grid-cols-2 gap-4 text-center">
              <div className="bg-slate-800/40 rounded-xl p-3">
                <span className="text-[10px] text-indigo-300 uppercase block font-semibold">Active Bookings</span>
                <span className="text-2xl font-bold">{appointments.filter(a => a.status === 'active').length}</span>
              </div>
              <div className="bg-slate-800/40 rounded-xl p-3">
                <span className="text-[10px] text-indigo-300 uppercase block font-semibold">Completed</span>
                <span className="text-2xl font-bold">{appointments.filter(a => a.status === 'completed').length}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Content Area */}
        <div className="lg:col-span-3 space-y-6">

          {/* TAB 1: Appointments Panel */}
          {activeTab === 'appointments' && (
            <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-6">
              <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 border-b border-slate-100 pb-5">
                <div>
                  <h2 className="text-2xl font-bold text-slate-900 flex items-center space-x-2">
                    <Clock className="text-indigo-600 w-6 h-6" />
                    <span>Your Live Appointments Queue</span>
                  </h2>
                  <p className="text-sm text-slate-500 mt-1">Displays active time slots secured by patients live in MedNexa</p>
                </div>
              </div>

              {/* Theater-Style Visual Schedule Grid */}
              <div className="bg-slate-50 rounded-xl p-5 border border-slate-200/60 space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="font-bold text-slate-800 text-sm">Interactive Visual Schedule</h3>
                    <p className="text-xs text-slate-500">Theater-ticket style grid. Click slots to filter or view details.</p>
                  </div>
                  {selectedQueueSlot && (
                    <button
                      onClick={() => setSelectedQueueSlot(null)}
                      className="text-xs text-indigo-600 hover:text-indigo-800 font-bold transition-colors"
                    >
                      Clear Selection
                    </button>
                  )}
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {doctorSlots.map(slot => {
                    const isSelected = selectedQueueSlot === slot.time;
                    return (
                      <button
                        key={slot.time}
                        onClick={() => handleSlotClick(slot)}
                        className={`p-4 border-2 rounded-xl text-center font-bold text-sm transition-all flex flex-col items-center justify-center space-y-1 ${
                          isSelected
                            ? 'bg-indigo-600 border-indigo-700 text-white shadow-md transform scale-105 cursor-pointer'
                            : slot.booked
                            ? 'bg-slate-100 hover:bg-slate-200 border-slate-300 text-slate-700 cursor-pointer font-bold'
                            : 'bg-emerald-50 hover:bg-emerald-100 border-emerald-200 hover:border-emerald-400 text-emerald-700 cursor-pointer'
                        }`}
                      >
                        <span>{slot.time}</span>
                        <span className={`text-[10px] font-normal uppercase ${isSelected ? 'text-indigo-200' : slot.booked ? 'text-slate-500' : 'text-emerald-600'}`}>
                          {slot.booked ? 'Booked' : isSelected ? 'Selected' : 'Available'}
                        </span>
                      </button>
                    );
                  })}
                </div>

                {/* Legend */}
                <div className="flex items-center space-x-6 text-xs border-t border-slate-200/60 pt-3 font-semibold text-slate-600">
                  <div className="flex items-center space-x-2">
                    <div className="w-4 h-4 bg-slate-100 border border-slate-300 rounded"></div>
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

              {/* Status Message for Empty / Available Slots */}
              {selectedQueueSlot && !doctorSlots.find(s => s.time === selectedQueueSlot)?.booked && (
                <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-xl p-4 flex items-center space-x-3 shadow-sm animate-fade-in">
                  <CheckCircle className="w-5 h-5 text-emerald-600 flex-shrink-0" />
                  <div>
                    <p className="font-semibold text-sm">Slot is Available</p>
                    <p className="text-xs">No patient has booked the {selectedQueueSlot} slot yet. It remains open on the Patient Portal.</p>
                  </div>
                </div>
              )}

              {isLoadingAppointments ? (
                <div className="text-center py-12">
                  <RefreshCw className="animate-spin w-8 h-8 text-indigo-600 mx-auto" />
                  <p className="text-sm text-slate-500 mt-2">Loading live queue...</p>
                </div>
              ) : appointments.length > 0 ? (
                <div className="space-y-4">
                  {appointments.map(booking => {
                    const isHighlighted = selectedQueueSlot === booking.time_slot;
                    return (
                      <div
                        key={booking.id}
                        id={`booking-card-${booking.time_slot.replace(/\s+/g, '-')}`}
                        className={`border rounded-xl p-5 flex flex-col md:flex-row md:items-center md:justify-between transition-all duration-300 ${
                          isHighlighted
                            ? 'border-indigo-500 bg-indigo-50/30 shadow-md ring-2 ring-indigo-500/20'
                            : booking.status === 'completed'
                            ? 'bg-slate-50/70 border-slate-200'
                            : 'bg-white border-slate-200 hover:border-slate-350 shadow-sm'
                        }`}
                      >
                        <div className="space-y-2">
                          <div className="flex items-center space-x-3">
                            <span className={`px-2.5 py-1 rounded-full text-xs font-bold ${
                              booking.status === 'completed'
                                ? 'bg-slate-200 text-slate-500'
                                : isHighlighted
                                ? 'bg-indigo-600 text-white'
                                : 'bg-indigo-50 text-indigo-700'
                            }`}>
                              {booking.time_slot}
                            </span>
                            <h4 className="font-bold text-slate-900 text-lg">{booking.patient_name}</h4>
                            <span className="text-xs text-slate-400">{booking.patient_email}</span>
                          </div>
                          {booking.notes && (
                            <div className="bg-slate-50 border border-slate-100 rounded-lg p-3 text-xs text-slate-700 italic">
                              " {booking.notes} "
                            </div>
                          )}
                        </div>

                        <div className="mt-4 md:mt-0 flex items-center space-x-2">
                          {booking.status === 'completed' ? (
                            <span className="text-xs text-slate-400 flex items-center space-x-1.5 font-semibold">
                              <CheckCircle className="w-4 h-4 text-green-500" />
                              <span>Visit Finished</span>
                            </span>
                          ) : (
                            <button
                              onClick={() => handleMarkCompleted(booking.time_slot)}
                              className="bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs px-4 py-2.5 rounded-lg shadow transition-colors flex items-center space-x-1.5"
                            >
                              <CheckCircle className="w-4 h-4" />
                              <span>Mark Completed</span>
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="text-center py-16 bg-slate-50 border border-dashed border-slate-200 rounded-xl">
                  <Clock className="w-12 h-12 text-slate-300 mx-auto mb-3" />
                  <p className="text-slate-500 font-semibold">No bookings registered for this doctor profile today.</p>
                </div>
              )}
            </div>
          )}

          {/* TAB 2: Patient Records & Diagnostic Copilot */}
          {activeTab === 'patients' && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {/* Patient Selector List */}
              <div className="md:col-span-1 bg-white border border-slate-200 rounded-2xl p-5 shadow-sm space-y-4 max-h-[700px] overflow-y-auto">
                <h3 className="font-bold text-slate-900 border-b border-slate-100 pb-2 flex items-center space-x-2">
                  <Users className="w-5 h-5 text-indigo-600" />
                  <span>Clinical Records</span>
                </h3>
                
                <div className="space-y-3">
                  {patientsList.map(patient => (
                    <button
                      key={patient.id}
                      onClick={() => {
                        setSelectedPatient(patient);
                        setDiagnosticResult(null);
                        setScanResult(null);
                        setSelectedScan(null);
                      }}
                      className={`w-full text-left p-4 rounded-xl border transition-all ${
                        selectedPatient?.id === patient.id
                          ? 'bg-indigo-50 border-indigo-500 shadow-sm'
                          : 'border-slate-200 hover:border-slate-300 hover:bg-slate-50/50'
                      }`}
                    >
                      <div className="flex justify-between items-center mb-1">
                        <span className="font-bold text-slate-950">{patient.name}</span>
                        <span className={`px-2 py-0.5 text-[10px] font-bold rounded-full uppercase ${
                          patient.status === 'stable' ? 'bg-green-50 text-green-700 border border-green-200' :
                          patient.status === 'attention' ? 'bg-orange-50 text-orange-700 border border-orange-200' :
                          'bg-red-50 text-red-700 border border-red-200'
                        }`}>
                          {patient.status}
                        </span>
                      </div>
                      <p className="text-xs text-slate-500">{patient.age}y/o • Gender: {patient.gender}</p>
                    </button>
                  ))}
                </div>
              </div>

              {/* Patient File Workspace */}
              <div className="md:col-span-2 space-y-6">
                {selectedPatient ? (
                  <div className="space-y-6">
                    {/* Patient Card Header */}
                    <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-4">
                      <div className="flex justify-between items-start border-b border-slate-100 pb-3">
                        <div className="flex items-center space-x-3">
                          <div className="w-12 h-12 rounded-full bg-slate-100 flex items-center justify-center text-slate-600 font-bold text-lg border border-slate-200">
                            {selectedPatient.name.split(' ').map(n => n[0]).join('')}
                          </div>
                          <div>
                            <h3 className="font-bold text-xl text-slate-950">{selectedPatient.name}</h3>
                            <p className="text-xs text-slate-500">Last Clinical Visit: {selectedPatient.lastVisit}</p>
                          </div>
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-4 text-sm">
                        <div className="space-y-1 bg-slate-50/50 rounded-xl p-3 border border-slate-100">
                          <span className="text-xs text-slate-400 block font-semibold uppercase tracking-wider">Chronic Conditions</span>
                          <div className="flex flex-wrap gap-1.5 pt-1">
                            {selectedPatient.conditions.map((c, i) => (
                              <span key={i} className="text-xs font-semibold bg-slate-200 text-slate-700 px-2 py-0.5 rounded-lg border border-slate-300">
                                {c}
                              </span>
                            ))}
                          </div>
                        </div>

                        <div className="space-y-1 bg-slate-50/50 rounded-xl p-3 border border-slate-100">
                          <span className="text-xs text-slate-400 block font-semibold uppercase tracking-wider">Active Medications</span>
                          <div className="flex flex-wrap gap-1.5 pt-1">
                            {selectedPatient.medications.map((m, i) => (
                              <span key={i} className="text-xs font-semibold bg-indigo-50 text-indigo-700 px-2 py-0.5 rounded-lg border border-indigo-200">
                                {m}
                              </span>
                            ))}
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* AI Differential Diagnostic Support */}
                    <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-4">
                      <div className="flex justify-between items-center">
                        <div>
                          <h4 className="font-bold text-lg text-slate-950">AI Diagnostic Assistant</h4>
                          <p className="text-xs text-slate-500 mt-0.5">Calculates differential diagnoses and suggests ICD-10 coding</p>
                        </div>
                        <button
                          onClick={() => handleConsultCopilot(selectedPatient)}
                          disabled={isDiagnosing}
                          className="bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs px-4 py-2.5 rounded-xl transition-colors disabled:bg-slate-300 flex items-center space-x-1.5"
                        >
                          <BrainCircuit className="w-4 h-4" />
                          <span>{isDiagnosing ? 'Diagnosing...' : 'Consult Clinical AI'}</span>
                        </button>
                      </div>

                      {isDiagnosing && (
                        <div className="text-center py-8">
                          <div className="animate-spin rounded-full h-8 w-8 border-2 border-indigo-600 border-t-transparent mx-auto" />
                          <p className="text-xs text-slate-500 mt-2">Computing differential probabilities...</p>
                        </div>
                      )}

                      {diagnosticResult && (
                        <div className="border border-slate-200 rounded-xl p-5 bg-indigo-50/20 space-y-4">
                          <div className="space-y-3">
                            <span className="text-xs font-bold text-indigo-600 uppercase tracking-wider">Differential Diagnosis</span>
                            
                            <div className="space-y-2">
                              {diagnosticResult.suspectedConditions?.map((item: any, idx: number) => (
                                <div key={idx} className="bg-white border border-indigo-100 rounded-lg p-4 space-y-2">
                                  <div className="flex justify-between items-center">
                                    <div className="flex items-center space-x-2">
                                      <span className="text-xs font-bold bg-indigo-600 text-white px-2 py-0.5 rounded">{item.icd10}</span>
                                      <span className="font-bold text-slate-900">{item.condition}</span>
                                    </div>
                                    <span className="text-xs font-bold text-indigo-600">{item.probability}% Probability</span>
                                  </div>
                                  <p className="text-xs text-slate-600 leading-relaxed">{item.justification}</p>
                                </div>
                              ))}
                            </div>
                          </div>

                          <div className="border-t border-slate-200 pt-3">
                            <span className="text-xs font-bold text-slate-500 block mb-2 uppercase tracking-wider">Recommended Lab Tests</span>
                            <div className="flex flex-wrap gap-1.5">
                              {diagnosticResult.recommendedLabs?.map((lab: string, idx: number) => (
                                <span key={idx} className="text-xs font-semibold bg-emerald-50 text-emerald-800 border border-emerald-200 px-3 py-1 rounded-lg">
                                  {lab}
                                </span>
                              ))}
                            </div>
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Shared Scan Viewer */}
                    <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-4">
                      <div>
                        <h4 className="font-bold text-lg text-slate-900">Radiological Scans</h4>
                        <p className="text-xs text-slate-500 mt-0.5">Upload and analyze standard patient imaging scans (X-Rays, MRI, CT)</p>
                      </div>

                      <div className="flex items-center space-x-4 border-2 border-dashed border-slate-200 rounded-xl p-6 hover:bg-slate-50 transition-colors relative cursor-pointer">
                        <input
                          type="file"
                          accept="image/*"
                          onChange={handleScanSelect}
                          className="absolute inset-0 opacity-0 cursor-pointer w-full h-full"
                        />
                        <ImageIcon className="w-10 h-10 text-slate-400" />
                        <div>
                          <p className="text-sm font-semibold text-slate-700">
                            {selectedScan ? selectedScan.name : 'Select clinical scan image'}
                          </p>
                          <p className="text-xs text-slate-500">PNG, JPG, DICOM (max 20MB)</p>
                        </div>
                      </div>

                      {selectedScan && !scanResult && (
                        <button
                          onClick={handleAnalyzeScan}
                          disabled={isAnalyzingScan}
                          className="w-full bg-slate-900 hover:bg-indigo-600 text-white font-semibold py-3 rounded-xl transition-colors flex items-center justify-center space-x-2"
                        >
                          {isAnalyzingScan ? (
                            <>
                              <div className="animate-spin rounded-full h-5 w-5 border-2 border-white border-t-transparent" />
                              <span>AI Analyzing Scan...</span>
                            </>
                          ) : (
                            <span>Run AI Image Analysis</span>
                          )}
                        </button>
                      )}

                      {scanResult && (
                        <div className="border border-slate-200 rounded-xl p-5 bg-slate-50/50 space-y-4">
                          <div className="flex justify-between items-center border-b border-slate-200 pb-2">
                            <span className="font-bold text-slate-900">Scan Type: {scanResult.imageType}</span>
                            <span className="text-xs font-bold text-indigo-600 bg-indigo-50 border border-indigo-200 px-2 py-0.5 rounded-full">
                              AI Confidence: {scanResult.aiConfidence}%
                            </span>
                          </div>

                          <div className="space-y-2">
                            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider block">Scan Findings</span>
                            {scanResult.findings?.map((f: any, i: number) => (
                              <div key={i} className="border border-slate-200 rounded-lg p-3 bg-white flex justify-between items-start">
                                <div>
                                  <h5 className="text-xs font-bold text-slate-800">{f.area}</h5>
                                  <p className="text-xs text-slate-600 mt-1">{f.description}</p>
                                </div>
                                <span className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-full border ${
                                  f.severity === 'normal' ? 'bg-green-50 text-green-700 border-green-200' :
                                  f.severity === 'attention' ? 'bg-orange-50 text-orange-700 border-orange-200' :
                                  'bg-red-50 text-red-700 border-red-200'
                                }`}>
                                  {f.severity}
                                </span>
                              </div>
                            ))}
                          </div>

                          <div className="bg-amber-50 border border-amber-200 rounded-xl p-3 text-[10px] text-amber-900">
                            <strong>Note:</strong> These findings must be clinically correlated and confirmed by a certified radiologist before patient diagnostic logging.
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                ) : (
                  <div className="bg-white border border-slate-200 rounded-2xl py-24 text-center shadow-sm">
                    <User className="w-12 h-12 text-slate-300 mx-auto mb-3" />
                    <p className="text-slate-500 font-semibold">Select a patient from the record listing to open their file.</p>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* TAB 3: AI Scribe Note Summarizer */}
          {activeTab === 'scribe' && (
            <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-6">
              <div>
                <h2 className="text-2xl font-bold text-slate-900 flex items-center space-x-2">
                  <BrainCircuit className="text-indigo-600 w-6 h-6" />
                  <span>AI Clinical Scribe Summarizer</span>
                </h2>
                <p className="text-sm text-slate-500 mt-1">Paste shorthand consultation transcripts and let Gemini build clean EHR charts</p>
              </div>

              <div className="space-y-4">
                <textarea
                  value={rawNotes}
                  onChange={(e) => setRawNotes(e.target.value)}
                  placeholder="Type or paste unstructured consultation notes here (e.g. Chief complaint, medication adherence logs, vitals checked...)"
                  rows={6}
                  className="w-full px-4 py-3 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm font-sans"
                />

                <button
                  onClick={handleSummarizeNotes}
                  disabled={isSummarizing || !rawNotes.trim()}
                  className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-3.5 rounded-xl transition-colors disabled:bg-slate-300 flex items-center justify-center space-x-2 shadow"
                >
                  {isSummarizing ? (
                    <>
                      <div className="animate-spin rounded-full h-5 w-5 border-2 border-white border-t-transparent" />
                      <span>Generating Clinical Summary...</span>
                    </>
                  ) : (
                    <span>Generate Structured EHR Notes</span>
                  )}
                </button>
              </div>

              {summarizedResult && (
                <div className="bg-indigo-50/20 border border-indigo-100 rounded-2xl p-6 space-y-5">
                  <h4 className="font-bold text-indigo-700 text-lg border-b border-indigo-100 pb-2">AI-Generated Chart</h4>

                  <div className="space-y-1">
                    <span className="text-xs text-slate-500 font-bold uppercase tracking-wider block">Clinical Summary</span>
                    <p className="text-sm text-slate-800 leading-relaxed font-semibold bg-white p-3 border border-slate-200 rounded-xl">
                      {summarizedResult.summary}
                    </p>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="bg-white border border-slate-200 rounded-xl p-3 text-center">
                      <span className="text-xs text-slate-400 block font-semibold uppercase">Blood Pressure</span>
                      <span className="font-bold text-slate-900 text-lg">{summarizedResult.vitals?.bloodPressure || 'N/A'}</span>
                    </div>
                    <div className="bg-white border border-slate-200 rounded-xl p-3 text-center">
                      <span className="text-xs text-slate-400 block font-semibold uppercase">Heart Rate</span>
                      <span className="font-bold text-slate-900 text-lg">{summarizedResult.vitals?.heartRate || 'N/A'}</span>
                    </div>
                    <div className="bg-white border border-slate-200 rounded-xl p-3 text-center">
                      <span className="text-xs text-slate-400 block font-semibold uppercase">Glucose</span>
                      <span className="font-bold text-slate-900 text-lg">{summarizedResult.vitals?.glucose || 'N/A'}</span>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="bg-white border border-slate-200 rounded-xl p-4">
                      <span className="text-xs text-slate-400 font-bold uppercase block mb-2 tracking-wider">Identified Drugs</span>
                      <ul className="text-xs space-y-1.5 font-medium text-slate-700">
                        {summarizedResult.medications?.map((m: string, i: number) => (
                          <li key={i} className="flex items-center space-x-1.5">
                            <span className="w-1.5 h-1.5 bg-indigo-500 rounded-full"></span>
                            <span>{m}</span>
                          </li>
                        ))}
                        {summarizedResult.medications?.length === 0 && <span className="text-slate-400 italic">No drugs detected.</span>}
                      </ul>
                    </div>

                    <div className="bg-white border border-slate-200 rounded-xl p-4">
                      <span className="text-xs text-slate-400 font-bold uppercase block mb-2 tracking-wider">Plan & Recommendations</span>
                      <ul className="text-xs space-y-1.5 font-medium text-slate-700">
                        {summarizedResult.recommendations?.map((r: string, i: number) => (
                          <li key={i} className="flex items-start space-x-1.5">
                            <span className="w-1.5 h-1.5 bg-indigo-500 rounded-full mt-1.5"></span>
                            <span className="leading-relaxed">{r}</span>
                          </li>
                        ))}
                        {summarizedResult.recommendations?.length === 0 && <span className="text-slate-400 italic">No plan details found.</span>}
                      </ul>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* TAB 4: Smart Prescription Writer & Drug Interaction Checker */}
          {activeTab === 'prescription' && (
            <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-6">
              <div>
                <h2 className="text-2xl font-bold text-slate-900 flex items-center space-x-2">
                  <ShieldAlert className="text-indigo-600 w-6 h-6" />
                  <span>Smart Prescription & Interaction Checker</span>
                </h2>
                <p className="text-sm text-slate-500 mt-1">Write proposed patient prescriptions and automatically screen for compatibility warnings</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {/* Form column */}
                <div className="md:col-span-1 space-y-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-500 mb-1.5 uppercase">Select Patient</label>
                    <select
                      value={selectedPatient?.id || ''}
                      onChange={(e) => {
                        const match = patientsList.find(p => p.id === e.target.value);
                        setSelectedPatient(match || null);
                        setInteractionResult(null);
                        setPrescriptionSuccess(false);
                      }}
                      className="w-full px-4 py-3 border border-slate-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 cursor-pointer"
                    >
                      <option value="">-- Choose Patient --</option>
                      {patientsList.map(p => (
                        <option key={p.id} value={p.id}>{p.name}</option>
                      ))}
                    </select>
                  </div>

                  {selectedPatient && (
                    <div className="space-y-4 border-t border-slate-100 pt-3">
                      <div>
                        <label className="block text-xs font-semibold text-slate-500 mb-1.5 uppercase">Medication Name</label>
                        <input
                          type="text"
                          value={proposedMedName}
                          onChange={(e) => setProposedMedName(e.target.value)}
                          placeholder="e.g. Ibuprofen or Metformin"
                          className="w-full px-4 py-3 border border-slate-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-slate-500 mb-1.5 uppercase">Dosage Strength</label>
                        <input
                          type="text"
                          value={proposedMedDosage}
                          onChange={(e) => setProposedMedDosage(e.target.value)}
                          placeholder="e.g. 400mg or 500mg"
                          className="w-full px-4 py-3 border border-slate-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-slate-500 mb-1.5 uppercase">Frequency</label>
                        <input
                          type="text"
                          value={proposedMedFreq}
                          onChange={(e) => setProposedMedFreq(e.target.value)}
                          placeholder="e.g. Once daily or BID"
                          className="w-full px-4 py-3 border border-slate-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                        />
                      </div>

                      <button
                        onClick={handleCheckInteractions}
                        disabled={isCheckingInteractions || !proposedMedName}
                        className="w-full bg-slate-950 hover:bg-slate-800 text-white font-semibold py-3.5 rounded-xl transition-colors disabled:bg-slate-300 flex items-center justify-center space-x-1.5 shadow"
                      >
                        {isCheckingInteractions ? (
                          <>
                            <div className="animate-spin rounded-full h-5 w-5 border-2 border-white border-t-transparent" />
                            <span>Checking safety...</span>
                          </>
                        ) : (
                          <span>Verify Safety</span>
                        )}
                      </button>
                    </div>
                  )}
                </div>

                {/* Warning details and profile info column */}
                <div className="md:col-span-2 space-y-4">
                  {selectedPatient ? (
                    <div className="bg-slate-50 border border-slate-200 rounded-xl p-5 space-y-4 text-sm">
                      <h4 className="font-bold text-slate-900 border-b border-slate-200 pb-2">
                        Active Patient Profile: {selectedPatient.name}
                      </h4>
                      <div className="space-y-1.5">
                        <span className="text-xs text-slate-400 font-bold uppercase tracking-wider block">Known Contraindications</span>
                        <div className="flex flex-wrap gap-1">
                          {selectedPatient.conditions.map((c, i) => (
                            <span key={i} className="text-xs font-semibold bg-slate-200 text-slate-700 px-2 py-0.5 rounded-lg border border-slate-300">{c}</span>
                          ))}
                        </div>
                      </div>
                      <div className="space-y-1.5">
                        <span className="text-xs text-slate-400 font-bold uppercase tracking-wider block">Current Medications</span>
                        <div className="flex flex-wrap gap-1">
                          {selectedPatient.medications.map((m, i) => (
                            <span key={i} className="text-xs font-semibold bg-indigo-50 text-indigo-700 px-2 py-0.5 rounded-lg border border-indigo-200">{m}</span>
                          ))}
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="text-center py-16 bg-slate-50 border border-dashed border-slate-200 rounded-xl">
                      <ShieldAlert className="w-12 h-12 text-slate-300 mx-auto mb-3" />
                      <p className="text-slate-500 font-semibold">Choose a patient to open the prescription writer.</p>
                    </div>
                  )}

                  {interactionResult && (
                    <div className="border border-slate-200 rounded-xl p-5 bg-white space-y-4 shadow-sm">
                      <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                        <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">AI Interaction Report</span>
                        <span className={`px-2.5 py-1 rounded-full text-xs font-bold border ${getSeverityBadge(interactionResult.severity)}`}>
                          {interactionResult.severity.toUpperCase()} RISK
                        </span>
                      </div>

                      <div className="flex items-start space-x-3 text-slate-700 text-xs">
                        <AlertTriangle className={`w-5 h-5 flex-shrink-0 ${
                          interactionResult.severity === 'severe' ? 'text-red-500' :
                          interactionResult.severity === 'moderate' ? 'text-orange-500' : 'text-yellow-500'
                        }`} />
                        <p className="leading-relaxed font-semibold">{interactionResult.description}</p>
                      </div>

                      {interactionResult.alternatives?.length > 0 && (
                        <div className="bg-slate-50 rounded-xl p-3 border border-slate-100 space-y-2">
                          <span className="text-[10px] text-slate-500 font-bold block uppercase tracking-wider">Suggested Alternatives</span>
                          <div className="flex flex-wrap gap-1.5">
                            {interactionResult.alternatives.map((alt: string, idx: number) => (
                              <span key={idx} className="text-xs bg-white text-slate-700 border border-slate-300 px-2.5 py-0.5 rounded-lg font-medium">
                                {alt}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}

                      <div className="flex space-x-3 pt-2">
                        {interactionResult.severity === 'severe' ? (
                          <button
                            disabled
                            className="flex-1 bg-red-100 text-red-500 font-semibold py-3 rounded-xl text-xs cursor-not-allowed border border-red-200"
                          >
                            Prescription Blocked due to Severity
                          </button>
                        ) : (
                          <button
                            onClick={handleConfirmPrescription}
                            className="flex-1 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-3 rounded-xl text-xs transition-colors"
                          >
                            Override & Confirm Prescription
                          </button>
                        )}
                      </div>
                    </div>
                  )}

                  {prescriptionSuccess && (
                    <div className="bg-green-50 border border-green-200 rounded-xl p-4 flex items-center space-x-3 text-green-800">
                      <CheckCircle className="w-6 h-6 text-green-600 flex-shrink-0" />
                      <div>
                        <p className="font-bold text-sm">Prescription Saved Successfully</p>
                        <p className="text-xs">Medication has been appended to the patient's record profile.</p>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

        </div>
      </div>
    </div>
  );
}
