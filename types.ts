
export enum AppMode {
  DASHBOARD = 'DASHBOARD',
  UNIFIED_ANALYSIS = 'UNIFIED_ANALYSIS',
  SUMMARIZER = 'SUMMARIZER',
  PLAGIARISM_CHECKER = 'PLAGIARISM_CHECKER',
  CHAT = 'CHAT',
  GRAMMAR = 'GRAMMAR',
  AI_DETECTOR = 'AI_DETECTOR',
}

export interface SummaryResult {
  abstract: string;
  keyFindings: string[];
  methodology: string;
  conclusion: string;
}

export interface GroundingSource {
  title: string;
  uri: string;
}

export interface PlagiarismResult {
  similarityScore: number; // 0-100
  grade: 'A' | 'B' | 'C' | 'D';
  matchedSourcesCount: number;
  wordCount: number;
  breakdown: {
    studentPapers: number;
    publications: number;
    internet: number;
  };
  analysis: string;
  sources: GroundingSource[];
}

export interface UploadedFile {
  name: string;
  type: string;
  data: string; // Base64
}

export interface User {
  id?: string;
  email: string;
  name: string;
  password?: string; // Only used for storage simulation
  joinedDate?: string;
}

export interface HistoryItem {
  id: string;
  type: 'SUMMARY' | 'PLAGIARISM' | 'CHAT' | 'GRAMMAR' | 'AI_DETECTOR';
  title: string;
  date: string; // ISO string
  data: any;
  fileName?: string;
  previewText?: string; 
}

export interface ChatMessage {
  role: 'user' | 'ai';
  content: string;
  timestamp: number;
}

export interface Citation {
  format: 'APA' | 'MLA' | 'Chicago' | 'BibTeX';
  text: string;
}

export interface GrammarResult {
  correctedText: string;
  changes: {
    type: 'grammar' | 'spelling' | 'style';
    original: string;
    suggestion: string;
    explanation: string;
  }[];
  score: number; // 0-100
}

export interface AIDetectionResult {
  score: number; // 0-100 (Probability of being AI)
  label: 'Human-Written' | 'Likely AI-Generated' | 'Mixed / Edited';
  analysis: string;
  indicators: string[];
}

export interface ComprehensiveAnalysisResult {
  summary: SummaryResult;
  plagiarism: PlagiarismResult;
  grammar: GrammarResult;
  aiDetection: AIDetectionResult;
}

export interface StudyMaterial {
  flashcards: { front: string; back: string }[];
  quiz: { question: string; options: string[]; correctAnswer: number; explanation: string }[];
}

export interface ComparisonResult {
  paper1Title?: string;
  paper2Title?: string;
  similarities: string[];
  differences: string[];
  methodologyComparison: string;
  conclusionComparison: string;
}