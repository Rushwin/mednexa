import React from 'react';
import { Link } from 'react-router-dom';
import { Activity, Calendar, FileText, Heart, ChevronRight, Bell } from 'lucide-react';
import { motion } from 'framer-motion';

const PatientDashboard = () => {
  const containerVariants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: { staggerChildren: 0.1 }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0, transition: { type: 'spring', stiffness: 120 } }
  };

  return (
    <div className="max-w-7xl mx-auto">
      {/* Dashboard Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-10 gap-4">
        <div>
          <motion.h1 
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="text-3xl font-bold text-slate-800"
          >
            Welcome back, Alex!
          </motion.h1>
          <motion.p 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.2 }}
            className="text-slate-500 mt-1"
          >
            Here is your health overview for today.
          </motion.p>
        </div>
        <motion.div 
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="flex items-center gap-4"
        >
          <button className="relative p-2 bg-white rounded-full shadow-sm hover:shadow-md transition text-slate-600">
            <Bell size={20} />
            <span className="absolute top-1 right-1 w-2 h-2 bg-rose-500 rounded-full"></span>
          </button>
          <div className="flex items-center gap-3 bg-white pl-3 pr-4 py-2 rounded-full shadow-sm border border-slate-100">
            <img src="https://i.pravatar.cc/150?u=alex" alt="Alex" className="w-8 h-8 rounded-full border-2 border-blue-100" />
            <span className="text-sm font-medium text-slate-700">Alex J.</span>
          </div>
        </motion.div>
      </div>

      {/* Quick Actions Grid */}
      <motion.div 
        variants={containerVariants}
        initial="hidden"
        animate="show"
        className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12"
      >
        {/* Symptom Checker */}
        <motion.div variants={itemVariants}>
          <Link to="/symptom-checker" className="group block h-full bg-white rounded-3xl p-6 border border-slate-100 shadow-sm hover:shadow-xl hover:shadow-orange-500/10 transition-all hover:-translate-y-1 relative overflow-hidden">
            <div className="absolute -right-6 -top-6 w-24 h-24 bg-orange-50 rounded-full opacity-50 group-hover:scale-150 transition-transform duration-500"></div>
            <div className="w-14 h-14 bg-gradient-to-br from-orange-400 to-rose-500 text-white rounded-2xl flex items-center justify-center mb-6 shadow-lg shadow-orange-500/30">
              <Activity size={28} />
            </div>
            <h2 className="text-xl font-bold text-slate-800 mb-2 group-hover:text-orange-500 transition-colors">Check Symptoms</h2>
            <p className="text-slate-500 text-sm mb-4 leading-relaxed">Describe how you feel and get instant AI-driven medical guidance.</p>
            <div className="flex items-center text-sm font-semibold text-orange-500 mt-auto">
              Start Analysis <ChevronRight size={16} className="ml-1 group-hover:translate-x-1 transition-transform" />
            </div>
          </Link>
        </motion.div>
        
        {/* Book Appointment */}
        <motion.div variants={itemVariants}>
          <Link to="/book-appointment" className="group block h-full bg-gradient-to-br from-blue-600 to-blue-800 rounded-3xl p-6 shadow-lg shadow-blue-600/30 hover:shadow-xl hover:shadow-blue-600/40 transition-all hover:-translate-y-1 relative overflow-hidden">
            <div className="absolute -right-6 -top-6 w-32 h-32 bg-white/10 rounded-full blur-xl group-hover:scale-150 transition-transform duration-500"></div>
            <div className="w-14 h-14 bg-white/20 backdrop-blur-md text-white rounded-2xl flex items-center justify-center mb-6 border border-white/20">
              <Calendar size={28} />
            </div>
            <h2 className="text-xl font-bold text-white mb-2">Book Appointment</h2>
            <p className="text-blue-100 text-sm mb-4 leading-relaxed">Find a specialist and schedule an in-person or virtual consultation.</p>
            <div className="flex items-center text-sm font-semibold text-white mt-auto">
              Schedule Now <ChevronRight size={16} className="ml-1 group-hover:translate-x-1 transition-transform" />
            </div>
          </Link>
        </motion.div>

        {/* Prescription Scanner */}
        <motion.div variants={itemVariants}>
          <Link to="/scan-rx" className="group block h-full bg-white rounded-3xl p-6 border border-slate-100 shadow-sm hover:shadow-xl hover:shadow-emerald-500/10 transition-all hover:-translate-y-1 relative overflow-hidden">
            <div className="absolute -right-6 -top-6 w-24 h-24 bg-emerald-50 rounded-full opacity-50 group-hover:scale-150 transition-transform duration-500"></div>
            <div className="w-14 h-14 bg-gradient-to-br from-emerald-400 to-teal-500 text-white rounded-2xl flex items-center justify-center mb-6 shadow-lg shadow-emerald-500/30">
              <FileText size={28} />
            </div>
            <h2 className="text-xl font-bold text-slate-800 mb-2 group-hover:text-emerald-500 transition-colors">Scan Prescription</h2>
            <p className="text-slate-500 text-sm mb-4 leading-relaxed">Upload a photo of your prescription to validate and track medications.</p>
            <div className="flex items-center text-sm font-semibold text-emerald-500 mt-auto">
              Scan Document <ChevronRight size={16} className="ml-1 group-hover:translate-x-1 transition-transform" />
            </div>
          </Link>
        </motion.div>

        {/* Health Monitoring */}
        <motion.div variants={itemVariants}>
          <Link to="/my-health" className="group block h-full bg-white rounded-3xl p-6 border border-slate-100 shadow-sm hover:shadow-xl hover:shadow-rose-500/10 transition-all hover:-translate-y-1 relative overflow-hidden">
            <div className="absolute -right-6 -top-6 w-24 h-24 bg-rose-50 rounded-full opacity-50 group-hover:scale-150 transition-transform duration-500"></div>
            <div className="w-14 h-14 bg-gradient-to-br from-rose-400 to-red-500 text-white rounded-2xl flex items-center justify-center mb-6 shadow-lg shadow-rose-500/30">
              <Heart size={28} />
            </div>
            <h2 className="text-xl font-bold text-slate-800 mb-2 group-hover:text-rose-500 transition-colors">My Health</h2>
            <p className="text-slate-500 text-sm mb-4 leading-relaxed">View your digital twin, track vitals, and access full medical records.</p>
            <div className="flex items-center text-sm font-semibold text-rose-500 mt-auto">
              View Dashboard <ChevronRight size={16} className="ml-1 group-hover:translate-x-1 transition-transform" />
            </div>
          </Link>
        </motion.div>
      </motion.div>

      {/* Overview Sections */}
      <div className="grid lg:grid-cols-3 gap-8">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="lg:col-span-2 bg-white rounded-3xl p-8 border border-slate-100 shadow-sm"
        >
          <h3 className="text-lg font-bold text-slate-800 mb-6">Upcoming Appointments</h3>
          <div className="flex items-center justify-center h-48 border-2 border-dashed border-slate-200 rounded-2xl bg-slate-50 text-slate-500">
            No upcoming appointments scheduled.
          </div>
        </motion.div>

        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="bg-white rounded-3xl p-8 border border-slate-100 shadow-sm"
        >
          <h3 className="text-lg font-bold text-slate-800 mb-6">Health Score</h3>
          <div className="flex flex-col items-center justify-center h-48 relative">
            <svg viewBox="0 0 36 36" className="w-32 h-32 circular-chart text-emerald-500 drop-shadow-md">
              <path className="text-slate-100 stroke-current"
                strokeWidth="3" fill="none"
                d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
              />
              <path className="text-current stroke-current"
                strokeWidth="3" strokeDasharray="85, 100" fill="none"
                d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-3xl font-bold text-slate-800">85</span>
              <span className="text-xs text-slate-500 font-medium uppercase tracking-wider">Good</span>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default PatientDashboard;
