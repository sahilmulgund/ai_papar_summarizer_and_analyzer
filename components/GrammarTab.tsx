import React, { useState } from 'react';
import { Check, Wand2, AlertCircle, Type, Copy, Upload, X, FileText } from 'lucide-react';
import { checkGrammar } from '../services/geminiService';
import { GrammarResult, UploadedFile } from '../types';
import { Spinner } from './Spinner';

export const GrammarTab: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'text' | 'file'>('text');
  const [text, setText] = useState('');
  const [uploadedFile, setUploadedFile] = useState<UploadedFile | null>(null);
  const [result, setResult] = useState<GrammarResult | null>(null);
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

  const handleCheck = async () => {
    setLoading(true);
    setResult(null);
    try {
      let res: GrammarResult;
      if (activeTab === 'file' && uploadedFile) {
         res = await checkGrammar(uploadedFile.data, uploadedFile.type === 'application/pdf');
      } else if (activeTab === 'text' && text.trim()) {
         res = await checkGrammar(text, false);
      } else {
         return;
      }
      setResult(res);
    } catch (e) {
      console.error(e);
      alert("Grammar check failed.");
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = () => {
    if (result) {
      navigator.clipboard.writeText(result.correctedText);
      alert("Copied to clipboard!");
    }
  };

  return (
    <div className="max-w-6xl mx-auto">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 h-[calc(100vh-180px)]">
        
        {/* Input Section */}
        <div className="flex flex-col bg-white rounded-xl shadow-sm border border-slate-200">
          <div className="p-4 border-b border-slate-100 bg-slate-50 rounded-t-xl flex justify-between items-center">
            <h3 className="font-bold text-slate-700 flex items-center gap-2">
              <Type className="w-4 h-4" /> Input Content
            </h3>
            <div className="flex gap-2">
                <button 
                   onClick={() => setActiveTab('text')} 
                   className={`text-xs px-3 py-1 rounded-full transition-colors ${activeTab === 'text' ? 'bg-primary-600 text-white' : 'bg-white text-slate-600 border'}`}
                >
                   Text
                </button>
                <button 
                   onClick={() => setActiveTab('file')} 
                   className={`text-xs px-3 py-1 rounded-full transition-colors ${activeTab === 'file' ? 'bg-primary-600 text-white' : 'bg-white text-slate-600 border'}`}
                >
                   Upload
                </button>
            </div>
          </div>
          
          <div className="flex-1 flex flex-col relative">
             {activeTab === 'text' ? (
                <textarea
                  className="flex-1 w-full p-6 resize-none outline-none focus:ring-2 focus:ring-inset focus:ring-primary-100 font-serif text-lg leading-relaxed text-slate-800"
                  placeholder="Paste your text here to check for grammar and style errors..."
                  value={text}
                  onChange={(e) => setText(e.target.value)}
                />
             ) : (
                <div className="flex-1 flex flex-col items-center justify-center p-6 border-2 border-dashed border-slate-100 m-4 rounded-xl bg-slate-50 hover:bg-slate-100 transition-colors relative">
                   {!uploadedFile ? (
                     <>
                        <Upload className="w-10 h-10 text-slate-300 mb-2" />
                        <p className="text-slate-500 font-medium">Click to upload PDF</p>
                        <p className="text-xs text-slate-400">Max 10MB</p>
                        <input type="file" accept=".pdf" className="absolute inset-0 opacity-0 cursor-pointer" onChange={handleFileUpload} />
                     </>
                   ) : (
                     <div className="text-center">
                        <FileText className="w-12 h-12 text-primary-500 mx-auto mb-2" />
                        <p className="font-bold text-slate-800 truncate max-w-[200px]">{uploadedFile.name}</p>
                        <button onClick={() => setUploadedFile(null)} className="text-red-500 text-sm mt-2 hover:underline flex items-center gap-1 mx-auto">
                           <X className="w-3 h-3" /> Remove
                        </button>
                     </div>
                   )}
                </div>
             )}
          </div>

          <div className="p-4 border-t border-slate-100">
            <button
              onClick={handleCheck}
              disabled={loading || (activeTab === 'text' && !text.trim()) || (activeTab === 'file' && !uploadedFile)}
              className="w-full py-3 bg-primary-600 hover:bg-primary-700 disabled:bg-slate-300 text-white font-bold rounded-lg transition-colors flex items-center justify-center gap-2"
            >
              {loading ? <Spinner /> : <><Wand2 className="w-5 h-5" /> Fix Grammar & Style</>}
            </button>
          </div>
        </div>

        {/* Result Section */}
        <div className="flex flex-col bg-white rounded-xl shadow-sm border border-slate-200 relative overflow-hidden">
           {!result ? (
             <div className="absolute inset-0 flex flex-col items-center justify-center bg-slate-50 text-slate-400 p-8 text-center">
                <Wand2 className="w-16 h-16 mb-4 opacity-20" />
                <h3 className="text-lg font-medium text-slate-600">AI Editor Ready</h3>
                <p className="text-sm">Submit your text to see suggestions for grammar, spelling, and clarity.</p>
             </div>
           ) : (
             <>
               <div className="p-4 border-b border-slate-100 bg-slate-50 rounded-t-xl flex justify-between items-center">
                  <div className="flex items-center gap-3">
                    <h3 className="font-bold text-slate-700 flex items-center gap-2">
                      <Check className="w-4 h-4 text-green-600" /> Corrected Version
                    </h3>
                    <div className={`px-2 py-0.5 rounded text-xs font-bold ${result.score > 80 ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'}`}>
                       Score: {result.score}
                    </div>
                  </div>
                  <button onClick={copyToClipboard} className="text-slate-500 hover:text-primary-600 p-1 rounded hover:bg-primary-50 transition-colors">
                     <Copy className="w-4 h-4" />
                  </button>
               </div>

               <div className="flex-1 overflow-y-auto">
                 <div className="p-6 font-serif text-lg leading-relaxed text-slate-800 whitespace-pre-wrap border-b border-slate-100">
                    {result.correctedText}
                 </div>
                 
                 {/* Changes List */}
                 <div className="bg-slate-50 p-6 space-y-4">
                    <h4 className="text-sm font-bold text-slate-500 uppercase tracking-wider mb-2">Suggested Changes</h4>
                    {result.changes.length === 0 ? (
                      <p className="text-green-600 text-sm font-medium flex items-center gap-2"><Check className="w-4 h-4" /> No issues found! Great writing.</p>
                    ) : (
                      result.changes.map((change, idx) => (
                        <div key={idx} className="bg-white p-4 rounded-lg border border-slate-200 shadow-sm">
                           <div className="flex items-start gap-3">
                              <div className={`mt-1 p-1.5 rounded-full ${
                                change.type === 'grammar' ? 'bg-red-100 text-red-600' : 
                                change.type === 'spelling' ? 'bg-orange-100 text-orange-600' : 'bg-blue-100 text-blue-600'
                              }`}>
                                <AlertCircle className="w-4 h-4" />
                              </div>
                              <div>
                                <div className="flex items-center gap-2 mb-1">
                                   <span className="text-xs font-bold uppercase text-slate-400">{change.type}</span>
                                </div>
                                <p className="text-slate-500 line-through text-sm mb-1">{change.original}</p>
                                <p className="text-slate-900 font-medium text-base mb-2">{change.suggestion}</p>
                                <p className="text-slate-500 text-xs italic">{change.explanation}</p>
                              </div>
                           </div>
                        </div>
                      ))
                    )}
                 </div>
               </div>
             </>
           )}
        </div>
      </div>
    </div>
  );
};
