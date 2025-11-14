import React, { useState, useCallback, useEffect } from 'react';
import Dashboard from './components/Dashboard';
import QuestionEngine from './components/QuestionEngine';
import Diagnosis from './components/Diagnosis';
import Investigation from './components/Investigation';
import FinalRecord from './components/FinalRecord';
import CaseTimeline from './components/CaseTimeline';
import Icon from './components/Icon';
import type { Screen, CaseData, Answer, DiagnosisResult, FullCaseState } from './types';
import { getPastCases, saveOrUpdateCase } from './services/caseService';
import { getInvestigationSuggestions } from './services/geminiService';


const App: React.FC = () => {
  const [screen, setScreen] = useState<Screen>('dashboard');
  const [caseData, setCaseData] = useState<CaseData | null>(null);
  const [answers, setAnswers] = useState<Answer[]>([]);
  const [diagnosis, setDiagnosis] = useState<DiagnosisResult[] | null>(null);
  const [investigationSuggestions, setInvestigationSuggestions] = useState<{firstLine: string[], secondLine: string[]} | null>(null);
  const [finalDiagnosis, setFinalDiagnosis] = useState<string | null>(null);
  const [isTimelineVisible, setIsTimelineVisible] = useState(false);
  const [pastCases, setPastCases] = useState<FullCaseState[]>([]);

  useEffect(() => {
    setPastCases(getPastCases());
  }, []);

  const handleStart = useCallback((data: CaseData) => {
    setCaseData(data);
    setAnswers([]);
    setDiagnosis(null);
    setInvestigationSuggestions(null);
    setFinalDiagnosis(null);
    setScreen('engine');
  }, []);

  const handleDiagnosisComplete = useCallback(async (finalDiagnosis: DiagnosisResult[], allAnswers: Answer[]) => {
    setDiagnosis(finalDiagnosis);
    setAnswers(allAnswers);

    if (caseData) {
        const topThree = finalDiagnosis.slice(0, 3).map(d => `${d.name} (${d.likelihood}%)`).join(', ');
        const caseSummary = `Top differential diagnoses are: ${topThree}. Case details: Chief Complaint: ${caseData.chiefComplaint}. Q&A Path: ${allAnswers.map(a => a.question + " -> " + a.answer).join('; ')}`;
        const suggestions = await getInvestigationSuggestions(caseSummary);
        setInvestigationSuggestions(suggestions);

        const currentCaseState: FullCaseState = {
            caseData,
            answers: allAnswers,
            diagnosis: finalDiagnosis,
            investigationSuggestions: suggestions,
            finalDiagnosis: null,
            status: 'in-progress',
            lastUpdated: Date.now()
        };
        saveOrUpdateCase(currentCaseState);
        setPastCases(getPastCases()); 
    }

    setScreen('diagnosis');
  }, [caseData]);
  
  const handleProceedToInvestigation = useCallback(() => {
    setScreen('investigation');
  }, []);

  const handleSaveAndExit = useCallback(() => {
    // Case is saved in handleDiagnosisComplete. We just need to return to the dashboard
    // to potentially load another case or resume this one later.
    setScreen('dashboard');
  }, []);

  const handleConfirmation = useCallback((confirmedDiagnosis: string) => {
    setFinalDiagnosis(confirmedDiagnosis);
    if (caseData && answers && diagnosis) {
        const currentCaseState: FullCaseState = {
           caseData,
           answers,
           diagnosis,
           investigationSuggestions,
           finalDiagnosis: confirmedDiagnosis,
           status: 'completed',
           lastUpdated: Date.now()
       };
       saveOrUpdateCase(currentCaseState);
       setPastCases(getPastCases());
   }
    setScreen('record');
  }, [caseData, answers, diagnosis, investigationSuggestions]);

  const handleReset = useCallback(() => {
      setCaseData(null);
      setAnswers([]);
      setDiagnosis(null);
      setInvestigationSuggestions(null);
      setFinalDiagnosis(null);
      setIsTimelineVisible(false);
      setScreen('dashboard');
  }, []);

  const handleLoadCase = useCallback((caseToLoad: FullCaseState) => {
    setCaseData(caseToLoad.caseData);
    setAnswers(caseToLoad.answers);
    setDiagnosis(caseToLoad.diagnosis);
    setInvestigationSuggestions(caseToLoad.investigationSuggestions);
    setFinalDiagnosis(caseToLoad.finalDiagnosis);

    if (caseToLoad.status === 'completed') {
        setScreen('record');
    } else if (caseToLoad.diagnosis) {
        setScreen('diagnosis');
    } else {
        setScreen('engine');
    }
  }, []);

  const renderInquiryArea = () => {
    const key = `${screen}-${(caseData?.caseNumber || 'new')}`;
    return (
        <div key={key} className="animate-fade-in h-full w-full">
        {(() => {
            switch (screen) {
            case 'dashboard':
                return <Dashboard 
                            onStart={handleStart} 
                            pastCases={pastCases} 
                            onLoadCase={handleLoadCase}
                        />;
            case 'engine':
                return <QuestionEngine 
                          caseData={caseData!} 
                          onComplete={handleDiagnosisComplete}
                        />;
            case 'diagnosis':
                return <Diagnosis 
                            diagnosisResults={diagnosis!} 
                            investigationSuggestions={investigationSuggestions}
                            onProceed={handleProceedToInvestigation} 
                            onSaveAndExit={handleSaveAndExit}
                        />;
            case 'investigation':
                return <Investigation 
                            initialDiagnosis={diagnosis![0].name} 
                            onConfirm={handleConfirmation}
                            investigationSuggestions={investigationSuggestions}
                            caseData={caseData!}
                            answers={answers}
                        />;
            case 'record':
                return <FinalRecord caseData={caseData!} answers={answers} finalDiagnosis={finalDiagnosis!} onReset={handleReset} />;
            default:
                return <Dashboard 
                            onStart={handleStart} 
                            pastCases={pastCases} 
                            onLoadCase={handleLoadCase}
                        />;
            }
        })()}
        </div>
    );
  };

  return (
    <div className="min-h-screen font-sans flex items-center justify-center p-2 sm:p-4 md:p-8">
      <div className="w-full max-w-7xl h-[95vh] md:h-[90vh] max-h-[950px] main-container flex flex-col relative">
        <main className="w-full flex-grow overflow-hidden">
             <div className="h-full p-4 md:p-8 overflow-y-auto">
                {renderInquiryArea()}
            </div>
        </main>
        
        {caseData && (
            <button
                onClick={() => setIsTimelineVisible(true)}
                className="absolute bottom-4 right-4 z-10 w-14 h-14 bg-accent-teal rounded-full text-white shadow-lg flex items-center justify-center transform transition-transform hover:scale-110 active:scale-100"
                aria-label="Show Case Timeline"
            >
                <Icon name="history" className="w-7 h-7" />
            </button>
        )}

        {isTimelineVisible && (
            <div 
                className="absolute inset-0 bg-black/30 backdrop-blur-sm z-20 flex items-center justify-center animate-fade-in"
                onClick={() => setIsTimelineVisible(false)}
            >
                <div 
                    className="bg-bg-alabaster rounded-2xl shadow-lg w-11/12 max-w-md h-5/6 flex flex-col p-4 sm:p-6 relative animate-fade-in-up"
                    onClick={e => e.stopPropagation()}
                >
                    <button
                        onClick={() => setIsTimelineVisible(false)}
                        className="absolute top-3 right-3 z-10 w-8 h-8 flex items-center justify-center rounded-full bg-bg-parchment hover:bg-white transition-colors text-text-charcoal-light"
                        aria-label="Close Timeline"
                    >
                        <Icon name="close" className="w-5 h-5" />
                    </button>
                    <CaseTimeline 
                        caseData={caseData}
                        answers={answers}
                        diagnosis={diagnosis}
                        finalDiagnosis={finalDiagnosis}
                    />
                </div>
            </div>
        )}

      </div>
    </div>
  );
};

export default App;
