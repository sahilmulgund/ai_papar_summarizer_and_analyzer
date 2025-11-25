import { GoogleGenAI, Type } from "@google/genai";
import { SummaryResult, PlagiarismResult, GroundingSource, Citation, GrammarResult, AIDetectionResult, StudyMaterial, ComparisonResult, ComprehensiveAnalysisResult } from "../types";

// Safely access process.env to avoid crashes in pure browser environments
const getApiKey = () => {
  try {
    // @ts-ignore
    if (typeof process !== 'undefined' && process.env) {
      // @ts-ignore
      return process.env.API_KEY || '';
    }
  } catch (e) {
    // process is not defined or accessible
  }
  return '';
};

const apiKey = getApiKey();

// Singleton instance handling
let aiInstance: GoogleGenAI | null = null;

const getAiClient = () => {
  if (!apiKey) {
    // Don't throw immediately, allow checking environment
    console.warn("API Key not found. AI features will fail.");
  }
  if (!aiInstance && apiKey) {
    aiInstance = new GoogleGenAI({ apiKey });
  }
  if (!aiInstance) {
      throw new Error("API Key missing or client failed to initialize.");
  }
  return aiInstance;
};

// Helper to clean Markdown JSON code blocks (Case insensitive)
const cleanJson = (text: string | undefined): string => {
  if (!text) return "{}";
  return text.replace(/```json/gi, '').replace(/```/g, '').trim();
};

// --- SUMMARIZER ---

export const summarizePaper = async (
  content: string,
  isBase64Pdf: boolean = false
): Promise<SummaryResult> => {
  const ai = getAiClient();
  const model = "gemini-2.5-flash";

  const promptText = `
    You are an expert academic researcher. Analyze the provided research paper content.
    Extract and structure the following information:
    1. A concise Abstract.
    2. A list of Key Findings (bullet points).
    3. A brief explanation of the Methodology used.
    4. A solid Conclusion.
    
    Ensure the tone is academic and objective.
  `;

  const parts = [];
  if (isBase64Pdf) {
    parts.push({ inlineData: { mimeType: 'application/pdf', data: content } });
  } else {
    parts.push({ text: content });
  }
  parts.push({ text: promptText });

  try {
    const response = await ai.models.generateContent({
      model,
      contents: { parts },
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            abstract: { type: Type.STRING },
            keyFindings: { type: Type.ARRAY, items: { type: Type.STRING } },
            methodology: { type: Type.STRING },
            conclusion: { type: Type.STRING }
          },
          required: ["abstract", "keyFindings", "methodology", "conclusion"]
        }
      }
    });

    return JSON.parse(cleanJson(response.text)) as SummaryResult;
  } catch (e) {
    console.error("Error in Summary", e);
    return {
      abstract: "Error parsing summary or AI request failed.",
      keyFindings: [],
      methodology: "N/A",
      conclusion: "N/A"
    };
  }
};

// --- PLAGIARISM CHECKER ---

export const checkPlagiarism = async (
  content: string, 
  isBase64Pdf: boolean = false
): Promise<PlagiarismResult> => {
  const ai = getAiClient();
  const model = "gemini-2.5-flash";

  let wordCount = 0;
  if (!isBase64Pdf) {
    wordCount = content.split(/\s+/).length;
  }

  const prompt = `
    You are an advanced academic plagiarism checker engine. 
    Analyze the provided document content against your knowledge and the Google Search tool results.
    Generate a structured JSON assessment.
    
    OUTPUT JSON format:
    {
      "similarityScore": number (0-100),
      "grade": "A" | "B" | "C" | "D",
      "breakdown": { "studentPapers": number, "publications": number, "internet": number },
      "analysis": "string",
      "wordCount": number
    }
  `;

  const parts = [];
  if (isBase64Pdf) {
    parts.push({ inlineData: { mimeType: 'application/pdf', data: content } });
  } else {
    parts.push({ text: `CONTENT: ${content}` });
  }
  parts.push({ text: prompt });

  try {
    const response = await ai.models.generateContent({
      model,
      contents: { parts },
      config: {
        tools: [{ googleSearch: {} }]
      }
    });

    let parsedData;
    try {
      parsedData = JSON.parse(cleanJson(response.text));
    } catch (e) {
      parsedData = {
        similarityScore: 0, grade: 'A', breakdown: { studentPapers: 0, publications: 0, internet: 0 },
        analysis: "Analysis failed.", wordCount: isBase64Pdf ? 0 : wordCount
      };
    }

    const chunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks || [];
    const sources: GroundingSource[] = [];
    if (Array.isArray(chunks)) {
        chunks.forEach((chunk: any) => {
            if (chunk.web?.uri) {
            sources.push({ title: chunk.web.title || "Web Source", uri: chunk.web.uri });
            }
        });
    }

    const uniqueSources = Array.from(new Map(sources.map(s => [s.uri, s])).values());

    return {
      similarityScore: parsedData.similarityScore || 0,
      grade: parsedData.grade || 'A',
      matchedSourcesCount: uniqueSources.length,
      wordCount: parsedData.wordCount || (isBase64Pdf ? 2000 : wordCount),
      breakdown: parsedData.breakdown || { studentPapers: 0, publications: 0, internet: 0 },
      analysis: parsedData.analysis || "No analysis.",
      sources: uniqueSources
    };
  } catch (e) {
      return {
        similarityScore: 0, grade: 'A', matchedSourcesCount: 0, wordCount: 0,
        breakdown: { studentPapers: 0, publications: 0, internet: 0 },
        analysis: "Service error.", sources: []
      };
  }
};

