import React, { useState } from 'react';
import { Upload, X, FileText, ShieldCheck, Fingerprint, Wand2, Layers } from 'lucide-react';
import { analyzeComprehensive } from '../services/geminiService';
import { ComprehensiveAnalysisResult, UploadedFile } from '../types';
import { Spinner } from './Spinner';

export const UnifiedAnalysisTab: React.FC = () => {
  const [uploadedFile, setUploadedFile] = useState<UploadedFile | null>(null);
  const [result, setResult] = useState<ComprehensiveAnalysisResult | null>(null);
  const [loading, setLoading] = useState(false);

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    if (file.type !== 'application/pdf') {
        alert("Please upload a PDF file for comprehensive analysis.");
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
    if (!uploadedFile) return;
    setLoading(true);
    try {
      const res = await analyzeComprehensive(uploadedFile.data, true);
      setResult(res);
    } catch (e) {
      console.error(e);
      alert("Analysis failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto">
       {!result ? (
          <div className="max-w-2xl mx-auto bg-white rounded-2xl shadow-lg border border-slate-200 p-10 text-center">
             <div className="w-20 h-20 bg-gradient-to-br from-primary-500 to-indigo-600 rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-xl shadow-primary-500/20">
                <Layers className="w-10 h-10 text-white" />
             </div>
             <h1 className="text-3xl font-bold text-slate-900 mb-4">Comprehensive Analysis</h1>
             <p className="text-slate-500 mb-8 text-lg">
               Upload a paper to run all our engines at once: <br/>
               Summary, Plagiarism, Grammar Check, and AI Detection.
             </p>

             <div className="border-2 border-dashed border-slate-300 rounded-xl bg-slate-50 p-10 hover:bg-slate-100 transition-all">
                {!uploadedFile ? (
                   <>
                      <Upload className="w-12 h-12 text-slate-400 mx-auto mb-4" />
                      <label className="cursor-pointer inline-block px-6 py-3 bg-slate-900 text-white font-bold rounded-lg shadow-lg hover:bg-slate-800 transition-colors">
                        Upload Research Paper
                        <input type="file" accept=".pdf" className="hidden" onChange={handleFileUpload} />
                      </label>
                      <p className="text-xs text-slate-400 mt-3">Supports PDF only</p>
                   </>
                ) : (
                   <div className="space-y-4">
                      <div className="inline-flex items-center gap-3 bg-white px-4 py-3 rounded-lg border border-slate-200 shadow-sm">
                         <FileText className="w-6 h-6 text-primary-600" />
                         <span className="font-medium text-slate-900">{uploadedFile.name}</span>
                         <button onClick={() => setUploadedFile(null)} className="ml-2 text-slate-400 hover:text-red-500"><X className="w-5 h-5" /></button>
                      </div>
                      <div>
                        <button 
                          onClick={handleAnalyze}
                          disabled={loading}
                          className="w-full max-w-xs px-8 py-4 bg-primary-600 hover:bg-primary-700 disabled:bg-slate-300 text-white font-bold rounded-xl shadow-lg shadow-primary-500/30 transition-all flex items-center justify-center gap-2"
                        >
                          {loading ? <Spinner /> : "Start Full Analysis"}
                        </button>
                      </div>
                   </div>
                )}
             </div>
          </div>
       ) : (
          <div className="space-y-8 animate-fade-in">
             <div className="flex justify-between items-center bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
                <h2 className="text-2xl font-bold text-slate-900 flex items-center gap-3">
                   <Layers className="w-8 h-8 text-primary-600" /> Analysis Report: {uploadedFile?.name}
                </h2>
                <button onClick={() => { setResult(null); setUploadedFile(null); }} className="text-slate-500 hover:text-primary-600 font-medium">Analyze Another</button>
             </div>

             {/* Score Cards */}
             <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className={`bg-white p-6 rounded-xl border-l-4 shadow-sm ${result.plagiarism.similarityScore < 20 ? 'border-green-500' : 'border-red-500'}`}>
                   <div className="flex items-center justify-between mb-2">
                      <h3 className="font-bold text-slate-700 flex items-center gap-2"><ShieldCheck className="w-5 h-5" /> Plagiarism</h3>
                      <span className="text-xs uppercase font-bold text-slate-400">Score</span>
                   </div>
                   <div className="text-3xl font-bold text-slate-900">{result.plagiarism.similarityScore}%</div>
                   <p className="text-sm text-slate-500">Similarity found</p>
                </div>

                <div className={`bg-white p-6 rounded-xl border-l-4 shadow-sm ${result.aiDetection.score < 50 ? 'border-green-500' : 'border-red-500'}`}>
                   <div className="flex items-center justify-between mb-2">
                      <h3 className="font-bold text-slate-700 flex items-center gap-2"><Fingerprint className="w-5 h-5" /> AI Detection</h3>
                      <span className="text-xs uppercase font-bold text-slate-400">Probability</span>
                   </div>
                   <div className="text-3xl font-bold text-slate-900">{result.aiDetection.score}%</div>
                   <p className="text-sm text-slate-500">{result.aiDetection.label}</p>
                </div>

                <div className={`bg-white p-6 rounded-xl border-l-4 shadow-sm ${result.grammar.score > 80 ? 'border-green-500' : 'border-yellow-500'}`}>
                   <div className="flex items-center justify-between mb-2">
                      <h3 className="font-bold text-slate-700 flex items-center gap-2"><Wand2 className="w-5 h-5" /> Grammar</h3>
                      <span className="text-xs uppercase font-bold text-slate-400">Quality</span>
                   </div>
                   <div className="text-3xl font-bold text-slate-900">{result.grammar.score}/100</div>
                   <p className="text-sm text-slate-500">{result.grammar.changes.length} issues found</p>
                </div>
             </div>

             {/* Summary Section */}
             <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-8">
                <h3 className="text-xl font-bold text-slate-900 mb-6 border-b pb-4">Executive Summary</h3>
                <div className="space-y-6">
                   <div>
                      <h4 className="font-bold text-slate-700 uppercase text-sm tracking-wider mb-2">Abstract</h4>
                      <p className="text-slate-600 leading-relaxed">{result.summary.abstract}</p>
                   </div>
                   <div>
                      <h4 className="font-bold text-slate-700 uppercase text-sm tracking-wider mb-2">Key Findings</h4>
                      <ul className="space-y-2">
                         {result.summary.keyFindings.map((k, i) => (
                            <li key={i} className="flex gap-3 text-slate-600">
                               <span className="text-primary-500 mt-1">•</span> {k}
                            </li>
                         ))}
                      </ul>
                   </div>
                </div>
             </div>
             
             {/* Detailed Issues Grid */}
             <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* Plagiarism Sources */}
                <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 max-h-[500px] overflow-y-auto">
                   <h3 className="font-bold text-slate-900 mb-4 flex items-center gap-2 sticky top-0 bg-white pb-2 border-b">
                      <ShieldCheck className="w-5 h-5 text-violet-600" /> Top Sources
                   </h3>
                   {result.plagiarism.sources.length > 0 ? (
                      <ul className="space-y-3">
                         {result.plagiarism.sources.map((s, i) => (
                            <li key={i} className="text-sm p-3 bg-slate-50 rounded border border-slate-100">
                               <div className="font-medium text-slate-800 truncate">{s.title}</div>
                               <a href={s.uri} target="_blank" rel="noreferrer" className="text-blue-600 hover:underline truncate block">{s.uri}</a>
                            </li>
                         ))}
                      </ul>
                   ) : (
                      <p className="text-slate-500 text-sm">No external sources matched.</p>
                   )}
                </div>

                {/* Grammar Issues */}
                <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 max-h-[500px] overflow-y-auto">
                   <h3 className="font-bold text-slate-900 mb-4 flex items-center gap-2 sticky top-0 bg-white pb-2 border-b">
                      <Wand2 className="w-5 h-5 text-teal-600" /> Grammar Issues
                   </h3>
                   {result.grammar.changes.length > 0 ? (
                      <div className="space-y-3">
                         {result.grammar.changes.map((change, idx) => (
                            <div key={idx} className="p-3 bg-slate-50 rounded border border-slate-100 text-sm">
                               <span className="text-xs font-bold uppercase text-slate-400 mb-1 block">{change.type}</span>
                               <div className="flex items-center gap-2 mb-1">
                                  <span className="text-red-500 line-through decoration-red-500/50">{change.original}</span>
                                  <span className="text-slate-400">→</span>
                                  <span className="text-green-600 font-medium">{change.suggestion}</span>
                               </div>
                            </div>
                         ))}
                      </div>
                   ) : (
                      <p className="text-slate-500 text-sm">No grammar issues found.</p>
                   )}
                </div>
             </div>
          </div>
       )}
    </div>
  );
};