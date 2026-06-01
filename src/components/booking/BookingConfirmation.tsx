import React from 'react';
import { Doctor, TimeSlot } from '../../services/api';
import { CheckCircle, Calendar as CalendarIcon, MapPin, Video, Home } from 'lucide-react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';

interface Props {
  doctor: Doctor;
  date: string;
  timeSlot: TimeSlot;
  formData: any;
}

const BookingConfirmation: React.FC<Props> = ({ doctor, date, timeSlot, formData }) => {
  return (
    <div className="bg-white p-8 rounded-3xl shadow-sm border border-slate-100 max-w-2xl mx-auto text-center">
      <motion.div 
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        transition={{ type: "spring", stiffness: 200, damping: 15 }}
        className="flex justify-center mb-6"
      >
        <div className="bg-emerald-50 text-emerald-500 p-5 rounded-full shadow-inner">
          <CheckCircle size={56} strokeWidth={2.5} />
        </div>
      </motion.div>
      
      <motion.h2 
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="text-3xl font-bold text-slate-800 mb-3"
      >
        Appointment Confirmed!
      </motion.h2>
      <motion.p 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.3 }}
        className="text-slate-500 mb-10 text-lg"
      >
        We've sent a confirmation email with details.
      </motion.p>

      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
        className="bg-slate-50 rounded-2xl p-6 text-left border border-slate-100 mb-10 shadow-inner"
      >
        <div className="flex items-center gap-4 mb-6 pb-6 border-b border-slate-200">
          <img src={doctor.image} alt={doctor.name} className="w-16 h-16 rounded-full object-cover" />
          <div>
            <h3 className="font-bold text-slate-800 text-lg">{doctor.name}</h3>
            <p className="text-blue-600">{doctor.specialty}</p>
          </div>
        </div>

        <div className="space-y-4">
          <div className="flex items-center gap-3 text-slate-700">
            <CalendarIcon size={20} className="text-slate-400" />
            <div>
              <p className="font-medium">{date}</p>
              <p className="text-sm text-slate-500">{timeSlot.time}</p>
            </div>
          </div>

          <div className="flex items-center gap-3 text-slate-700">
            {formData.type === 'telemedicine' ? (
              <>
                <Video size={20} className="text-slate-400" />
                <div>
                  <p className="font-medium">Telemedicine Session</p>
                  <p className="text-sm text-blue-600 cursor-pointer hover:underline">Link will be sent 15 mins before</p>
                </div>
              </>
            ) : (
              <>
                <MapPin size={20} className="text-slate-400" />
                <div>
                  <p className="font-medium">In-person Visit</p>
                  <p className="text-sm text-slate-500">123 Medical Center Drive</p>
                </div>
              </>
            )}
          </div>
        </div>
      </motion.div>

      <motion.div 
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5 }}
        className="grid sm:grid-cols-2 gap-4"
      >
        <button className="flex items-center justify-center gap-2 bg-slate-900 text-white py-4 rounded-xl font-bold hover:bg-blue-600 shadow-md transition-all active:scale-95">
          <CalendarIcon size={20} /> Add to Calendar
        </button>
        <Link to="/dashboard" className="flex items-center justify-center gap-2 bg-slate-100 text-slate-700 py-4 rounded-xl font-bold hover:bg-slate-200 transition-all active:scale-95">
          <Home size={20} /> Back to Dashboard
        </Link>
      </motion.div>
    </div>
  );
};

export default BookingConfirmation;
