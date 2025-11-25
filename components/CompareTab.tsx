import React, { useState } from 'react';
import { SplitSquareHorizontal, Upload, X, ArrowRight, FileText, Check, Plus } from 'lucide-react';
import { UploadedFile, ComparisonResult } from '../types';
import { comparePapers } from '../services/geminiService';
import { Spinner } from './Spinner';

export const CompareTab: React.FC = () => {
  const [file1, setFile1] = useState<UploadedFile | null>(null);
  const [file2, setFile2] = useState<UploadedFile | null>(null);
  const [result, setResult] = useState<ComparisonResult | null>(null);
  const [loading, setLoading] = useState(false);

  const handleUpload = (e: React.ChangeEvent<HTMLInputElement>, isFirst: boolean) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onloadend = () => {
      const f = {
        name: file.name,
        type: file.type,
        data: (reader.result as string).split(',')[1]
      };
      isFirst ? setFile1(f) : setFile2(f);
    };
    reader.readAsDataURL(file);
  };

  const handleCompare = async () => {
    if (!file1 || !file2) return;
    setLoading(true);
    try {
      const res = await comparePapers(
        { data: file1.data, isPdf: file1.type === 'application/pdf' },
        { data: file2.data, isPdf: file2.type === 'application/pdf' }
      );
      setResult(res);
    } catch (e) {
      console.error(e);
      alert("Comparison failed.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto">
      {!result ? (
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-8">
          <div className="text-center mb-10">
             <div className="w-16 h-16 bg-indigo-100 rounded-full flex items-center justify-center mx-auto mb-4">
               <SplitSquareHorizontal className="w-8 h-8 text-indigo-600" />
             </div>
             <h2 className="text-2xl font-bold text-slate-900">Compare Research Papers</h2>
             <p className="text-slate-500">Upload two documents to analyze their methodologies, differences, and findings side-by-side.</p>
          </div>

          <div className="flex flex-col md:flex-row items-center gap-8 justify-center">
            {/* Upload Box 1 */}
            <div className="w-full max-w-sm h-64 border-2 border-dashed border-slate-300 rounded-xl flex flex-col items-center justify-center bg-slate-50 relative hover:bg-slate-100 transition-colors">
               {file1 ? (
                 <div className="text-center p-4">
                    <FileText className="w-12 h-12 text-blue-500 mx-auto mb-2" />
                    <p className="font-medium text-slate-900 truncate max-w-[200px]">{file1.name}</p>
                    <button onClick={() => setFile1(null)} className="text-red-500 text-sm mt-2 hover:underline">Remove</button>
                 </div>
               ) : (
                 <>
                   <Plus className="w-10 h-10 text-slate-400 mb-2" />
                   <p className="text-slate-500 font-medium">Upload Paper A</p>
                   <input type="file" accept=".pdf" className="absolute inset-0 opacity-0 cursor-pointer" onChange={(e) => handleUpload(e, true)} />
                 </>
               )}
            </div>

            <div className="bg-slate-100 p-3 rounded-full">
               <ArrowRight className="w-6 h-6 text-slate-400" />
            </div>

            {/* Upload Box 2 */}
            <div className="w-full max-w-sm h-64 border-2 border-dashed border-slate-300 rounded-xl flex flex-col items-center justify-center bg-slate-50 relative hover:bg-slate-100 transition-colors">
               {file2 ? (
                 <div className="text-center p-4">
                    <FileText className="w-12 h-12 text-purple-500 mx-auto mb-2" />
                    <p className="font-medium text-slate-900 truncate max-w-[200px]">{file2.name}</p>
                    <button onClick={() => setFile2(null)} className="text-red-500 text-sm mt-2 hover:underline">Remove</button>
                 </div>
               ) : (
                 <>
                   <Plus className="w-10 h-10 text-slate-400 mb-2" />
                   <p className="text-slate-500 font-medium">Upload Paper B</p>
                   <input type="file" accept=".pdf" className="absolute inset-0 opacity-0 cursor-pointer" onChange={(e) => handleUpload(e, false)} />
                 </>
               )}
            </div>
          </div>

          <div className="mt-10 flex justify-center">
            <button 
              onClick={handleCompare}
              disabled={!file1 || !file2 || loading}
              className="px-10 py-4 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl shadow-xl shadow-indigo-200 disabled:opacity-50 disabled:shadow-none transition-all flex items-center gap-2"
            >
              {loading ? <Spinner /> : "Run Comparison Analysis"}
            </button>
          </div>
        </div>
      ) : (
        <div className="space-y-8 animate-fade-in">
          <div className="flex justify-between items-center">
            <h2 className="text-2xl font-bold text-slate-900">Comparison Report</h2>
            <button onClick={() => setResult(null)} className="text-indigo-600 font-medium hover:underline">Start New Comparison</button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
             <div className="bg-white p-6 rounded-xl shadow-sm border-t-4 border-blue-500">
                <h3 className="font-bold text-lg text-slate-900 mb-1">Paper A</h3>
                <p className="text-slate-500 italic">{result.paper1Title || file1?.name}</p>
             </div>
             <div className="bg-white p-6 rounded-xl shadow-sm border-t-4 border-purple-500">
                <h3 className="font-bold text-lg text-slate-900 mb-1">Paper B</h3>
                <p className="text-slate-500 italic">{result.paper2Title || file2?.name}</p>
             </div>
          </div>

          <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
             <div className="grid grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 md:divide-x divide-slate-200">
                <div className="p-8">
                   <h3 className="text-emerald-600 font-bold uppercase tracking-wider text-sm mb-4 flex items-center gap-2">
                     <Check className="w-4 h-4" /> Key Similarities
                   </h3>
                   <ul className="space-y-3">
                      {result.similarities.map((sim, idx) => (
                        <li key={idx} className="text-slate-700 text-sm leading-relaxed list-disc ml-4">{sim}</li>
                      ))}
                   </ul>
                </div>
                <div className="p-8 bg-slate-50/50">
                   <h3 className="text-orange-600 font-bold uppercase tracking-wider text-sm mb-4 flex items-center gap-2">
                     <X className="w-4 h-4" /> Key Differences
                   </h3>
                   <ul className="space-y-3">
                      {result.differences.map((diff, idx) => (
                        <li key={idx} className="text-slate-700 text-sm leading-relaxed list-disc ml-4">{diff}</li>
                      ))}
                   </ul>
                </div>
             </div>
             
             <div className="border-t border-slate-200 p-8">
                <h3 className="font-bold text-slate-900 mb-3">Methodology Comparison</h3>
                <p className="text-slate-600 leading-relaxed">{result.methodologyComparison}</p>
             </div>
             
             <div className="border-t border-slate-200 p-8 bg-slate-50">
                <h3 className="font-bold text-slate-900 mb-3">Conclusion Comparison</h3>
                <p className="text-slate-600 leading-relaxed">{result.conclusionComparison}</p>
             </div>
          </div>
        </div>
      )}
    </div>
  );
};