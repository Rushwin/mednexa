import { useState } from 'react';
import { Pill, Bell, Camera, Clock, CheckCircle, AlertCircle } from 'lucide-react';
import { Navigation } from './Navigation';
import type { View, UserRole } from '../App';
import { API_BASE_URL } from '@/config';

interface MedicationTrackerProps {
  onViewChange: (view: View) => void;
  onBackToLanding: () => void;
  userRole: UserRole;
}

interface Medication {
  id: string;
  name: string;
  dosage: string;
  frequency: string;
  timesPerDay: number;
  refillDate: string;
  pillsRemaining: number;
  taken: boolean[];
}

export function MedicationTracker({ onViewChange, onBackToLanding, userRole }: MedicationTrackerProps) {
  const [medications, setMedications] = useState<Medication[]>([
    {
      id: '1',
      name: 'Lisinopril',
      dosage: '10mg',
      frequency: 'Once daily',
      timesPerDay: 1,
      refillDate: '2026-02-15',
      pillsRemaining: 23,
      taken: [true],
    },
    {
      id: '2',
      name: 'Metformin',
      dosage: '500mg',
      frequency: 'Twice daily',
      timesPerDay: 2,
      refillDate: '2026-01-28',
      pillsRemaining: 12,
      taken: [true, false],
    },
    {
      id: '3',
      name: 'Atorvastatin',
      dosage: '20mg',
      frequency: 'Once daily (evening)',
      timesPerDay: 1,
      refillDate: '2026-02-05',
      pillsRemaining: 18,
      taken: [false],
    },
  ]);

  const [showPillIdentifier, setShowPillIdentifier] = useState(false);
  const [selectedPillImage, setSelectedPillImage] = useState<File | null>(null);
  const [pillImagePreview, setPillImagePreview] = useState<string | null>(null);
  const [isIdentifyingPill, setIsIdentifyingPill] = useState(false);
  interface PillResult {
    name: string;
    dosage: string;
    manufacturer: string;
    confidence: number;
    warnings: string;
  }
  const [pillResult, setPillResult] = useState<PillResult | null>(null);

  const handlePillImageSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      setSelectedPillImage(file);
      setPillResult(null);

      const reader = new FileReader();
      reader.onloadend = () => {
        setPillImagePreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const identifyPill = async () => {
    if (!selectedPillImage) return;
    setIsIdentifyingPill(true);

    try {
      const formData = new FormData();
      formData.append('file', selectedPillImage);

      const response = await fetch(`${API_BASE_URL}/api/pill-identifier`, {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        throw new Error('Failed to identify pill');
      }

      const data = await response.json();
      const parsed = JSON.parse(data.analysis);
      setPillResult({
        name: parsed.name || 'Unknown Medication',
        dosage: parsed.dosage || 'N/A',
        manufacturer: parsed.manufacturer || 'Unknown',
        confidence: parsed.confidence ?? 80,
        warnings: parsed.warnings || 'No warnings extracted.',
      });
    } catch (error) {
      console.error("Error identifying pill:", error);
      setPillResult({
        name: "Identification Error",
        dosage: "Unknown",
        manufacturer: "Unknown",
        confidence: 0,
        warnings: "Failed to reach backend server. Please verify FastAPI is running on port 8000.",
      });
    } finally {
      setIsIdentifyingPill(false);
    }
  };

  const toggleMedicationTaken = (medId: string, doseIndex: number) => {
    setMedications((prev) =>
      prev.map((med) =>
        med.id === medId
          ? {
              ...med,
              taken: med.taken.map((t, i) => (i === doseIndex ? !t : t)),
            }
          : med
      )
    );
  };

  const getDaysUntilRefill = (refillDate: string) => {
    const today = new Date('2026-01-19');
    const refill = new Date(refillDate);
    const diffTime = refill.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Navigation
        currentView="medication-tracker"
        onViewChange={onViewChange}
        onBackToLanding={onBackToLanding}
        userRole={userRole}
      />

      <div className="flex-1 container mx-auto px-6 py-8 max-w-6xl">
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-2">Medication Tracker</h1>
          <p className="text-slate-600">
            Manage your medications, set reminders, and identify pills
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Medications List */}
          <div className="lg:col-span-2 space-y-6">
            <div className="bg-white rounded-xl shadow-lg p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-semibold">Today's Medications</h2>
                <button
                  onClick={() => setShowPillIdentifier(!showPillIdentifier)}
                  className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                >
                  <Camera className="w-4 h-4" />
                  <span>Identify Pill</span>
                </button>
              </div>

              <div className="space-y-4">
                {medications.map((med) => {
                  const daysUntilRefill = getDaysUntilRefill(med.refillDate);
                  const needsRefill = daysUntilRefill <= 7 || med.pillsRemaining <= 7;

                  return (
                    <div key={med.id} className="border border-slate-200 rounded-lg p-5">
                      <div className="flex items-start justify-between mb-3">
                        <div>
                          <h3 className="font-semibold text-lg">{med.name}</h3>
                          <p className="text-sm text-slate-600">
                            {med.dosage} • {med.frequency}
                          </p>
                        </div>
                        <Pill className="w-6 h-6 text-blue-600" />
                      </div>

                      {/* Dose Tracking */}
                      <div className="mb-4">
                        <p className="text-xs text-slate-500 mb-2">Today's Doses</p>
                        <div className="flex space-x-3">
                          {med.taken.map((taken, idx) => (
                            <button
                              key={idx}
                              onClick={() => toggleMedicationTaken(med.id, idx)}
                              className={`flex items-center space-x-2 px-4 py-2 rounded-lg border-2 transition-all ${
                                taken
                                  ? 'bg-green-50 border-green-500 text-green-700'
                                  : 'bg-slate-50 border-slate-300 text-slate-600 hover:border-blue-500'
                              }`}
                            >
                              {taken ? (
                                <CheckCircle className="w-4 h-4" />
                              ) : (
                                <Clock className="w-4 h-4" />
                              )}
                              <span className="text-sm">Dose {idx + 1}</span>
                            </button>
                          ))}
                        </div>
                      </div>

                      {/* Refill Info */}
                      <div className="flex items-center justify-between text-sm">
                        <div>
                          <span className="text-slate-600">Pills remaining: </span>
                          <span
                            className={`font-semibold ${
                              med.pillsRemaining <= 7 ? 'text-orange-600' : 'text-slate-900'
                            }`}
                          >
                            {med.pillsRemaining}
                          </span>
                        </div>
                        <div>
                          <span className="text-slate-600">Refill in: </span>
                          <span
                            className={`font-semibold ${
                              daysUntilRefill <= 7 ? 'text-orange-600' : 'text-slate-900'
                            }`}
                          >
                            {daysUntilRefill} days
                          </span>
                        </div>
                      </div>

                      {needsRefill && (
                        <div className="mt-3 bg-orange-50 border border-orange-200 rounded-lg p-3 flex items-center space-x-2">
                          <AlertCircle className="w-4 h-4 text-orange-600 flex-shrink-0" />
                          <p className="text-sm text-orange-800">Refill needed soon</p>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Pill Identifier */}
            {showPillIdentifier && (
              <div className="bg-white rounded-xl shadow-lg p-6 space-y-6">
                <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                  <h2 className="text-xl font-semibold">AI Pill Identifier</h2>
                  <button 
                    onClick={() => { setSelectedPillImage(null); setPillImagePreview(null); setPillResult(null); }}
                    className="text-xs text-slate-500 hover:text-red-500 transition-colors"
                  >
                    Reset
                  </button>
                </div>
                
                {!pillImagePreview && (
                  <div className="border-2 border-dashed border-slate-300 rounded-lg p-12 text-center hover:border-blue-500 hover:bg-blue-50/10 transition-colors cursor-pointer relative">
                    <input
                      type="file"
                      id="pill-image-upload"
                      accept="image/*"
                      onChange={handlePillImageSelect}
                      className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                    />
                    <Camera className="w-16 h-16 text-slate-400 mx-auto mb-4" />
                    <p className="font-medium mb-2">Upload or capture a photo of your pill</p>
                    <p className="text-sm text-slate-500">
                      Our AI will identify the medication, dosage, and manufacturer
                    </p>
                  </div>
                )}

                {pillImagePreview && (
                  <div className="space-y-4">
                    <div className="bg-slate-900 rounded-lg p-4 flex justify-center">
                      <img
                        src={pillImagePreview}
                        alt="Pill scan preview"
                        className="h-48 object-contain rounded"
                      />
                    </div>
                    
                    {!pillResult && (
                      <button
                        onClick={identifyPill}
                        disabled={isIdentifyingPill}
                        className="w-full bg-blue-600 hover:bg-blue-700 text-white py-3 rounded-lg font-medium transition-colors disabled:bg-slate-300 flex items-center justify-center space-x-2"
                      >
                        {isIdentifyingPill ? (
                          <>
                            <div className="animate-spin rounded-full h-5 w-5 border-2 border-white border-t-transparent" />
                            <span>Identifying Pill...</span>
                          </>
                        ) : (
                          <span>Identify Pill</span>
                        )}
                      </button>
                    )}
                  </div>
                )}

                {pillResult && (
                  <div className="border border-slate-200 rounded-xl p-5 bg-slate-50/50 space-y-4">
                    <div className="flex justify-between items-start">
                      <div>
                        <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">Identified Drug</span>
                        <h3 className="text-lg font-bold text-slate-900">{pillResult.name}</h3>
                      </div>
                      <div className="text-right">
                        <span className="text-xs text-slate-500 block">AI Confidence</span>
                        <span className={`font-bold ${pillResult.confidence >= 80 ? 'text-green-600' : pillResult.confidence >= 50 ? 'text-orange-500' : 'text-red-500'}`}>
                          {pillResult.confidence}%
                        </span>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4 border-t border-slate-200 pt-3 text-sm">
                      <div>
                        <span className="text-xs text-slate-500 block">Dosage</span>
                        <span className="font-medium text-slate-800">{pillResult.dosage}</span>
                      </div>
                      <div>
                        <span className="text-xs text-slate-500 block">Manufacturer</span>
                        <span className="font-medium text-slate-800">{pillResult.manufacturer}</span>
                      </div>
                    </div>

                    <div className="border-t border-slate-200 pt-3">
                      <span className="text-xs text-slate-500 block mb-1">Safety Warnings</span>
                      <p className="text-xs text-orange-800 bg-orange-50 border border-orange-100 rounded-lg p-3">
                        {pillResult.warnings}
                      </p>
                    </div>

                    <div className="bg-blue-50 border border-blue-100 rounded-lg p-3 text-[10px] text-blue-800">
                      <strong>Disclaimer:</strong> This tool is for educational purposes only. Do not take any medication without consulting a healthcare provider or verifying with a pharmacist.
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Sidebar - Reminders & Stats */}
          <div className="space-y-6">
            {/* Adherence Stats */}
            <div className="bg-white rounded-xl shadow-lg p-6">
              <h2 className="text-lg font-semibold mb-4">Adherence This Week</h2>
              <div className="text-center mb-4">
                <div className="inline-flex items-center justify-center w-24 h-24 rounded-full bg-green-100 mb-2">
                  <span className="text-3xl font-bold text-green-600">92%</span>
                </div>
                <p className="text-sm text-slate-600">Great job staying on track!</p>
              </div>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-slate-600">Doses taken</span>
                  <span className="font-semibold">23/25</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-600">Missed doses</span>
                  <span className="font-semibold">2</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-600">Current streak</span>
                  <span className="font-semibold text-green-600">4 days</span>
                </div>
              </div>
            </div>

            {/* Upcoming Reminders */}
            <div className="bg-white rounded-xl shadow-lg p-6">
              <div className="flex items-center space-x-2 mb-4">
                <Bell className="w-5 h-5 text-blue-600" />
                <h2 className="text-lg font-semibold">Upcoming Reminders</h2>
              </div>
              <div className="space-y-3">
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
                  <div className="flex items-center justify-between mb-1">
                    <span className="font-medium text-sm">Metformin</span>
                    <span className="text-xs text-blue-600">6:00 PM</span>
                  </div>
                  <p className="text-xs text-slate-600">Evening dose</p>
                </div>
                <div className="bg-slate-50 border border-slate-200 rounded-lg p-3">
                  <div className="flex items-center justify-between mb-1">
                    <span className="font-medium text-sm">Atorvastatin</span>
                    <span className="text-xs text-slate-600">9:00 PM</span>
                  </div>
                  <p className="text-xs text-slate-600">Before bed</p>
                </div>
              </div>
            </div>

            {/* Safety Alerts */}
            <div className="bg-orange-50 border border-orange-200 rounded-xl p-6">
              <div className="flex items-start space-x-3">
                <AlertCircle className="w-5 h-5 text-orange-600 mt-0.5 flex-shrink-0" />
                <div className="text-sm">
                  <p className="font-medium text-orange-900 mb-2">Interaction Alert</p>
                  <p className="text-orange-800 text-xs">
                    Avoid grapefruit while taking Atorvastatin as it may increase side effects
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
