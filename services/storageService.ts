import { HistoryItem, SummaryResult, PlagiarismResult } from '../types';

const STORAGE_KEY = 'paperquest_history';

// Polyfill for UUID generation to prevent crashes in environments without crypto.randomUUID
const generateUUID = (): string => {
  try {
    // @ts-ignore
    if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
      // @ts-ignore
      return crypto.randomUUID();
    }
  } catch (e) {}

  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
    var r = Math.random() * 16 | 0, v = c == 'x' ? r : (r & 0x3 | 0x8);
    return v.toString(16);
  });
};

export const saveHistoryItem = (
  type: 'SUMMARY' | 'PLAGIARISM',
  data: SummaryResult | PlagiarismResult,
  title: string,
  fileName?: string
): HistoryItem => {
  const history = getHistory();
  
  const newItem: HistoryItem = {
    id: generateUUID(),
    type,
    title: title || (fileName ? fileName : `Untitled ${type === 'SUMMARY' ? 'Summary' : 'Report'}`),
    date: new Date().toISOString(),
    data,
    fileName,
    previewText: type === 'SUMMARY' 
      ? (data as SummaryResult).abstract.substring(0, 100) + '...'
      : `Similarity Score: ${(data as PlagiarismResult).similarityScore}%`
  };

  const updatedHistory = [newItem, ...history];
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updatedHistory));
  } catch (e) {
    console.error("Failed to save history", e);
  }
  return newItem;
};

export const getHistory = (): HistoryItem[] => {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    return stored ? JSON.parse(stored) : [];
  } catch (e) {
    console.error("Failed to parse history", e);
    return [];
  }
};

export const deleteHistoryItem = (id: string): HistoryItem[] => {
  const history = getHistory();
  const updated = history.filter(item => item.id !== id);
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
  } catch (e) {
    console.error("Failed to update history", e);
  }
  return updated;
};

export const clearHistory = () => {
  localStorage.removeItem(STORAGE_KEY);
};

export const getStats = () => {
  const history = getHistory();
  const summaries = history.filter(h => h.type === 'SUMMARY');
  const reports = history.filter(h => h.type === 'PLAGIARISM');
  
  return {
    totalDocs: history.length,
    summariesCount: summaries.length,
    reportsCount: reports.length,
    lastActivity: history.length > 0 ? new Date(history[0].date).toLocaleDateString() : 'N/A'
  };
};
