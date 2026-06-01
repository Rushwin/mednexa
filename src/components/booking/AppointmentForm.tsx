import React, { useState } from 'react';
import { Doctor, TimeSlot } from '../../services/api';
import { ArrowLeft, Video, User, FileText } from 'lucide-react';

interface Props {
  doctor: Doctor;
  date: string;
  timeSlot: TimeSlot;
  onBack: () => void;
  onSubmit: (formData: any) => void;
}

const AppointmentForm: React.FC<Props> = ({ doctor, date, timeSlot, onBack, onSubmit }) => {
  const [formData, setFormData] = useState({
    reason: '',
    symptoms: '',
    type: 'in-person',
    emergencyContact: ''
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(formData);
  };

  return (
    <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
      <div className="flex items-center gap-4 mb-8 pb-8 border-b border-slate-100">
        <button onClick={onBack} className="p-2 text-slate-400 hover:text-slate-800 hover:bg-slate-50 rounded-full transition-colors">
          <ArrowLeft size={24} />
        </button>
        <div>
          <h3 className="text-2xl font-bold text-slate-800">Appointment Details</h3>
          <p className="text-slate-600 mt-1 font-medium bg-blue-50 text-blue-700 px-3 py-1 rounded-full inline-block">
            {date} at {timeSlot.time} with {doctor.name}
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div>
          <label className="block text-sm font-bold text-slate-700 mb-3">Consultation Type</label>
          <div className="flex gap-4">
            <label className={`flex-1 border-2 p-5 rounded-2xl cursor-pointer flex flex-col items-center justify-center gap-3 transition-all duration-200 ${formData.type === 'in-person' ? 'border-blue-600 bg-blue-50 text-blue-700 shadow-md shadow-blue-500/10 scale-[1.02]' : 'border-slate-100 text-slate-500 hover:border-blue-200 hover:bg-slate-50'}`}>
              <input type="radio" name="type" value="in-person" className="hidden" checked={formData.type === 'in-person'} onChange={(e) => setFormData({...formData, type: e.target.value})} />
              <div className={`p-3 rounded-full ${formData.type === 'in-person' ? 'bg-blue-600 text-white' : 'bg-slate-100'}`}><User size={24} /></div>
              <span className="font-semibold">In-person</span>
            </label>
            <label className={`flex-1 border-2 p-5 rounded-2xl cursor-pointer flex flex-col items-center justify-center gap-3 transition-all duration-200 ${formData.type === 'telemedicine' ? 'border-blue-600 bg-blue-50 text-blue-700 shadow-md shadow-blue-500/10 scale-[1.02]' : 'border-slate-100 text-slate-500 hover:border-blue-200 hover:bg-slate-50'}`}>
              <input type="radio" name="type" value="telemedicine" className="hidden" checked={formData.type === 'telemedicine'} onChange={(e) => setFormData({...formData, type: e.target.value})} />
              <div className={`p-3 rounded-full ${formData.type === 'telemedicine' ? 'bg-blue-600 text-white' : 'bg-slate-100'}`}><Video size={24} /></div>
              <span className="font-semibold">Telemedicine</span>
            </label>
          </div>
        </div>

        <div>
          <label className="block text-sm font-bold text-slate-700 mb-3">Reason for visit</label>
          <textarea 
            required
            rows={3}
            className="w-full border-2 border-slate-100 bg-slate-50 rounded-2xl p-4 focus:outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 transition-all resize-none"
            placeholder="Please briefly describe why you need to see the doctor..."
            value={formData.reason}
            onChange={(e) => setFormData({...formData, reason: e.target.value})}
          ></textarea>
        </div>

        <div>
          <div className="flex justify-between items-center mb-3">
            <label className="block text-sm font-bold text-slate-700">Symptoms <span className="text-slate-400 font-normal">(Optional)</span></label>
            <button type="button" className="text-xs bg-orange-50 hover:bg-orange-100 text-orange-600 font-bold px-3 py-1.5 rounded-full flex items-center gap-1.5 transition-colors">
              <FileText size={14} /> Import from Symptom Checker
            </button>
          </div>
          <textarea 
            rows={2}
            className="w-full border-2 border-slate-100 bg-slate-50 rounded-2xl p-4 focus:outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 transition-all resize-none"
            placeholder="List any specific symptoms you've been experiencing..."
            value={formData.symptoms}
            onChange={(e) => setFormData({...formData, symptoms: e.target.value})}
          ></textarea>
        </div>

        <div>
          <label className="block text-sm font-semibold text-slate-700 mb-2">Upload Documents (Optional)</label>
          <div className="border-2 border-dashed border-slate-300 rounded-lg p-6 text-center text-slate-500 bg-slate-50">
            Drag and drop files here or click to browse
          </div>
        </div>

        <div className="pt-6 mt-6 border-t border-slate-100">
          <button type="submit" className="w-full bg-slate-900 text-white py-4 rounded-2xl font-bold text-lg hover:bg-blue-600 shadow-lg shadow-slate-900/20 hover:shadow-blue-600/30 transition-all active:scale-[0.98]">
            Confirm Booking
          </button>
        </div>
      </form>
    </div>
  );
};

export default AppointmentForm;
