export type Screen = 'dashboard' | 'engine' | 'diagnosis' | 'investigation' | 'record';

export interface CaseData {
  opd: string;
  caseNumber: string;
  vitals: {
    temp: string;
    hr: string;
    bp: string;
    rr: string;
  };
  chiefComplaint: string; // The user's free text input
}

export interface Answer {
  question: string;
  answer: string;
}

export interface DiagnosisResult {
  name: string;
  likelihood: number;
}

export interface FullCaseState {
  caseData: CaseData;
  answers: Answer[];
  diagnosis: DiagnosisResult[] | null;
  investigationSuggestions: {firstLine: string[], secondLine: string[]} | null;
  finalDiagnosis: string | null;
  status: 'in-progress' | 'completed';
  lastUpdated: number;
}