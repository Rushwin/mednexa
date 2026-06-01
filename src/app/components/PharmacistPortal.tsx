import { useState } from 'react';
import { Pill, AlertTriangle, CheckCircle, Clock, XCircle, Search } from 'lucide-react';
import type { View } from '../App';

interface PharmacistPortalProps {
  onViewChange: (view: View) => void;
  onBackToLanding: () => void;
}

interface PrescriptionQueue {
  id: string;
  patientName: string;
  medication: string;
  dosage: string;
  prescriber: string;
  status: 'pending' | 'approved' | 'flagged';
  priority: 'normal' | 'urgent';
  submittedAt: string;
  interactions?: string[];
  warnings?: string[];
}

export function PharmacistPortal({ onViewChange, onBackToLanding }: PharmacistPortalProps) {
  const [selectedPrescription, setSelectedPrescription] = useState<PrescriptionQueue | null>(null);

  const prescriptionQueue: PrescriptionQueue[] = [
    {
      id: '1',
      patientName: 'Emily Davis',
      medication: 'Warfarin',
      dosage: '5mg daily',
      prescriber: 'Dr. Robert Smith',
      status: 'flagged',
      priority: 'urgent',
      submittedAt: '2026-01-19 09:15',
      interactions: ['Aspirin - Increased bleeding risk'],
      warnings: ['Requires INR monitoring', 'Multiple drug-drug interactions'],
    },
    {
      id: '2',
      patientName: 'James Wilson',
      medication: 'Amoxicillin',
      dosage: '500mg TID',
      prescriber: 'Dr. Lisa Chen',
      status: 'pending',
      priority: 'normal',
      submittedAt: '2026-01-19 09:30',
    },
    {
      id: '3',
      patientName: 'Maria Garcia',
      medication: 'Metformin',
      dosage: '1000mg BID',
      prescriber: 'Dr. Amanda Chen',
      status: 'approved',
      priority: 'normal',
      submittedAt: '2026-01-19 08:45',
    },
    {
      id: '4',
      patientName: 'Robert Taylor',
      medication: 'Lisinopril',
      dosage: '20mg daily',
      prescriber: 'Dr. Michael Brown',
      status: 'flagged',
      priority: 'normal',
      submittedAt: '2026-01-19 10:00',
      interactions: ['Ibuprofen - May reduce effectiveness'],
      warnings: ['Monitor potassium levels'],
    },
  ];

  const drugInteractions = [
    {
      drug1: 'Warfarin',
      drug2: 'Aspirin',
      severity: 'severe',
      description: 'Concurrent use increases risk of bleeding. Close monitoring required.',
      recommendation: 'Consider alternative antiplatelet agent or adjust warfarin dose with frequent INR monitoring.',
    },
    {
      drug1: 'Metformin',
      drug2: 'Alcohol',
      severity: 'moderate',
      description: 'May increase risk of lactic acidosis.',
      recommendation: 'Advise patient to limit alcohol consumption.',
    },
  ];

  const approvePrescription = (id: string) => {
    console.log(`Approved prescription ${id}`);
  };

  const flagPrescription = (id: string) => {
    console.log(`Flagged prescription ${id}`);
  };

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Header */}
      <nav className="bg-white border-b border-slate-200">
        <div className="container mx-auto px-6">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center space-x-4">
              <button
                onClick={onBackToLanding}
                className="text-lg font-semibold text-slate-900"
              >
                MedNexa <span className="text-green-600">Pharmacist Portal</span>
              </button>
            </div>
            <div className="flex items-center space-x-4">
              <span className="text-sm text-slate-600">Pharmacist: John Miller</span>
              <div className="w-8 h-8 bg-green-600 rounded-full flex items-center justify-center text-white font-semibold">
                JM
              </div>
            </div>
          </div>
        </div>
      </nav>

      <div className="container mx-auto px-6 py-8 max-w-7xl">
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-2">Pharmacist Dashboard</h1>
          <p className="text-slate-600">
            Prescription validation queue, drug interaction alerts, and safety monitoring
          </p>
        </div>

        {/* Quick Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="bg-white rounded-xl p-6 shadow-md">
            <Clock className="w-8 h-8 text-blue-600 mb-2" />
            <p className="text-sm text-slate-600">Pending Review</p>
            <p className="text-3xl font-bold">8</p>
          </div>
          <div className="bg-white rounded-xl p-6 shadow-md">
            <AlertTriangle className="w-8 h-8 text-orange-600 mb-2" />
            <p className="text-sm text-slate-600">Flagged Items</p>
            <p className="text-3xl font-bold">3</p>
          </div>
          <div className="bg-white rounded-xl p-6 shadow-md">
            <CheckCircle className="w-8 h-8 text-green-600 mb-2" />
            <p className="text-sm text-slate-600">Approved Today</p>
            <p className="text-3xl font-bold">42</p>
          </div>
          <div className="bg-white rounded-xl p-6 shadow-md">
            <Pill className="w-8 h-8 text-purple-600 mb-2" />
            <p className="text-sm text-slate-600">Total Processed</p>
            <p className="text-3xl font-bold">156</p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Prescription Queue */}
          <div className="lg:col-span-1 bg-white rounded-xl shadow-lg p-6">
            <div className="mb-4">
              <h2 className="text-xl font-semibold mb-4">Prescription Queue</h2>
              <div className="relative">
                <Search className="absolute left-3 top-2.5 w-4 h-4 text-slate-400" />
                <input
                  type="text"
                  placeholder="Search prescriptions..."
                  className="w-full pl-10 pr-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
                />
              </div>
            </div>

            <div className="space-y-3 max-h-[700px] overflow-y-auto">
              {prescriptionQueue.map((prescription) => (
                <button
                  key={prescription.id}
                  onClick={() => setSelectedPrescription(prescription)}
                  className={`w-full text-left p-4 rounded-lg border transition-all ${
                    selectedPrescription?.id === prescription.id
                      ? 'border-green-500 bg-green-50'
                      : 'border-slate-200 hover:border-green-300'
                  }`}
                >
                  <div className="flex items-start justify-between mb-2">
                    <div>
                      <p className="font-semibold">{prescription.patientName}</p>
                      <p className="text-sm text-slate-600">{prescription.medication}</p>
                    </div>
                    <div className="flex flex-col items-end space-y-1">
                      {prescription.status === 'pending' && (
                        <Clock className="w-4 h-4 text-blue-600" />
                      )}
                      {prescription.status === 'approved' && (
                        <CheckCircle className="w-4 h-4 text-green-600" />
                      )}
                      {prescription.status === 'flagged' && (
                        <AlertTriangle className="w-4 h-4 text-orange-600" />
                      )}
                      {prescription.priority === 'urgent' && (
                        <span className="px-2 py-0.5 bg-red-100 text-red-800 text-xs rounded-full">
                          Urgent
                        </span>
                      )}
                    </div>
                  </div>
                  <p className="text-xs text-slate-500">
                    {prescription.dosage} • {prescription.submittedAt}
                  </p>
                  <p className="text-xs text-slate-500 mt-1">
                    Prescriber: {prescription.prescriber}
                  </p>
                </button>
              ))}
            </div>
          </div>

          {/* Main Review Area */}
          <div className="lg:col-span-2 space-y-6">
            {!selectedPrescription ? (
              <div className="bg-white rounded-xl shadow-lg p-12 text-center">
                <Pill className="w-16 h-16 text-slate-300 mx-auto mb-4" />
                <p className="text-slate-500">Select a prescription to review</p>
              </div>
            ) : (
              <>
                {/* Prescription Details */}
                <div className="bg-white rounded-xl shadow-lg p-6">
                  <div className="flex items-start justify-between mb-6">
                    <div>
                      <h2 className="text-2xl font-semibold mb-2">
                        {selectedPrescription.patientName}
                      </h2>
                      <p className="text-slate-600">
                        Prescribed by {selectedPrescription.prescriber}
                      </p>
                    </div>
                    <span
                      className={`px-3 py-1 rounded-full text-sm ${
                        selectedPrescription.status === 'pending'
                          ? 'bg-blue-100 text-blue-800'
                          : selectedPrescription.status === 'approved'
                          ? 'bg-green-100 text-green-800'
                          : 'bg-orange-100 text-orange-800'
                      }`}
                    >
                      {selectedPrescription.status.charAt(0).toUpperCase() +
                        selectedPrescription.status.slice(1)}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-6 mb-6">
                    <div>
                      <p className="text-sm text-slate-600 mb-1">Medication</p>
                      <p className="font-semibold text-lg">{selectedPrescription.medication}</p>
                    </div>
                    <div>
                      <p className="text-sm text-slate-600 mb-1">Dosage</p>
                      <p className="font-semibold text-lg">{selectedPrescription.dosage}</p>
                    </div>
                    <div>
                      <p className="text-sm text-slate-600 mb-1">Submitted</p>
                      <p className="font-semibold">{selectedPrescription.submittedAt}</p>
                    </div>
                    <div>
                      <p className="text-sm text-slate-600 mb-1">Priority</p>
                      <p
                        className={`font-semibold ${
                          selectedPrescription.priority === 'urgent'
                            ? 'text-red-600'
                            : 'text-slate-900'
                        }`}
                      >
                        {selectedPrescription.priority.charAt(0).toUpperCase() +
                          selectedPrescription.priority.slice(1)}
                      </p>
                    </div>
                  </div>

                  {/* Warnings & Interactions */}
                  {selectedPrescription.warnings && selectedPrescription.warnings.length > 0 && (
                    <div className="mb-6">
                      <h3 className="font-semibold mb-3 text-orange-900">Safety Warnings</h3>
                      <div className="space-y-2">
                        {selectedPrescription.warnings.map((warning, idx) => (
                          <div
                            key={idx}
                            className="bg-orange-50 border border-orange-200 rounded-lg p-3 flex items-start space-x-3"
                          >
                            <AlertTriangle className="w-5 h-5 text-orange-600 flex-shrink-0 mt-0.5" />
                            <p className="text-sm text-orange-900">{warning}</p>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {selectedPrescription.interactions && selectedPrescription.interactions.length > 0 && (
                    <div className="mb-6">
                      <h3 className="font-semibold mb-3 text-red-900">Drug Interactions</h3>
                      <div className="space-y-2">
                        {selectedPrescription.interactions.map((interaction, idx) => (
                          <div
                            key={idx}
                            className="bg-red-50 border border-red-200 rounded-lg p-3 flex items-start space-x-3"
                          >
                            <XCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
                            <p className="text-sm text-red-900">{interaction}</p>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Actions */}
                  <div className="flex space-x-4">
                    <button
                      onClick={() => approvePrescription(selectedPrescription.id)}
                      className="flex-1 bg-green-600 text-white py-3 rounded-lg hover:bg-green-700 transition-colors flex items-center justify-center space-x-2"
                    >
                      <CheckCircle className="w-5 h-5" />
                      <span>Approve Prescription</span>
                    </button>
                    <button
                      onClick={() => flagPrescription(selectedPrescription.id)}
                      className="flex-1 bg-orange-600 text-white py-3 rounded-lg hover:bg-orange-700 transition-colors flex items-center justify-center space-x-2"
                    >
                      <AlertTriangle className="w-5 h-5" />
                      <span>Flag for Review</span>
                    </button>
                  </div>
                </div>

                {/* Drug Interaction Database */}
                <div className="bg-white rounded-xl shadow-lg p-6">
                  <h2 className="text-xl font-semibold mb-4">Known Drug Interactions</h2>
                  <div className="space-y-4">
                    {drugInteractions.map((interaction, idx) => (
                      <div key={idx} className="border border-slate-200 rounded-lg p-4">
                        <div className="flex items-start justify-between mb-2">
                          <h3 className="font-semibold">
                            {interaction.drug1} + {interaction.drug2}
                          </h3>
                          <span
                            className={`px-2 py-1 text-xs rounded-full ${
                              interaction.severity === 'severe'
                                ? 'bg-red-100 text-red-800'
                                : interaction.severity === 'moderate'
                                ? 'bg-orange-100 text-orange-800'
                                : 'bg-yellow-100 text-yellow-800'
                            }`}
                          >
                            {interaction.severity.charAt(0).toUpperCase() +
                              interaction.severity.slice(1)}
                          </span>
                        </div>
                        <p className="text-sm text-slate-700 mb-2">{interaction.description}</p>
                        <div className="bg-blue-50 border border-blue-200 rounded p-3">
                          <p className="text-xs font-semibold text-blue-900 mb-1">
                            Recommendation:
                          </p>
                          <p className="text-xs text-blue-800">{interaction.recommendation}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
