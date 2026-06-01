import React from 'react';
import { Link } from 'react-router-dom';
import { User, Stethoscope, Pill, ArrowRight, ShieldCheck, Zap, Heart } from 'lucide-react';
import { motion } from 'framer-motion';

const HomePage = () => {
  const containerVariants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: { staggerChildren: 0.2 }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 30 },
    show: { opacity: 1, y: 0, transition: { type: 'spring', stiffness: 100 } }
  };

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="relative pt-32 pb-20 lg:pt-48 lg:pb-32 overflow-hidden">
        {/* Dynamic Background Elements */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-gradient-to-tr from-blue-600/20 to-sky-400/20 rounded-full blur-[120px] pointer-events-none" />
        
        <div className="container mx-auto px-6 lg:px-12 relative z-10">
          <motion.div 
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: "easeOut" }}
            className="text-center max-w-4xl mx-auto"
          >
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-blue-50/80 backdrop-blur-md border border-blue-100 text-blue-700 font-medium mb-8">
              <span className="relative flex h-3 w-3">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-blue-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-3 w-3 bg-blue-500"></span>
              </span>
              MedNexa AI 2.0 is now live
            </div>
            
            <h1 className="text-5xl lg:text-7xl font-bold tracking-tight text-slate-900 mb-8 leading-[1.1]">
              Smarter Healthcare, <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-sky-400">
                Connected Seamlessly.
              </span>
            </h1>
            
            <p className="text-xl text-slate-600 mb-10 max-w-2xl mx-auto leading-relaxed">
              Experience the future of medicine with our AI-powered platform. Whether you're a patient seeking care, a doctor managing appointments, or a pharmacist dispensing health.
            </p>
            
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link to="/book-appointment" className="w-full sm:w-auto bg-blue-600 text-white px-8 py-4 rounded-full font-medium hover:bg-blue-700 shadow-lg shadow-blue-600/30 transition-all hover:-translate-y-1 flex items-center justify-center gap-2">
                Book an Appointment <ArrowRight size={20} />
              </Link>
              <Link to="/symptom-checker" className="w-full sm:w-auto bg-white text-slate-800 border border-slate-200 px-8 py-4 rounded-full font-medium hover:bg-slate-50 transition-all hover:-translate-y-1 shadow-sm">
                Check Symptoms
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Trust Indicators */}
      <section className="py-10 border-y border-slate-200/50 bg-white/50 backdrop-blur-sm">
        <div className="container mx-auto px-6 lg:px-12">
          <div className="flex flex-wrap justify-center gap-8 lg:gap-24 text-slate-500 font-medium">
            <div className="flex items-center gap-2"><ShieldCheck className="text-emerald-500" /> HIPAA Compliant</div>
            <div className="flex items-center gap-2"><Zap className="text-amber-500" /> AI-Powered Diagnostics</div>
            <div className="flex items-center gap-2"><Heart className="text-rose-500" /> Trusted by 10k+ Patients</div>
          </div>
        </div>
      </section>

      {/* Portals Section */}
      <section className="py-24 relative">
        <div className="container mx-auto px-6 lg:px-12">
          <div className="text-center mb-16">
            <h2 className="text-3xl lg:text-4xl font-bold text-slate-900 mb-4">Choose Your Portal</h2>
            <p className="text-slate-600 max-w-2xl mx-auto">Tailored experiences designed specifically for your role in the healthcare ecosystem.</p>
          </div>

          <motion.div 
            variants={containerVariants}
            initial="hidden"
            whileInView="show"
            viewport={{ once: true, margin: "-100px" }}
            className="grid md:grid-cols-3 gap-8 max-w-6xl mx-auto"
          >
            {/* Patient Portal Card */}
            <motion.div variants={itemVariants} className="group relative bg-white/60 backdrop-blur-xl rounded-3xl p-8 border border-white/40 shadow-xl shadow-slate-200/50 hover:-translate-y-2 transition-all duration-300">
              <div className="absolute inset-0 bg-gradient-to-br from-blue-500/5 to-transparent rounded-3xl opacity-0 group-hover:opacity-100 transition-opacity" />
              <div className="w-16 h-16 rounded-2xl bg-blue-100 text-blue-600 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform shadow-inner">
                <User size={32} />
              </div>
              <h3 className="text-2xl font-bold text-slate-800 mb-3">Patient Portal</h3>
              <p className="text-slate-600 mb-8 leading-relaxed">Access AI symptom checker, book appointments instantly, and manage your health records in one secure place.</p>
              <Link to="/dashboard" className="inline-flex items-center gap-2 text-blue-600 font-semibold group-hover:gap-3 transition-all">
                Enter Portal <ArrowRight size={18} />
              </Link>
            </motion.div>

            {/* Doctor Portal Card */}
            <motion.div variants={itemVariants} className="group relative bg-white/60 backdrop-blur-xl rounded-3xl p-8 border border-white/40 shadow-xl shadow-slate-200/50 hover:-translate-y-2 transition-all duration-300">
              <div className="absolute inset-0 bg-gradient-to-br from-emerald-500/5 to-transparent rounded-3xl opacity-0 group-hover:opacity-100 transition-opacity" />
              <div className="w-16 h-16 rounded-2xl bg-emerald-100 text-emerald-600 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform shadow-inner">
                <Stethoscope size={32} />
              </div>
              <h3 className="text-2xl font-bold text-slate-800 mb-3">Doctor Portal</h3>
              <p className="text-slate-600 mb-8 leading-relaxed">Manage patient appointments seamlessly, access full medical histories, and conduct secure telemedicine calls.</p>
              <Link to="/doctor" className="inline-flex items-center gap-2 text-emerald-600 font-semibold group-hover:gap-3 transition-all">
                Enter Portal <ArrowRight size={18} />
              </Link>
            </motion.div>

            {/* Pharmacist Portal Card */}
            <motion.div variants={itemVariants} className="group relative bg-white/60 backdrop-blur-xl rounded-3xl p-8 border border-white/40 shadow-xl shadow-slate-200/50 hover:-translate-y-2 transition-all duration-300">
              <div className="absolute inset-0 bg-gradient-to-br from-purple-500/5 to-transparent rounded-3xl opacity-0 group-hover:opacity-100 transition-opacity" />
              <div className="w-16 h-16 rounded-2xl bg-purple-100 text-purple-600 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform shadow-inner">
                <Pill size={32} />
              </div>
              <h3 className="text-2xl font-bold text-slate-800 mb-3">Pharmacist Portal</h3>
              <p className="text-slate-600 mb-8 leading-relaxed">Validate incoming AI prescriptions instantly, manage drug inventory securely, and handle refill requests.</p>
              <Link to="/pharmacist" className="inline-flex items-center gap-2 text-purple-600 font-semibold group-hover:gap-3 transition-all">
                Enter Portal <ArrowRight size={18} />
              </Link>
            </motion.div>
          </motion.div>
        </div>
      </section>
    </div>
  );
};

export default HomePage;
