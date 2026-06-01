import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Activity, Menu, X, User } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const Navbar = () => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const location = useLocation();

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 10);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const navLinks = [
    { name: 'Home', path: '/' },
    { name: 'Patient', path: '/dashboard' },
    { name: 'Doctor', path: '/doctor' },
    { name: 'Pharmacist', path: '/pharmacist' },
  ];

  return (
    <header className={`fixed top-0 w-full z-50 transition-all duration-300 ${
      isScrolled ? 'bg-white/80 backdrop-blur-md shadow-sm py-3' : 'bg-transparent py-5'
    }`}>
      <div className="container mx-auto px-6 lg:px-12 flex justify-between items-center">
        {/* Logo */}
        <Link to="/" className="flex items-center gap-2 group">
          <div className="bg-gradient-to-tr from-blue-600 to-sky-400 p-2 rounded-xl text-white shadow-lg shadow-blue-500/30 group-hover:scale-105 transition-transform">
            <Activity size={24} strokeWidth={2.5} />
          </div>
          <span className={`text-2xl font-bold tracking-tight ${isScrolled || location.pathname !== '/' ? 'text-slate-800' : 'text-slate-800 lg:text-white'}`}>
            MedNexa
          </span>
        </Link>

        {/* Desktop Navigation */}
        <nav className="hidden md:flex items-center gap-8">
          {navLinks.map((link) => (
            <Link 
              key={link.name} 
              to={link.path}
              className={`font-medium transition-colors hover:text-blue-600 relative ${
                location.pathname === link.path 
                  ? 'text-blue-600' 
                  : isScrolled || location.pathname !== '/' ? 'text-slate-600' : 'text-slate-600 lg:text-slate-200'
              }`}
            >
              {link.name}
              {location.pathname === link.path && (
                <motion.div 
                  layoutId="navbar-indicator"
                  className="absolute -bottom-1.5 left-0 right-0 h-0.5 bg-blue-600 rounded-full"
                />
              )}
            </Link>
          ))}
        </nav>

        {/* User Profile / CTA */}
        <div className="hidden md:flex items-center gap-4">
          <button className={`flex items-center gap-2 font-medium transition ${
            isScrolled || location.pathname !== '/' ? 'text-slate-600 hover:text-blue-600' : 'text-slate-800 lg:text-white lg:hover:text-blue-200'
          }`}>
            <User size={20} />
            <span>Sign In</span>
          </button>
          <Link to="/book-appointment" className="bg-blue-600 text-white px-5 py-2.5 rounded-full font-medium hover:bg-blue-700 shadow-md shadow-blue-600/20 transition-all hover:-translate-y-0.5">
            Book Now
          </Link>
        </div>

        {/* Mobile Menu Toggle */}
        <button 
          className="md:hidden p-2 text-slate-800"
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
        >
          {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>

      {/* Mobile Navigation */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div 
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="md:hidden bg-white border-t border-slate-100 overflow-hidden"
          >
            <div className="px-6 py-4 flex flex-col gap-4">
              {navLinks.map((link) => (
                <Link 
                  key={link.name} 
                  to={link.path}
                  onClick={() => setMobileMenuOpen(false)}
                  className={`font-medium py-2 ${location.pathname === link.path ? 'text-blue-600' : 'text-slate-600'}`}
                >
                  {link.name}
                </Link>
              ))}
              <div className="h-px bg-slate-100 my-2"></div>
              <button className="flex items-center gap-2 font-medium text-slate-600 py-2">
                <User size={20} /> Sign In
              </button>
              <Link to="/book-appointment" onClick={() => setMobileMenuOpen(false)} className="bg-blue-600 text-white text-center px-5 py-3 rounded-xl font-medium mt-2">
                Book Appointment
              </Link>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
};

export default Navbar;
