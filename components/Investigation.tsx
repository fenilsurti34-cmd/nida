import React, { useState } from 'react';
import { reEvaluateDiagnosis } from '../services/geminiService';
import type { CaseData, Answer } from '../types';
import LoadingSpinner from './LoadingSpinner';
import Icon from './Icon';
import { triggerHaptic } from '../utils/haptics';

interface InvestigationProps {
    initialDiagnosis: string;
    onConfirm: (finalDiagnosis: string) => void;
    investigationSuggestions: {firstLine: string[], secondLine: string[]} | null;
    caseData: CaseData;
    answers: Answer[];
}

interface ReportFinding {
    file: File | null;
    preview: string | null;
    keyFindings: string;
}

const Investigation: React.FC<InvestigationProps> = ({ initialDiagnosis, onConfirm, investigationSuggestions, caseData, answers }) => {
    const [selectedTests, setSelectedTests] = useState<string[]>([]);
    const [findings, setFindings] = useState<Record<string, ReportFinding>>({});
    const [isLoading, setIsLoading] = useState(false);
    const [finalDiagnosis, setFinalDiagnosis] = useState<string>('');
    
    const handleSelectTest = (test: string) => {
        triggerHaptic('light');
        setSelectedTests(prev => {
            if (prev.includes(test)) {
                return prev.filter(t => t !== test);
            } else {
                if (!findings[test]) {
                    setFindings(fPrev => ({
                        ...fPrev,
                        [test]: { file: null, preview: null, keyFindings: '' }
                    }));
                }
                return [...prev, test];
            }
        });
    };

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>, testName: string) => {
        const file = e.target.files?.[0];
        if (file) {
            const reader = new FileReader();
            reader.onloadend = () => {
                setFindings(prev => ({
                    ...prev,
                    [testName]: { ...prev[testName], file, preview: reader.result as string }
                }));
            };
            reader.readAsDataURL(file);
        }
    };
    
    const handleFindingsChange = (e: React.ChangeEvent<HTMLTextAreaElement>, testName: string) => {
        const { value } = e.target;
        setFindings(prev => ({
            ...prev,
            [testName]: { ...prev[testName], keyFindings: value }
        }));
    };
    
    const handleAnalyze = async () => {
        const reportsToAnalyze = selectedTests
            .filter(test => findings[test]?.file || findings[test]?.keyFindings)
            .map(test => ({
                testName: test,
                keyFindings: findings[test].keyFindings,
                reportImage: findings[test].file,
            }));

        if (reportsToAnalyze.length === 0) {
            alert('Please upload a report or enter key findings for at least one selected investigation.');
            return;
        }

        setIsLoading(true);
        triggerHaptic('light');
        const caseSummary = `Chief Complaint: ${caseData.chiefComplaint}. Vitals: ${JSON.stringify(caseData.vitals)}. Q&A Path: ${answers.map(a => `${a.question} -> ${a.answer}`).join(', ')}`;
        
        const result = await reEvaluateDiagnosis(
            initialDiagnosis,
            caseSummary,
            reportsToAnalyze
        );
        
        setFinalDiagnosis(result);
        setIsLoading(false);
        triggerHaptic('success');
    };

    const isAnalyzable = selectedTests.some(test => findings[test]?.file || findings[test]?.keyFindings);

    const InvestigationList: React.FC<{title: string, tests: string[]}> = ({title, tests}) => (
         <div>
            <h4 className="text-sm font-semibold text-text-charcoal-light tracking-wider uppercase">{title}</h4>
            <div className="flex flex-wrap gap-3 mt-2">
                {tests.map(test => (
                    <button
                        key={test}
                        onClick={() => handleSelectTest(test)}
                        className={`px-4 py-2.5 rounded-lg text-md font-semibold transition-all duration-200 transform
                            ${selectedTests.includes(test)
                                ? 'bg-accent-teal text-white shadow-soft scale-105'
                                : 'bg-bg-alabaster text-text-charcoal-light hover:bg-white hover:scale-105'
                            }`}
                    >
                        {test}
                    </button>
                ))}
            </div>
        </div>
    );

    return (
        <div className="h-full flex flex-col max-w-2xl mx-auto w-full">
            <div>
                <h2 className="text-3xl md:text-4xl font-bold font-serif mb-2 text-text-charcoal">Investigation</h2>
                <p className="text-text-charcoal-light mb-6 text-base md:text-lg">Select investigations, upload findings, and finalize the diagnosis.</p>
            </div>

            <div className="flex-grow overflow-y-auto pr-4 -mr-4 pb-4">
                <div className="card p-6 space-y-4 mb-6">
                    {!investigationSuggestions ? <LoadingSpinner /> : (
                        <>
                            {investigationSuggestions.firstLine.length > 0 && <InvestigationList title="First-Line Investigations" tests={investigationSuggestions.firstLine} />}
                            {investigationSuggestions.secondLine.length > 0 && <InvestigationList title="Confirmatory / Second-Line" tests={investigationSuggestions.secondLine} />}
                        </>
                    )}
                </div>

                {selectedTests.length > 0 && (
                    <div className="space-y-4">
                        <h3 className="font-serif font-semibold text-xl text-text-charcoal">Selected Investigation Details</h3>
                        {selectedTests.map((test, index) => (
                            <div key={test} className="card p-6 animate-fade-in-up" style={{ animationDelay: `${index * 80}ms` }}>
                                <h4 className="font-serif font-semibold text-lg text-text-charcoal mb-4 flex items-center justify-between">
                                    <span className="flex items-center gap-2"><Icon name="document_scanner" /> {test}</span>
                                    <button onClick={() => handleSelectTest(test)} className="text-action-no hover:opacity-75 transition-opacity">
                                        <Icon name="close" className="w-5 h-5"/>
                                    </button>
                                </h4>
                                
                                <input type="file" id={`report-upload-${test}`} accept="image/*" onChange={(e) => handleFileChange(e, test)} className="hidden" />
                                <label htmlFor={`report-upload-${test}`} className="w-full cursor-pointer border-2 border-dashed border-accent-teal/30 p-4 rounded-lg text-center block text-text-charcoal-light font-semibold hover:border-accent-teal hover:text-accent-teal transition-colors">
                                    {findings[test]?.file ? `Selected: ${findings[test].file!.name}` : 'Tap to Upload Report Photo'}
                                </label>
                                {findings[test]?.preview && <img src={findings[test].preview!} alt="Report Preview" className="mt-4 rounded-lg max-h-40 mx-auto border border-accent-teal/20" />}
                                
                                <div className="mt-4">
                                   <label htmlFor={`key-findings-${test}`} className="block text-sm font-medium text-text-charcoal-light mb-1">Or Enter Key Findings</label>
                                   <textarea
                                     id={`key-findings-${test}`}
                                     value={findings[test]?.keyFindings || ''}
                                     onChange={(e) => handleFindingsChange(e, test)}
                                     placeholder="e.g., WBC: 18,000/cumm, Neutrophils: 85%..."
                                     className="w-full p-3 input-styled"
                                     rows={3}
                                   />
                                </div>
                            </div>
                        ))}
                    </div>
                )}

                {selectedTests.length > 0 && (
                    <div className="mt-6">
                        <button onClick={handleAnalyze} disabled={isLoading || !isAnalyzable} className="w-full py-3 px-3 rounded-lg disabled:opacity-50 flex items-center justify-center gap-2 bg-accent-teal/10 text-accent-teal hover:bg-accent-teal/20 font-semibold transition-colors">
                            {isLoading ? 'Analyzing...' : <> <Icon name="spark"/> Analyze & Finalize Diagnosis </>}
                        </button>
                    </div>
                )}

                {isLoading && <div className="mt-4"><LoadingSpinner /></div>}
            
                {finalDiagnosis && !isLoading && (
                     <div className="mt-6 card p-6 bg-amber-50 border-l-4 border-accent-amber animate-fade-in-up">
                        <h3 className="font-serif font-semibold text-xl text-text-charcoal mb-2">Final Diagnosis from AI</h3>
                        <p className="text-2xl font-bold font-serif text-accent-amber">{finalDiagnosis}</p>
                    </div>
                )}
            </div>

            <div className="flex-shrink-0 pt-6">
                <button 
                    onClick={() => onConfirm(finalDiagnosis || initialDiagnosis)} 
                    disabled={!finalDiagnosis}
                    className="w-full py-4 rounded-xl text-lg md:text-xl font-bold bg-action-yes text-white transition-all duration-300 ease-in-out shadow-soft transform hover:scale-105 hover:shadow-lg hover:brightness-110 active:scale-100 disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:scale-100"
                >
                    Confirm Diagnosis: {finalDiagnosis || '...'}
                </button>
            </div>
        </div>
    );
};

export default Investigation;
