import React, { useState } from 'react';
import { Bot, Fingerprint, AlertTriangle, CheckCircle, FileText, Upload, X } from 'lucide-react';
import { detectAIContent } from '../services/geminiService';
import { AIDetectionResult, UploadedFile } from '../types';
import { Spinner } from './Spinner';

export const AIDetectorTab: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'text' | 'file'>('text');
  const [text, setText] = useState('');
  const [uploadedFile, setUploadedFile] = useState<UploadedFile | null>(null);
  const [result, setResult] = useState<AIDetectionResult | null>(null);
  const [loading, setLoading] = useState(false);

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    
    if (file.type !== 'application/pdf' && file.type !== 'text/plain') {
        alert("Please upload a PDF or Text file.");
        return;
    }

    const reader = new FileReader();
    reader.onloadend = () => {
      setUploadedFile({
        name: file.name,
        type: file.type,
        data: (reader.result as string).split(',')[1]
      });
      setResult(null);
    };
    reader.readAsDataURL(file);
  };

  const handleAnalyze = async () => {
    setLoading(true);
    try {
      let res: AIDetectionResult;
      if (activeTab === 'file' && uploadedFile) {
         res = await detectAIContent(uploadedFile.data, uploadedFile.type === 'application/pdf');
      } else if (activeTab === 'text' && text.trim()) {
         res = await detectAIContent(text, false);
      } else {
         return;
      }
      setResult(res);
    } catch (e) {
      console.error(e);
      alert("Analysis failed.");
    } finally {
      setLoading(false);
    }
  };

  const getScoreColor = (score: number) => {
    if (score < 30) return 'text-green-600';
    if (score < 70) return 'text-yellow-600';
    return 'text-red-600';
  };

  const getScoreBg = (score: number) => {
    if (score < 30) return 'bg-green-100';
    if (score < 70) return 'bg-yellow-100';
    return 'bg-red-100';
  };

  return (
    <div className="max-w-5xl mx-auto">
       <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
         {/* Input Area */}
         <div className="lg:col-span-2 bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden flex flex-col">
            <div className="p-4 border-b border-slate-100 bg-slate-50 flex items-center justify-between">
               <div className="flex items-center gap-2">
                   <FileText className="w-5 h-5 text-slate-500" />
                   <h3 className="font-semibold text-slate-700">Content Analysis</h3>
               </div>
               <div className="flex gap-2">
                  <button 
                     onClick={() => setActiveTab('text')} 
                     className={`text-xs px-3 py-1 rounded-full transition-colors ${activeTab === 'text' ? 'bg-slate-900 text-white' : 'bg-white text-slate-600 border'}`}
                  >
                     Text
                  </button>
                  <button 
                     onClick={() => setActiveTab('file')} 
                     className={`text-xs px-3 py-1 rounded-full transition-colors ${activeTab === 'file' ? 'bg-slate-900 text-white' : 'bg-white text-slate-600 border'}`}
                  >
                     Upload
                  </button>
               </div>
            </div>

            <div className="flex-1 min-h-[400px] flex flex-col">
                {activeTab === 'text' ? (
                    <textarea
                    className="flex-1 w-full p-6 resize-none outline-none font-serif text-lg leading-relaxed text-slate-800"
                    placeholder="Paste text here to analyze its origin (Human vs AI)..."
                    value={text}
                    onChange={(e) => setText(e.target.value)}
                    />
                ) : (
                    <div className="flex-1 flex flex-col items-center justify-center p-6 border-2 border-dashed border-slate-100 m-6 rounded-xl bg-slate-50 hover:bg-slate-100 transition-colors relative">
                        {!uploadedFile ? (
                            <>
                            <Upload className="w-12 h-12 text-slate-300 mb-3" />
                            <p className="text-slate-600 font-medium">Upload Document</p>
                            <p className="text-xs text-slate-400">PDF or Text supported</p>
                            <input type="file" accept=".pdf" className="absolute inset-0 opacity-0 cursor-pointer" onChange={handleFileUpload} />
                            </>
                        ) : (
                            <div className="text-center">
                            <FileText className="w-12 h-12 text-slate-800 mx-auto mb-3" />
                            <p className="font-bold text-slate-800 truncate max-w-[200px]">{uploadedFile.name}</p>
                            <button onClick={() => setUploadedFile(null)} className="text-red-500 text-sm mt-2 hover:underline flex items-center gap-1 mx-auto">
                                <X className="w-3 h-3" /> Remove
                            </button>
                            </div>
                        )}
                    </div>
                )}
            </div>
            
            <div className="p-4 border-t border-slate-100 flex justify-end">
               <button 
                 onClick={handleAnalyze}
                 disabled={loading || (activeTab === 'text' && text.length < 50) || (activeTab === 'file' && !uploadedFile)}
                 className="px-6 py-3 bg-slate-900 hover:bg-slate-800 disabled:bg-slate-300 text-white font-bold rounded-lg transition-colors flex items-center gap-2"
               >
                 {loading ? <Spinner /> : <><Fingerprint className="w-5 h-5" /> Detect AI Patterns</>}
               </button>
            </div>
         </div>

         {/* Result Sidebar */}
         <div className="space-y-6">
            {!result ? (
               <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-8 text-center h-full flex flex-col items-center justify-center text-slate-400">
                  <Bot className="w-16 h-16 mb-4 opacity-20" />
                  <h3 className="font-medium text-slate-600">AI Probability Scanner</h3>
                  <p className="text-sm mt-2">Check if text is likely generated by models like GPT or Gemini.</p>
               </div>
            ) : (
               <>
                  <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 text-center">
                     <h3 className="text-sm font-bold text-slate-500 uppercase tracking-wider mb-6">AI Probability Score</h3>
                     
                     <div className="relative w-48 h-48 mx-auto mb-6">
                        <svg className="w-full h-full" viewBox="0 0 36 36">
                           <path
                              d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                              fill="none"
                              stroke="#eee"
                              strokeWidth="3"
                           />
                           <path
                              d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                              fill="none"
                              stroke={result.score > 50 ? '#ef4444' : '#22c55e'}
                              strokeWidth="3"
                              strokeDasharray={`${result.score}, 100`}
                              className="animate-spin-reverse"
                           />
                        </svg>
                        <div className="absolute inset-0 flex flex-col items-center justify-center">
                           <span className={`text-4xl font-bold ${getScoreColor(result.score)}`}>{result.score}%</span>
                        </div>
                     </div>
                     
                     <div className={`inline-block px-4 py-1 rounded-full font-bold text-sm ${getScoreBg(result.score)} ${getScoreColor(result.score)}`}>
                        {result.label}
                     </div>
                  </div>

                  <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
                     <h3 className="text-sm font-bold text-slate-500 uppercase tracking-wider mb-4">Analysis Indicators</h3>
                     <ul className="space-y-3 mb-6">
                        {result.indicators.map((ind, idx) => (
                           <li key={idx} className="flex items-start gap-2 text-sm text-slate-700">
                              {result.score > 50 ? <AlertTriangle className="w-4 h-4 text-red-500 flex-shrink-0 mt-0.5" /> : <CheckCircle className="w-4 h-4 text-green-500 flex-shrink-0 mt-0.5" />}
                              {ind}
                           </li>
                        ))}
                     </ul>
                     <div className="text-sm text-slate-600 bg-slate-50 p-4 rounded-lg italic border-l-4 border-slate-300">
                        "{result.analysis}"
                     </div>
                  </div>
               </>
            )}
         </div>
       </div>
    </div>
  );
};