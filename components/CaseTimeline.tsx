import React, { useEffect, useRef } from 'react';
import type { CaseData, Answer, DiagnosisResult } from '../types';
import Icon from './Icon';

interface TimelineEntryProps {
    title: string;
    children: React.ReactNode;
}

const TimelineEntry: React.FC<TimelineEntryProps> = ({ title, children }) => (
    <div className="relative pl-8 pb-8 animate-unfurl">
        <div className="absolute left-0 top-1">
            <span className="h-5 w-5 flex items-center justify-center text-accent-teal">
               <Icon name='spark' className="w-4 h-4" />
            </span>
        </div>
        <h3 className="text-sm font-semibold text-text-charcoal-light tracking-wider uppercase">{title}</h3>
        <div className="text-md text-text-charcoal mt-1">
            {children}
        </div>
    </div>
);

interface CaseTimelineProps {
    caseData: CaseData | null;
    answers: Answer[];
    diagnosis: DiagnosisResult[] | null;
    finalDiagnosis: string | null;
}

const CaseTimeline: React.FC<CaseTimelineProps> = ({ caseData, answers, diagnosis, finalDiagnosis }) => {
    const scrollRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (scrollRef.current) {
            scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
        }
    }, [answers, diagnosis, finalDiagnosis]);

    if (!caseData) {
        return (
            <div className="flex flex-col items-center justify-center h-full text-center p-4">
                <Icon name="document_scanner" className="w-16 h-16 text-text-charcoal opacity-20 mb-4" />
                <h2 className="text-xl md:text-2xl font-bold font-serif text-text-charcoal">Case Timeline</h2>
                <div className="text-text-charcoal-light mt-2 animate-pulse">
                    Awaiting case generation...
                </div>
            </div>
        );
    }
    
    const entries = [];
    if (caseData) {
        entries.push({ title: "Case Started", content: <p className='font-semibold'>{caseData.caseNumber} ({caseData.opd})</p> });
        entries.push({ title: "Vitals Recorded", content: <p>T:{caseData.vitals.temp} &bull; HR:{caseData.vitals.hr} &bull; BP:{caseData.vitals.bp} &bull; RR:{caseData.vitals.rr}</p> });
    }
    if (caseData?.chiefComplaint) {
        entries.push({ title: "Chief Complaint", content: <p className='font-semibold'>{caseData.chiefComplaint}</p> });
    }
    answers.forEach((ans, index) => {
        const questionTitle = ans.question;
        entries.push({ 
            title: `Q${index + 1}: ${questionTitle}`,
            content: <p className='font-semibold text-md text-accent-teal'>&rarr; {ans.answer}</p> 
        });
    });
    if (diagnosis) {
         entries.push({ title: "Differential Diagnosis", content: diagnosis.map((d, i) => (
            <p key={i} className={`${i === 0 ? 'font-semibold text-accent-teal' : 'text-text-charcoal-light'}`}>
                &bull; {d.name} ({d.likelihood}%)
            </p>
        ))});
    }
    if (finalDiagnosis) {
        entries.push({ title: "Diagnosis Confirmed", content: <p className="font-bold text-lg text-accent-amber">{finalDiagnosis}</p> });
    }

    return (
        <div className="h-full flex flex-col">
            <header className="flex-shrink-0 pb-4 mb-2 pr-8">
                 <h2 className="text-xl md:text-2xl font-bold font-serif text-text-charcoal">Case Timeline</h2>
            </header>
            <div className="flex-grow overflow-y-auto -mr-2 pr-2 relative" ref={scrollRef}>
                 <div className="absolute left-2.5 top-0 bottom-0 w-0.5 bg-teal-800/10"></div>
                {entries.map((entry, index) => (
                    <TimelineEntry key={index} title={entry.title}>
                        {entry.content}
                    </TimelineEntry>
                ))}
            </div>
        </div>
    );
};

export default CaseTimeline;
