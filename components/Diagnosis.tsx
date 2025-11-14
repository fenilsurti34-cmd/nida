import React, { useState, useEffect } from 'react';
import type { DiagnosisResult } from '../types';
import { getLatestInfo, performDeepAnalysis } from '../services/geminiService';
import LoadingSpinner from './LoadingSpinner';
import Icon from './Icon';
import { triggerHaptic } from '../utils/haptics';

interface DiagnosisProps {
  diagnosisResults: DiagnosisResult[];
  investigationSuggestions: {firstLine: string[], secondLine: string[]} | null;
  onProceed: () => void;
  onSaveAndExit: () => void;
}

const Diagnosis: React.FC<DiagnosisProps> = ({ diagnosisResults, investigationSuggestions, onProceed, onSaveAndExit }) => {
  const [isLoading, setIsLoading] = useState(false);
  const [aiResponse, setAiResponse] = useState<string | null>(null);
  const [sources, setSources] = useState<any[]>([]);
  const [visibleResults, setVisibleResults] = useState<DiagnosisResult[]>([]);
  
  useEffect(() => {
    triggerHaptic('success');
    const results = [...diagnosisResults].sort((a,b) => b.likelihood - a.likelihood);
    setVisibleResults([]);
    const timer = setTimeout(() => {
        setVisibleResults(results);
    }, 50);

    return () => clearTimeout(timer);
  }, [diagnosisResults]);

  const topDiagnosis = diagnosisResults[0];

  const handleGetLatestInfo = async () => {
    setIsLoading(true);
    setAiResponse(null);
    setSources([]);
    const { text, sources: newSources } = await getLatestInfo(topDiagnosis.name);
    setAiResponse(text);
    setSources(newSources);
    setIsLoading(false);
  };

  const handleDeepAnalysis = async () => {
    setIsLoading(true);
    setAiResponse(null);
    setSources([]);
    // Deep analysis is a general function, so we won't pass specific case data here.
    // A more advanced implementation might build a summary to pass.
    const result = await performDeepAnalysis(`A case with top differential diagnosis of ${topDiagnosis.name}.`);
    setAiResponse(result);
    setIsLoading(false);
  };
  
  return (
    <div className="h-full flex flex-col max-w-2xl mx-auto w-full">
      <h2 className="text-3xl md:text-4xl font-bold font-serif mb-6 text-text-charcoal">Differential Diagnosis</h2>
      
      <div className="card p-6 mb-8">
        {visibleResults.map((result, index) => (
          <div 
            key={index} 
            className="flex items-center gap-4 py-2 animate-fade-in-up"
            style={{ animationDelay: `${index * 100}ms` }}
          >
            <div className={`w-3 h-3 rounded-full ${index === 0 ? 'bg-accent-amber' : 'border-2 border-accent-teal/50'}`}></div>
            <div className='flex-1'>
                <span className={`
                  ${index === 0 ? 'text-xl font-semibold text-text-charcoal' : 'text-lg text-text-charcoal-light'}`
                }>
                 {index + 1}. {result.name}
                </span>
            </div>
             <span className={`font-semibold ${index === 0 ? 'text-accent-amber' : 'text-text-charcoal-light'}`}>{result.likelihood}%</span>
          </div>
        ))}
      </div>

      <div className="card p-6 mb-6">
        <h3 className="font-serif font-semibold text-xl text-text-charcoal mb-4">Suggested Investigations</h3>
        {!investigationSuggestions ? <LoadingSpinner/> : (
          <div className="space-y-4 animate-fade-in">
            {investigationSuggestions?.firstLine && investigationSuggestions.firstLine.length > 0 && (
                <div>
                    <h4 className="text-sm font-semibold text-text-charcoal-light tracking-wider uppercase">First-Line</h4>
                    <ul className="list-disc pl-5 mt-1 text-text-charcoal space-y-1">
                        {investigationSuggestions.firstLine.map((item, i) => <li key={`fl-${i}`}>{item}</li>)}
                    </ul>
                </div>
            )}
            {investigationSuggestions?.secondLine && investigationSuggestions.secondLine.length > 0 && (
                <div>
                    <h4 className="text-sm font-semibold text-text-charcoal-light tracking-wider uppercase mt-3">Confirmatory / Second-Line</h4>
                     <ul className="list-disc pl-5 mt-1 text-text-charcoal space-y-1">
                        {investigationSuggestions.secondLine.map((item, i) => <li key={`sl-${i}`}>{item}</li>)}
                    </ul>
                </div>
            )}
          </div>
        )}
      </div>

      <div className="mt-auto space-y-4">
        <div className="card p-4">
          <h3 className="font-serif font-semibold text-lg text-text-charcoal mb-3 flex items-center gap-2">
            <Icon name="spark" /> AI Insights
          </h3>
          <div className="flex flex-col sm:flex-row gap-3">
            <button onClick={handleGetLatestInfo} disabled={isLoading} className="flex-1 py-2.5 px-3 rounded-lg transition disabled:opacity-50 flex items-center justify-center gap-2 bg-bg-alabaster text-text-charcoal-light hover:bg-white font-semibold">
              <Icon name="google" /> Get Latest Info
            </button>
            <button onClick={handleDeepAnalysis} disabled={isLoading} className="flex-1 py-2.5 px-3 rounded-lg transition disabled:opacity-50 flex items-center justify-center gap-2 bg-bg-alabaster text-text-charcoal-light hover:bg-white font-semibold">
              <Icon name="network_intelligence" /> Deep Analysis
            </button>
          </div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <button
                onClick={onSaveAndExit}
                className="w-full py-3 rounded-xl text-lg font-semibold transition-all duration-300 ease-in-out bg-bg-parchment text-text-charcoal-light shadow-soft transform hover:scale-105 hover:shadow-lg active:scale-100"
            >
                Save & Advise Investigations
            </button>
            <button
                onClick={onProceed}
                className="w-full py-4 rounded-xl text-lg font-semibold transition-all duration-300 ease-in-out bg-accent-teal text-white shadow-soft transform hover:scale-105 hover:shadow-lg hover:brightness-110 active:scale-100"
            >
                Proceed to Investigation
            </button>
        </div>
      </div>
      
      {isLoading && <div className="mt-4"><LoadingSpinner /></div>}
      
      {aiResponse && (
        <div className="card p-4 animate-fade-in-up text-sm overflow-y-auto mt-4 flex-1">
          <h4 className="font-bold text-accent-amber">AI Response:</h4>
          <p className="whitespace-pre-wrap text-text-charcoal-light">{aiResponse}</p>
          {sources.length > 0 && (
             <div>
                <h5 className="font-semibold mt-4 text-text-charcoal">Sources:</h5>
                <ul className="list-disc pl-5">
                    {sources.map((source, idx) => (
                        <li key={idx}><a href={source.web.uri} target="_blank" rel="noopener noreferrer" className="text-accent-teal hover:underline">{source.web.title}</a></li>
                    ))}
                </ul>
             </div>
          )}
        </div>
      )}
    </div>
  );
};

export default Diagnosis;
