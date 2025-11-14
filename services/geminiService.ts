import { GoogleGenAI, Type } from "@google/genai";
import type { Answer, DiagnosisResult } from '../types';

if (!process.env.API_KEY) {
    console.error("API_KEY environment variable not set.");
}

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY! });

export const getQuestionSet = async (chiefComplaint: string, history: Answer[], pageNumber: number): Promise<{ questions: Array<{ question: string; options: string[] }>; isDone: boolean; }> => {
    try {
        const historyText = history.map(h => `Q: ${h.question}\nA: ${h.answer}`).join('\n\n');

        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: `You are an expert diagnostic assistant. Your goal is to conduct a clinical inquiry in batches of questions.
            You will be given the initial complaint, a history of questions you have already asked, and the current page number of the inquiry.
            Your task is to generate the NEXT logical SET of 7-10 questions to ask to narrow down the differential diagnosis.
            Follow these rules strictly:
            1. The questions must be in a logical sequence based on the complaint and history.
            2. After generating the questions, decide if you have enough information to make a confident diagnosis.
            3. You have a STRICT maximum of 3 pages of questions. This is page ${pageNumber}. If the page number is 3, you MUST set 'isDone' to true. Do not ask for a 4th page.
            4. If you have enough information before page 3, you can set 'isDone' to true earlier.
            5. If you set 'isDone' to true, provide an empty 'questions' array. Otherwise, set 'isDone' to false.
            6. The conversation history is ordered from oldest to newest. Do not repeat questions.

            Chief Complaint: "${chiefComplaint}"
            Conversation History:
            ${historyText}

            Your response MUST be a JSON object.`,
            config: {
                responseMimeType: "application/json",
                responseSchema: {
                    type: Type.OBJECT,
                    properties: {
                        questions: {
                            type: Type.ARRAY,
                            items: {
                                type: Type.OBJECT,
                                properties: {
                                    question: { type: Type.STRING },
                                    options: {
                                        type: Type.ARRAY,
                                        items: { type: Type.STRING },
                                        description: "An array of 3-5 concise multiple-choice answers."
                                    }
                                },
                                required: ["question", "options"]
                            },
                            description: "A set of 7-10 questions to ask the user."
                        },
                        isDone: { type: Type.BOOLEAN, description: "Set to true if you have enough information to diagnose." }
                    },
                    required: ["questions", "isDone"]
                },
            },
        });

        return JSON.parse(response.text);

    } catch (error) {
        console.error("Error getting question set:", error);
        // Return a 'done' state to prevent an infinite loop on error
        return { questions: [], isDone: true };
    }
};


export const getDifferentialDiagnosis = async (chiefComplaint: string, history: Answer[]): Promise<DiagnosisResult[]> => {
    try {
        const historyText = history.map(h => `Q: ${h.question}\nA: ${h.answer}`).join('\n\n');

        const response = await ai.models.generateContent({
            model: 'gemini-2.5-pro', // Use a more powerful model for final analysis
            contents: `You are an expert diagnostic AI. Analyze the following clinical conversation and provide a differential diagnosis.
            Chief Complaint: "${chiefComplaint}"
            Question & Answer History:
            ${historyText}

            Based on this information, provide a ranked list of the top 3-4 most likely diagnoses.
            Your response MUST be a JSON object.`,
            config: {
                responseMimeType: "application/json",
                responseSchema: {
                    type: Type.OBJECT,
                    properties: {
                        diagnoses: {
                            type: Type.ARRAY,
                            items: {
                                type: Type.OBJECT,
                                properties: {
                                    name: { type: Type.STRING },
                                    likelihood: { type: Type.NUMBER, description: "A confidence score from 1-100" }
                                },
                                required: ["name", "likelihood"]
                            },
                        }
                    },
                    required: ["diagnoses"]
                },
            },
        });

        const result = JSON.parse(response.text);
        // Sort results just in case the model didn't
        return result.diagnoses.sort((a: DiagnosisResult, b: DiagnosisResult) => b.likelihood - a.likelihood);

    } catch (error) {
        console.error("Error getting differential diagnosis:", error);
        return [{ name: "Error in Analysis", likelihood: 100 }];
    }
};

const fileToGenerativePart = async (file: File) => {
  const base64EncodedDataPromise = new Promise<string>((resolve) => {
    const reader = new FileReader();
    reader.onloadend = () => resolve((reader.result as string).split(',')[1]);
    reader.readAsDataURL(file);
  });
  return {
    inlineData: { data: await base64EncodedDataPromise, mimeType: file.type },
  };
};

