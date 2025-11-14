import React, { useState, useEffect } from 'react';
import type { CaseData, Answer } from '../types';
import { summarizeCase } from '../services/geminiService';
import Icon from './Icon';
import LoadingSpinner from './LoadingSpinner';

interface FinalRecordProps {
  caseData: CaseData;
  answers: Answer[];
  finalDiagnosis: string;
  onReset: () => void;
}

const FinalRecord: React.FC<FinalRecordProps> = ({ caseData, answers, finalDiagnosis, onReset }) => {
  const [summary, setSummary] = useState('');
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const generateSummary = async () => {
      const fullCase = `Case #${caseData.caseNumber}, Department: ${caseData.opd}. Chief Complaint: ${caseData.chiefComplaint}. Vitals: T:${caseData.vitals.temp}, HR:${caseData.vitals.hr}, BP:${caseData.vitals.bp}, RR:${caseData.vitals.rr}. Diagnostic Path: ${answers.map(a => `Q: ${a.question} A: ${a.answer}`).join('; ')}. Final Diagnosis: ${finalDiagnosis}.`;
      const result = await summarizeCase(fullCase);
      setSummary(result);
      setIsLoading(false);
    };
    generateSummary();
     // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="h-full flex flex-col justify-between max-w-2xl mx-auto w-full">
      <div>
        <h2 className="text-3xl md:text-4xl font-bold font-serif mb-2 text-text-charcoal">Case Complete</h2>
        <p className="text-text-charcoal-light mb-8 text-base md:text-lg">Record for <strong>{caseData.caseNumber}</strong> has been saved.</p>
        
        <div className="card p-6 my-4 border-l-4 border-accent-amber">
            <h3 className="font-serif font-semibold text-2xl text-text-charcoal mb-4 flex items-center gap-3">
                <Icon name="bolt" className="text-accent-amber" /> AI-Generated Summary
            </h3>
            {isLoading ? (
                <LoadingSpinner />
            ) : (
                <p className="text-text-charcoal-light animate-fade-in text-base md:text-lg leading-relaxed">{summary}</p>
            )}
        </div>
      </div>
      
      <div className="mt-auto pt-6">
        <button onClick={onReset} className="w-full py-4 rounded-xl text-lg md:text-xl font-bold bg-accent-teal text-white transition-all duration-300 ease-in-out shadow-soft transform hover:scale-105 hover:shadow-lg hover:brightness-110 active:scale-100">
          Start New Case
        </button>
      </div>
    </div>
  );
};

export default FinalRecord;
