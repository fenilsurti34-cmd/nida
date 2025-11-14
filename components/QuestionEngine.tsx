import React, { useState, useEffect, useRef } from 'react';
import type { CaseData, DiagnosisResult, Answer } from '../types';
import { getQuestionSet, getDifferentialDiagnosis } from '../services/geminiService';
import { triggerHaptic } from '../utils/haptics';
import LoadingSpinner from './LoadingSpinner';

interface QuestionEngineProps {
  caseData: CaseData;
  onComplete: (diagnosis: DiagnosisResult[], answers: Answer[]) => void;
}

const QuestionEngine: React.FC<QuestionEngineProps> = ({ caseData, onComplete }) => {
  const [history, setHistory] = useState<Answer[]>([]);
  const [currentQuestions, setCurrentQuestions] = useState<Array<{ question: string; options: string[] }>>([]);
  const [currentPageAnswers, setCurrentPageAnswers] = useState<Record<string, string>>({});
  const [isLoading, setIsLoading] = useState(true);
  const [pageNumber, setPageNumber] = useState(1);
  const scrollRef = useRef<HTMLDivElement>(null);

  const fetchQuestionSet = async (currentHistory: Answer[], currentPage: number) => {
    setIsLoading(true);
    triggerHaptic('light');

    // Hard client-side limit in case the AI doesn't comply.
    if (currentPage > 3) {
      console.log("Client-side page limit reached. Forcing diagnosis.");
      setIsLoading(true);
      const finalDiagnosis = await getDifferentialDiagnosis(caseData.chiefComplaint, currentHistory);
      onComplete(finalDiagnosis, currentHistory);
      return;
    }
    
    const result = await getQuestionSet(caseData.chiefComplaint, currentHistory, currentPage);
    
    if (result.isDone || result.questions.length === 0) {
      setIsLoading(true);
      const finalDiagnosis = await getDifferentialDiagnosis(caseData.chiefComplaint, currentHistory);
      onComplete(finalDiagnosis, currentHistory);
    } else {
      setCurrentQuestions(result.questions);
      setCurrentPageAnswers({}); // Reset for new page
      setIsLoading(false);
    }
  };

  useEffect(() => {
    // Start the engine on initial mount with page 1
    fetchQuestionSet([], 1);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [caseData]);
  
  useEffect(() => {
    if (scrollRef.current) {
        scrollRef.current.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, [pageNumber]);

  const handleSelectAnswer = (question: string, answer: string) => {
    setCurrentPageAnswers(prev => ({ ...prev, [question]: answer }));
    triggerHaptic('light');
  };
  
  const handleSubmitAnswers = () => {
    if (Object.keys(currentPageAnswers).length !== currentQuestions.length) return;

    const newAnswersForHistory: Answer[] = currentQuestions.map(q => ({
        question: q.question,
        answer: currentPageAnswers[q.question]
    }));
    
    const newHistory = [...history, ...newAnswersForHistory];
    setHistory(newHistory);

    const nextPage = pageNumber + 1;
    setPageNumber(nextPage);
    fetchQuestionSet(newHistory, nextPage);
  };

  const allQuestionsAnswered = currentQuestions.length > 0 && Object.keys(currentPageAnswers).length === currentQuestions.length;

  return (
    <div className="h-full flex flex-col max-w-2xl mx-auto w-full">
        <header className="flex-shrink-0">
            <h2 className="text-3xl md:text-4xl font-bold font-serif mb-2 text-text-charcoal">Diagnostic Inquiry <span className="text-2xl text-accent-teal/80 font-sans">- Page {pageNumber}</span></h2>
            <p className="text-text-charcoal-light mb-8 text-base md:text-lg">Please answer all questions on this page to proceed.</p>
        </header>

        <div className="flex-grow overflow-y-auto pr-4 -mr-4" ref={scrollRef}>
            {isLoading ? (
                 <div className="pt-8">
                    <LoadingSpinner />
                 </div>
            ) : (
                <div className="space-y-6 animate-fade-in">
                    {currentQuestions.map((q, index) => (
                        <div key={q.question} className="card p-6 animate-fade-in-up" style={{ animationDelay: `${index * 80}ms` }}>
                            <h3 className="text-xl font-serif font-semibold text-text-charcoal mb-4">{index + 1}. {q.question}</h3>
                            <div className="flex flex-wrap gap-3">
                                {q.options.map(opt => (
                                    <button
                                        key={opt}
                                        onClick={() => handleSelectAnswer(q.question, opt)}
                                        className={`px-5 py-2.5 rounded-lg text-md font-semibold transition-all duration-200 transform
                                          ${currentPageAnswers[q.question] === opt
                                            ? 'bg-accent-teal text-white shadow-soft scale-105'
                                            : 'bg-bg-alabaster text-text-charcoal-light hover:bg-white hover:scale-105'
                                          }`}
                                    >
                                        {opt}
                                    </button>
                                ))}
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
        
        {!isLoading && currentQuestions.length > 0 && (
            <div className="flex-shrink-0 pt-6">
                <button
                    onClick={handleSubmitAnswers}
                    disabled={!allQuestionsAnswered}
                    className="w-full py-4 rounded-xl text-lg font-semibold transition-all duration-300 ease-in-out bg-accent-teal text-white shadow-soft transform hover:scale-105 hover:shadow-lg hover:brightness-110 active:scale-100 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100"
                >
                    {pageNumber >= 3 ? "Submit & Get Diagnosis" : "Submit & Continue Inquiry"}
                </button>
            </div>
        )}
    </div>
  );
};

export default QuestionEngine;