export const analyzeReportImage = async (imageFile: File): Promise<string> => {
    try {
        const imagePart = await fileToGenerativePart(imageFile);
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: { parts: [imagePart, {text: "Analyze this medical report. Extract key values and provide a brief summary of the findings."}] },
        });
        return response.text;
    } catch (error) {
        console.error("Error analyzing image:", error);
        return "An error occurred while analyzing the report. Please check the console for details.";
    }
};

export const getLatestInfo = async (topic: string): Promise<{text: string; sources: any[]}> => {
    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: `Provide a concise, up-to-date summary for a medical professional about the diagnosis and management of ${topic}.`,
            config: {
                tools: [{googleSearch: {}}],
            },
        });
        const groundingChunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks || [];
        return { text: response.text, sources: groundingChunks };
    } catch (error) {
        console.error("Error fetching latest info:", error);
        return { text: "An error occurred while fetching the latest information.", sources: [] };
    }
};

export const performDeepAnalysis = async (caseSummary: string): Promise<string> => {
    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-pro',
            contents: `Given the following clinical case summary, provide a detailed differential diagnosis, suggest further investigations, and outline a management plan. Case: ${caseSummary}`,
            config: {
                thinkingConfig: { thinkingBudget: 32768 }
            }
        });
        return response.text;
    } catch (error) {
        console.error("Error performing deep analysis:", error);
        return "An error occurred during deep analysis.";
    }
};

export const getInvestigationSuggestions = async (caseSummary: string): Promise<{firstLine: string[], secondLine: string[]}> => {
    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: `Based on the following clinical summary, suggest a broad list of investigations. Categorize them into "First-Line Investigations" (e.g., blood tests, basic imaging) and "Confirmatory/Second-Line Investigations" (e.g., CT, Endoscopy). Case: ${caseSummary}`,
            config: {
                responseMimeType: "application/json",
                responseSchema: {
                    type: Type.OBJECT,
                    properties: {
                        firstLine: {
                            type: Type.ARRAY,
                            items: { type: Type.STRING },
                            description: "Basic, initial tests like blood work and simple imaging."
                        },
                        secondLine: {
                            type: Type.ARRAY,
                            items: { type: Type.STRING },
                            description: "More advanced or specific tests to confirm a diagnosis."
                        }
                    },
                    required: ["firstLine", "secondLine"]
                },
            },
        });

        return JSON.parse(response.text);
    } catch (error) {
        console.error("Error fetching investigation suggestions:", error);
        return { firstLine: ["Error: Could not fetch AI suggestions."], secondLine: [] };
    }
};

export const reEvaluateDiagnosis = async (
    initialDiagnosis: string,
    caseSummary: string,
    reports: Array<{ testName: string, keyFindings: string, reportImage?: File | null }>
): Promise<string> => {
    try {
        const reportsSummary = reports.map((r, i) => 
            `--- REPORT ${i + 1} ---\nInvestigation: "${r.testName}"\nKey Findings from text: "${r.keyFindings || 'Not provided.'}"`
        ).join('\n\n');

        const textPart = `You are an expert diagnostician. A patient case has a provisional top diagnosis of "${initialDiagnosis}". The full case summary is: "${caseSummary}".
        
        The following investigation reports were provided:
        ${reportsSummary}
        
        Images for these reports may also be attached.
        
        Based on all this new, concrete evidence, please provide a single, final, confirmed diagnosis.
        - If the findings confirm the initial diagnosis, state that clearly.
        - If the findings suggest a different diagnosis, state the new, revised diagnosis.
        - Your response should be ONLY the name of the final diagnosis (e.g., "Acute Appendicitis" or "Community Acquired Pneumonia"). Do not add any extra explanation or formatting.
        `;
        
        const parts: any[] = [{ text: textPart }];
        for (const report of reports) {
            if (report.reportImage) {
                parts.unshift(await fileToGenerativePart(report.reportImage));
            }
        }

        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: { parts },
        });

        return response.text.trim();

    } catch (error) {
        console.error("Error re-evaluating diagnosis:", error);
        return `Error in analysis. Initial Diagnosis: ${initialDiagnosis}`;
    }
};


export const summarizeCase = async (caseSummary: string): Promise<string> => {
    try {
        const response = await ai.models.generateContent({
            model: 'gemini-flash-lite-latest',
            contents: `Summarize the following diagnostic case in three brief sentences for a medical record entry: ${caseSummary}`,
        });
        return response.text;
    } catch (error) {
        console.error("Error summarizing case:", error);
        return "An error occurred during summarization.";
    }
}
