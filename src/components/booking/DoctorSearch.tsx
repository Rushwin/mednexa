import React, { useState, useEffect } from 'react';
import { Search, Star, MapPin, Clock, DollarSign } from 'lucide-react';
import { Doctor, getDoctors } from '../../services/api';

interface Props {
  onDoctorSelect: (doctor: Doctor) => void;
}

const DoctorSearch: React.FC<Props> = ({ onDoctorSelect }) => {
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getDoctors().then(data => {
      setDoctors(data);
      setLoading(false);
    });
  }, []);

  return (
    <div className="space-y-6">
      <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-200">
        <div className="relative">
          <Search className="absolute left-3 top-3 text-slate-400" size={20} />
          <input 
            type="text" 
            placeholder="Search doctors by specialty or name..." 
            className="w-full pl-10 pr-4 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
        <div className="flex gap-4 mt-4 overflow-x-auto pb-2">
          <select className="border border-slate-200 rounded-lg px-3 py-2 text-sm text-slate-700 bg-white min-w-[140px]">
            <option>Specialty</option>
            <option>Cardiology</option>
            <option>Dermatology</option>
            <option>General Practice</option>
            <option>Neurology</option>
            <option>Pediatrics</option>
            <option>Orthopedics</option>
          </select>
          <select className="border border-slate-200 rounded-lg px-3 py-2 text-sm text-slate-700 bg-white min-w-[140px]">
            <option>Location</option>
            <option>Within 5 miles</option>
          </select>
          <select className="border border-slate-200 rounded-lg px-3 py-2 text-sm text-slate-700 bg-white min-w-[140px]">
            <option>Availability</option>
            <option>Today</option>
            <option>This Week</option>
          </select>
          <select className="border border-slate-200 rounded-lg px-3 py-2 text-sm text-slate-700 bg-white min-w-[160px]">
            <option>Consultation Type</option>
            <option>In-person</option>
            <option>Telemedicine</option>
          </select>
        </div>
      </div>

      {loading ? (
        <div className="text-center py-20 text-slate-500 animate-pulse">Loading specialists...</div>
      ) : (
        <div className="grid gap-6">
          {doctors.map(doc => (
            <div key={doc.id} className="group bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex flex-col md:flex-row gap-6 items-center md:items-start transition-all hover:shadow-xl hover:shadow-blue-500/5 hover:-translate-y-1 relative overflow-hidden">
              <div className="absolute inset-0 bg-gradient-to-r from-blue-50/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
              <img src={doc.image} alt={doc.name} className="w-24 h-24 rounded-full object-cover border-4 border-white shadow-md relative z-10" />
              <div className="flex-1 text-center md:text-left relative z-10">
                <h3 className="text-xl font-bold text-slate-800">{doc.name}</h3>
                <p className="text-blue-600 font-medium">{doc.specialty}</p>
                
                <div className="flex flex-wrap justify-center md:justify-start gap-4 mt-3 text-sm text-slate-600">
                  <div className="flex items-center gap-1">
                    <Star size={16} className="text-yellow-400 fill-yellow-400" />
                    <span className="font-medium text-slate-700">{doc.rating}</span>
                    <span>({doc.reviews} reviews)</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <MapPin size={16} className="text-slate-400" />
                    <span>{doc.distance} miles away</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <DollarSign size={16} className="text-slate-400" />
                    <span>${doc.fee} per consultation</span>
                  </div>
                </div>
                
                <div className="flex items-center gap-2 mt-3 text-sm text-emerald-600 font-medium justify-center md:justify-start bg-emerald-50 w-fit px-3 py-1 rounded-full mx-auto md:mx-0">
                  <Clock size={14} />
                  <span>Next available: {doc.nextAvailable}</span>
                </div>
              </div>
              
              <div className="mt-4 md:mt-0 w-full md:w-auto relative z-10 flex items-center">
                <button 
                  onClick={() => onDoctorSelect(doc)}
                  className="w-full md:w-auto bg-slate-900 text-white px-8 py-3.5 rounded-xl font-semibold hover:bg-blue-600 shadow-md transition-all active:scale-95"
                >
                  Book Appointment
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default DoctorSearch;
