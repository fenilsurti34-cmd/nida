import type { FullCaseState } from '../types';

const STORAGE_KEY = 'nidana_past_cases';

export const getPastCases = (): FullCaseState[] => {
    try {
        const casesJson = localStorage.getItem(STORAGE_KEY);
        if (!casesJson) return [];
        const cases = JSON.parse(casesJson) as FullCaseState[];
        // Sort by most recently updated
        return cases.sort((a, b) => b.lastUpdated - a.lastUpdated);
    } catch (error) {
        console.error("Failed to parse past cases from localStorage", error);
        localStorage.removeItem(STORAGE_KEY);
        return [];
    }
};

export const saveOrUpdateCase = (currentCase: FullCaseState): void => {
    // Read the full list of cases first to avoid race conditions.
    const cases = getPastCases();
    const existingCaseIndex = cases.findIndex(c => c.caseData.caseNumber === currentCase.caseData.caseNumber);

    if (existingCaseIndex > -1) {
        // Update the existing case
        cases[existingCaseIndex] = currentCase;
    } else {
        // Add as a new case
        cases.push(currentCase);
    }
    
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(cases));
    } catch (error) {
        console.error("Failed to save case to localStorage", error);
    }
};
