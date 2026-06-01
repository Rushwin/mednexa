import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';

const PharmacistPortal = () => {
  return (
    <div className="min-h-screen bg-slate-50 p-8">
      <div className="max-w-4xl mx-auto">
        <header className="flex justify-between items-center mb-8">
          <h1 className="text-3xl font-bold text-slate-800">Pharmacist Portal</h1>
          <Link to="/" className="flex items-center text-blue-600 hover:text-blue-800">
            <ArrowLeft size={20} className="mr-1" /> Back to Home
          </Link>
        </header>
        <div className="bg-white p-8 rounded-xl shadow-sm border border-slate-100">
          <p className="text-slate-600">Pharmacist features (Prescription Queue, Inventory) will be implemented here.</p>
        </div>
      </div>
    </div>
  );
};

export default PharmacistPortal;
