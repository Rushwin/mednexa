import React, { useState, useEffect } from 'react';
import { Calendar as CalendarIcon, Clock, ArrowLeft, ChevronLeft, ChevronRight } from 'lucide-react';
import { Doctor, TimeSlot, getTimeSlots } from '../../services/api';

interface Props {
  doctor: Doctor;
  onBack: () => void;
  onSlotSelect: (date: string, slot: TimeSlot) => void;
}

const TimeSlotSelection: React.FC<Props> = ({ doctor, onBack, onSlotSelect }) => {
  const [slots, setSlots] = useState<TimeSlot[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedDate, setSelectedDate] = useState(() => {
    const d = new Date();
    return d.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });
  });

  // Generate next 14 days
  const dates = Array.from({ length: 14 }).map((_, i) => {
    const d = new Date();
    d.setDate(d.getDate() + i);
    return d;
  });

  useEffect(() => {
    getTimeSlots(doctor.id, selectedDate).then(data => {
      // Randomize slightly based on date string to make it look dynamic
      const seed = selectedDate.length;
      const randomizedSlots = data.map((slot, index) => ({
        ...slot,
        available: (seed + index) % 3 !== 0 // Some slots booked
      }));
      setSlots(randomizedSlots);
      setLoading(false);
    });
  }, [doctor.id, selectedDate]);

  return (
    <div className="bg-white p-6 md:p-8 rounded-3xl shadow-sm border border-slate-100">
      <div className="flex items-center gap-4 mb-8 pb-8 border-b border-slate-100">
        <button onClick={onBack} className="p-2 text-slate-400 hover:text-slate-800 hover:bg-slate-50 rounded-full transition-colors">
          <ArrowLeft size={24} />
        </button>
        <div className="flex items-center gap-4">
          <img src={doctor.image} alt={doctor.name} className="w-16 h-16 rounded-full object-cover shadow-sm" />
          <div>
            <h3 className="text-xl font-bold text-slate-800">{doctor.name}</h3>
            <p className="text-sm font-medium text-blue-600">{doctor.specialty}</p>
          </div>
        </div>
      </div>

      <div className="grid lg:grid-cols-2 gap-10">
        {/* Mock Premium Calendar */}
        <div>
          <h4 className="font-semibold text-slate-800 flex items-center gap-2 mb-6">
            <div className="w-8 h-8 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center">
              <CalendarIcon size={16} />
            </div>
            Select Date
          </h4>
          <div className="border border-slate-100 rounded-2xl p-6 shadow-[0_4px_20px_-4px_rgba(0,0,0,0.05)] bg-white">
            <div className="flex overflow-x-auto gap-3 pb-4 snap-x hide-scrollbar">
              {dates.map((date, i) => {
                const dateString = date.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });
                const isSelected = selectedDate === dateString;
                const dayName = date.toLocaleDateString('en-US', { weekday: 'short' });
                const dayNum = date.getDate();
                
                return (
                  <button
                    key={i}
                    onClick={() => setSelectedDate(dateString)}
                    className={`flex-shrink-0 w-16 h-20 rounded-2xl flex flex-col items-center justify-center snap-center transition-all duration-200 ${
                      isSelected 
                        ? 'bg-blue-600 text-white shadow-lg shadow-blue-500/30 font-bold scale-105' 
                        : 'bg-slate-50 text-slate-600 hover:bg-slate-100 border border-slate-100'
                    }`}
                  >
                    <span className="text-xs uppercase tracking-wider opacity-80 mb-1">{dayName}</span>
                    <span className="text-xl">{dayNum}</span>
                  </button>
                );
              })}
            </div>
            <div className="mt-4 text-center text-sm font-medium text-slate-500">
              {selectedDate}
            </div>
          </div>
        </div>

        {/* Time Slots */}
        <div>
          <h4 className="font-semibold text-slate-800 flex items-center gap-2 mb-6">
            <div className="w-8 h-8 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <Clock size={16} />
            </div>
            Select Time Slot
          </h4>
          
          {loading ? (
            <div className="flex justify-center items-center h-48">
              <div className="animate-spin w-8 h-8 border-4 border-emerald-200 border-t-emerald-500 rounded-full"></div>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-4">
              {slots.map(slot => (
                <button
                  key={slot.id}
                  disabled={!slot.available}
                  onClick={() => onSlotSelect(selectedDate, slot)}
                  className={`relative overflow-hidden py-4 px-4 rounded-2xl text-sm font-semibold transition-all duration-200 ${
                    slot.available 
                      ? 'border-transparent bg-emerald-500 text-white hover:bg-emerald-600 hover:shadow-lg hover:shadow-emerald-500/30 active:scale-95' 
                      : 'border-transparent bg-slate-800 text-slate-400 cursor-not-allowed opacity-90'
                  }`}
                >
                  <span className="relative z-10">{slot.time}</span>
                  {!slot.available && <span className="absolute inset-0 flex items-center justify-center bg-slate-800/80 backdrop-blur-[1px] text-[11px] font-bold tracking-widest text-slate-300 uppercase">Booked</span>}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default TimeSlotSelection;