// --- CHAT WITH PAPER ---

export const chatWithPaper = async (
  history: { role: string, parts: { text: string }[] }[],
  question: string,
  fileData?: string,
  isPdf: boolean = false
) => {
  const ai = getAiClient();
  const model = "gemini-2.5-flash";

  let contents: { role: string; parts: ({ text: string } | { inlineData: { mimeType: string; data: string } })[] }[] = [...history];
  
  if (history.length === 0 && fileData) {
    const filePart = isPdf 
      ? { inlineData: { mimeType: 'application/pdf', data: fileData } }
      : { text: fileData };
      
    contents = [{
      role: 'user',
      parts: [filePart, { text: "I have uploaded a document. Please answer my questions based on it." }]
    }];
  }

  contents.push({
    role: 'user',
    parts: [{ text: question }]
  });

  try {
    const response = await ai.models.generateContent({
        model,
        contents,
        config: {
        systemInstruction: "You are a helpful research assistant. Answer questions based strictly on the provided document context."
        }
    });
    return response.text;
  } catch (e) {
      return "Sorry, I'm having trouble connecting to the AI service right now.";
  }
};

// --- GRAMMAR CHECKER ---

export const checkGrammar = async (
  content: string,
  isBase64Pdf: boolean = false
): Promise<GrammarResult> => {
  const ai = getAiClient();
  const model = "gemini-2.5-flash";

  const prompt = `
    Act as a professional copyeditor. Check the provided text/document for grammar, spelling, punctuation, and style errors.
    Provide the corrected full text and a list of specific changes.
    
    Output JSON:
    {
      "correctedText": "string",
      "score": number (0-100 quality score),
      "changes": [
         { 
           "type": "grammar" | "spelling" | "style", 
           "original": "string", 
           "suggestion": "string", 
           "explanation": "string" 
         }
      ]
    }
  `;

  const parts = [];
  if (isBase64Pdf) {
    parts.push({ inlineData: { mimeType: 'application/pdf', data: content } });
  } else {
    parts.push({ text: content });
  }
  parts.push({ text: prompt });

  try {
    const response = await ai.models.generateContent({
        model,
        contents: { parts },
        config: { responseMimeType: "application/json" }
    });

    return JSON.parse(cleanJson(response.text)) as GrammarResult;
  } catch (e) {
    console.error("JSON Parse Error in Grammar", e);
    return { correctedText: content, score: 0, changes: [] };
  }
};

// --- AI CONTENT DETECTOR ---

export const detectAIContent = async (
  content: string,
  isBase64Pdf: boolean = false
): Promise<AIDetectionResult> => {
  const ai = getAiClient();
  const model = "gemini-2.5-flash";

  const prompt = `
    Analyze the following text/document to determine if it was likely generated by AI or written by a human.
    Look for signs like:
    - Lack of perplexity/burstiness
    - Repetitive sentence structures
    - overly formal or generic tone
    - Hallucinations or lack of personal nuance
    
    Output JSON:
    {
      "score": number (0-100, where 100 is definitely AI),
      "label": "Human-Written" | "Likely AI-Generated" | "Mixed / Edited",
      "analysis": "detailed explanation string",
      "indicators": ["string", "string"]
    }
  `;

  const parts = [];
  if (isBase64Pdf) {
    parts.push({ inlineData: { mimeType: 'application/pdf', data: content } });
  } else {
    parts.push({ text: content });
  }
  parts.push({ text: prompt });

  try {
    const response = await ai.models.generateContent({
        model,
        contents: { parts },
        config: { responseMimeType: "application/json" }
    });

    return JSON.parse(cleanJson(response.text)) as AIDetectionResult;
  } catch (e) {
     return { score: 0, label: "Mixed / Edited", analysis: "Analysis failed.", indicators: [] };
  }
};

// --- CITATION GENERATOR ---

export const generateCitations = async (
  content: string,
  isBase64Pdf: boolean = false
): Promise<Citation[]> => {
  const ai = getAiClient();
  const model = "gemini-2.5-flash";

  const prompt = `
    Extract metadata and generate citations for this paper in APA, MLA, Chicago, and BibTeX formats.
    Return a JSON array: [ { "format": "APA", "text": "..." }, ... ]
  `;

  const parts = [];
  if (isBase64Pdf) {
    parts.push({ inlineData: { mimeType: 'application/pdf', data: content } });
  } else {
    parts.push({ text: content });
  }
  parts.push({ text: prompt });

  try {
    const response = await ai.models.generateContent({
        model,
        contents: { parts },
        config: { responseMimeType: "application/json" }
    });

    return JSON.parse(cleanJson(response.text)) as Citation[];
  } catch (e) {
    return [];
  }
};

