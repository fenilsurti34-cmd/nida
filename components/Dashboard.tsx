import React, { useState } from 'react';
import type { CaseData, FullCaseState } from '../types';

interface DashboardProps {
  onStart: (data: CaseData) => void;
  pastCases: FullCaseState[];
  onLoadCase: (caseToLoad: FullCaseState) => void;
}

const OPD_CHOICES = ['Medicine', 'Paediatrics', 'Surgery', 'Gyn/Obs'];

const Dashboard: React.FC<DashboardProps> = ({ onStart, pastCases, onLoadCase }) => {
  const [opd, setOpd] = useState('Medicine');
  const [vitals, setVitals] = useState({ temp: '', hr: '', bp: '', rr: '' });
  const [chiefComplaint, setChiefComplaint] = useState('');

  const handleStart = () => {
    if (!chiefComplaint.trim()) {
        alert("Please enter the chief complaint.");
        return;
    }
    
    const caseNumber = `${opd.substring(0, 3).toUpperCase()}-${Date.now().toString().slice(-6)}`;
    onStart({ opd, caseNumber, vitals, chiefComplaint });
  };

  const handleVitalsChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setVitals(prev => ({ ...prev, [name]: value }));
  };

  return (
    <div className="flex flex-col space-y-8 max-w-2xl mx-auto">
      <header>
        <h1 className="text-4xl sm:text-5xl font-serif text-text-charcoal">NIDANA</h1>
        <h2 className="text-lg font-sans font-medium text-accent-amber tracking-widest mt-1">by JUPITER</h2>
      </header>

      {/* New Case Card */}
      <div className="card p-6 animate-fade-in-up">
        <h3 className="font-serif text-2xl font-semibold text-text-charcoal mb-4">Create New Case</h3>
        
        <div className="mb-6">
          <h4 className="font-sans text-sm font-semibold text-text-charcoal-light tracking-wider uppercase mb-3">1. Select OPD</h4>
          <div className="flex flex-wrap items-center gap-3">
            {OPD_CHOICES.map(choice => (
              <button
                key={choice}
                onClick={() => setOpd(choice)}
                className={`px-5 py-2 rounded-full text-md font-semibold transition-all duration-200 transform
                  ${opd === choice
                    ? 'bg-accent-teal text-white shadow-soft scale-105'
                    : 'bg-bg-alabaster text-text-charcoal-light hover:bg-white hover:scale-105'
                  }`}
              >
                {choice}
              </button>
            ))}
          </div>
        </div>
        
        <div className="mb-6">
          <h4 className="font-sans text-sm font-semibold text-text-charcoal-light tracking-wider uppercase mb-3">2. Enter Vitals (Optional)</h4>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <input name="temp" value={vitals.temp} onChange={handleVitalsChange} placeholder="Temp (°C)" className="w-full input-styled p-3" />
            <input name="hr" value={vitals.hr} onChange={handleVitalsChange} placeholder="Heart Rate" className="w-full input-styled p-3" />
            <input name="bp" value={vitals.bp} onChange={handleVitalsChange} placeholder="Blood Pressure" className="w-full input-styled p-3" />
            <input name="rr" value={vitals.rr} onChange={handleVitalsChange} placeholder="Resp. Rate" className="w-full input-styled p-3" />
          </div>
        </div>

        <div className="mb-6">
          <h4 className="font-sans text-sm font-semibold text-text-charcoal-light tracking-wider uppercase mb-3">3. Chief Complaint</h4>
           <textarea
             value={chiefComplaint}
             onChange={(e) => setChiefComplaint(e.target.value)}
             placeholder="e.g., Fever with chills for 3 days, or sharp pain in upper right abdomen..."
             className="w-full p-3 input-styled"
             rows={3}
           />
        </div>

        <button
          onClick={handleStart}
          className="w-full py-4 mt-2 rounded-xl text-lg font-semibold transition-all duration-300 ease-in-out bg-accent-teal text-white shadow-soft transform hover:scale-105 hover:shadow-lg hover:brightness-110 active:scale-100"
        >
          Start Diagnostic Engine
        </button>
      </div>

      {/* Past Cases Section */}
      {pastCases.length > 0 && (
        <div className="animate-fade-in-up" style={{ animationDelay: '100ms' }}>
          <h3 className="font-serif text-2xl font-semibold text-text-charcoal mb-4">Continue Past Case</h3>
          <div className="space-y-3 max-h-[40vh] overflow-y-auto pr-2 -mr-4">
            {pastCases.map(c => (
              <div key={c.caseData.caseNumber} className="card p-4 flex justify-between items-center transition-shadow hover:shadow-md">
                <div>
                  <p className="font-bold text-text-charcoal">{c.caseData.caseNumber}</p>
                  <p className="text-sm text-text-charcoal-light">{c.caseData.chiefComplaint}</p>
                  <p className={`text-xs font-semibold uppercase tracking-wider mt-1 ${c.status === 'completed' ? 'text-action-yes' : 'text-accent-amber'}`}>
                    {c.status}
                  </p>
                </div>
                <button 
                  onClick={() => onLoadCase(c)}
                  className="px-4 py-2 rounded-lg text-sm font-semibold transition bg-bg-alabaster text-text-charcoal-light hover:bg-white hover:scale-105 shadow-sm hover:shadow-soft"
                >
                  Load
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default Dashboard;
