import React from 'react';
import Navbar from './Navbar';
import { useLocation } from 'react-router-dom';

const AppLayout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const location = useLocation();
  const isHome = location.pathname === '/';

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-900 selection:bg-blue-200 selection:text-blue-900 overflow-x-hidden relative">
      {/* Global Background Mesh Gradient (Subtle) */}
      <div className="fixed inset-0 z-0 pointer-events-none overflow-hidden">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] rounded-full bg-blue-400/10 blur-[100px]" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] rounded-full bg-emerald-400/10 blur-[100px]" />
      </div>

      <Navbar />
      
      <main className={`relative z-10 ${isHome ? '' : 'pt-28 pb-12 px-4 md:px-8 max-w-7xl mx-auto'}`}>
        {children}
      </main>
    </div>
  );
};

export default AppLayout;