// --- COMPREHENSIVE ANALYSIS (ALL IN ONE) ---

export const analyzeComprehensive = async (
  content: string,
  isBase64Pdf: boolean = false
): Promise<ComprehensiveAnalysisResult> => {
  // Run all independent checks in parallel
  const [summary, plagiarism, grammar, aiDetection] = await Promise.all([
    summarizePaper(content, isBase64Pdf),
    checkPlagiarism(content, isBase64Pdf),
    checkGrammar(content, isBase64Pdf),
    detectAIContent(content, isBase64Pdf)
  ]);

  return {
    summary,
    plagiarism,
    grammar,
    aiDetection
  };
};

// --- LEGACY / OPTIONAL FEATURES ---

export const generateStudyNotes = async (
  content: string,
  isBase64Pdf: boolean = false
): Promise<StudyMaterial> => {
  const ai = getAiClient();
  const model = "gemini-2.5-flash";

  const prompt = `
    Analyze the provided content and generate study materials.
    1. Create a set of Flashcards (at least 5). Each has a 'front' (concept/question) and 'back' (definition/answer).
    2. Create a set of Quiz Questions (at least 5). Each has a 'question', an array of 4 'options', a 'correctAnswer' (0-3 index), and an 'explanation'.
    
    Output JSON format.
  `;

  const parts = [];
  if (isBase64Pdf) {
    parts.push({ inlineData: { mimeType: 'application/pdf', data: content } });
  } else {
    parts.push({ text: content });
  }
  parts.push({ text: prompt });

  try {
    const response = await ai.models.generateContent({
        model,
        contents: { parts },
        config: {
        responseMimeType: "application/json",
        responseSchema: {
            type: Type.OBJECT,
            properties: {
            flashcards: {
                type: Type.ARRAY,
                items: {
                type: Type.OBJECT,
                properties: {
                    front: { type: Type.STRING },
                    back: { type: Type.STRING }
                },
                required: ["front", "back"]
                }
            },
            quiz: {
                type: Type.ARRAY,
                items: {
                type: Type.OBJECT,
                properties: {
                    question: { type: Type.STRING },
                    options: { type: Type.ARRAY, items: { type: Type.STRING } },
                    correctAnswer: { type: Type.INTEGER },
                    explanation: { type: Type.STRING }
                },
                required: ["question", "options", "correctAnswer", "explanation"]
                }
            }
            },
            required: ["flashcards", "quiz"]
        }
        }
    });
    return JSON.parse(cleanJson(response.text)) as StudyMaterial;
  } catch (e) {
     return { flashcards: [], quiz: [] };
  }
};

export const comparePapers = async (
  doc1: { data: string; isPdf: boolean },
  doc2: { data: string; isPdf: boolean }
): Promise<ComparisonResult> => {
  const ai = getAiClient();
  const model = "gemini-2.5-flash";

  const parts = [];
  
  parts.push({ text: "Document 1:" });
  if (doc1.isPdf) {
    parts.push({ inlineData: { mimeType: 'application/pdf', data: doc1.data } });
  } else {
    parts.push({ text: doc1.data });
  }

  parts.push({ text: "Document 2:" });
  if (doc2.isPdf) {
    parts.push({ inlineData: { mimeType: 'application/pdf', data: doc2.data } });
  } else {
    parts.push({ text: doc2.data });
  }

  const prompt = `
    Compare Document 1 and Document 2.
    Provide a structured comparison including:
    - Inferred titles for both papers (if available).
    - Key similarities (list).
    - Key differences (list).
    - A comparison of the methodologies used.
    - A comparison of the conclusions reached.

    Output JSON.
  `;
  parts.push({ text: prompt });

  try {
    const response = await ai.models.generateContent({
        model,
        contents: { parts },
        config: {
        responseMimeType: "application/json",
        responseSchema: {
            type: Type.OBJECT,
            properties: {
            paper1Title: { type: Type.STRING },
            paper2Title: { type: Type.STRING },
            similarities: { type: Type.ARRAY, items: { type: Type.STRING } },
            differences: { type: Type.ARRAY, items: { type: Type.STRING } },
            methodologyComparison: { type: Type.STRING },
            conclusionComparison: { type: Type.STRING }
            },
            required: ["similarities", "differences", "methodologyComparison", "conclusionComparison"]
        }
        }
    });
    return JSON.parse(cleanJson(response.text)) as ComparisonResult;
  } catch (e) {
    return {
        similarities: [], differences: [], methodologyComparison: "Error", conclusionComparison: "Error"
    };
  }
};
