import React, { useState } from 'react';
import { GraduationCap, FileText, RefreshCw, Upload, X, Lightbulb, ChevronRight, ChevronLeft, CheckCircle } from 'lucide-react';
import { UploadedFile, StudyMaterial } from '../types';
import { generateStudyNotes } from '../services/geminiService';
import { Spinner } from './Spinner';

export const StudyTab: React.FC = () => {
  const [uploadedFile, setUploadedFile] = useState<UploadedFile | null>(null);
  const [material, setMaterial] = useState<StudyMaterial | null>(null);
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState<'flashcards' | 'quiz'>('flashcards');
  
  // Flashcard State
  const [currentCardIndex, setCurrentCardIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);

  // Quiz State
  const [selectedAnswers, setSelectedAnswers] = useState<{[key: number]: number}>({});
  const [showResults, setShowResults] = useState(false);

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onloadend = () => {
      setUploadedFile({
        name: file.name,
        type: file.type,
        data: (reader.result as string).split(',')[1]
      });
      setMaterial(null); // Reset previous results
    };
    reader.readAsDataURL(file);
  };

  const handleGenerate = async () => {
    if (!uploadedFile) return;
    setLoading(true);
    try {
      const result = await generateStudyNotes(uploadedFile.data, uploadedFile.type === 'application/pdf');
      setMaterial(result);
      setCurrentCardIndex(0);
      setIsFlipped(false);
      setSelectedAnswers({});
      setShowResults(false);
    } catch (e) {
      console.error(e);
      alert("Failed to generate study material.");
    } finally {
      setLoading(false);
    }
  };

  const handleQuizSelect = (qIndex: number, optionIndex: number) => {
    if (showResults) return;
    setSelectedAnswers(prev => ({ ...prev, [qIndex]: optionIndex }));
  };

  return (
    <div className="max-w-5xl mx-auto space-y-8">
      
      {/* Upload Section */}
      {!material && (
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-8 text-center">
           <div className="w-16 h-16 bg-emerald-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <GraduationCap className="w-8 h-8 text-emerald-600" />
           </div>
           <h2 className="text-xl font-bold text-slate-900 mb-2">AI Study Assistant</h2>
           <p className="text-slate-500 mb-8 max-w-md mx-auto">Upload a research paper to automatically generate flashcards and practice quizzes.</p>
           
           {!uploadedFile ? (
             <label className="inline-flex items-center gap-2 px-6 py-3 bg-primary-600 hover:bg-primary-700 text-white rounded-lg font-medium cursor-pointer transition-colors">
               <Upload className="w-5 h-5" /> Upload Paper
               <input type="file" accept=".pdf" className="hidden" onChange={handleFileUpload} />
             </label>
           ) : (
             <div className="space-y-4">
               <div className="inline-flex items-center gap-2 px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm font-medium text-slate-700">
                  <FileText className="w-4 h-4" /> {uploadedFile.name}
                  <button onClick={() => setUploadedFile(null)} className="ml-2 text-red-500"><X className="w-4 h-4" /></button>
               </div>
               <div>
                 <button 
                   onClick={handleGenerate}
                   disabled={loading}
                   className="px-8 py-3 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg font-bold shadow-lg shadow-emerald-200 transition-all disabled:opacity-50 flex items-center gap-2 mx-auto"
                 >
                   {loading ? <Spinner /> : <><Lightbulb className="w-5 h-5" /> Generate Study Material</>}
                 </button>
               </div>
             </div>
           )}
        </div>
      )}

      {/* Study Content */}
      {material && (
        <div className="animate-fade-in">
           <div className="flex gap-2 mb-6 justify-center">
             <button 
               onClick={() => setActiveTab('flashcards')}
               className={`px-6 py-2 rounded-full font-medium text-sm transition-all ${activeTab === 'flashcards' ? 'bg-emerald-600 text-white shadow-md' : 'bg-white text-slate-600 hover:bg-slate-50'}`}
             >
               Flashcards
             </button>
             <button 
               onClick={() => setActiveTab('quiz')}
               className={`px-6 py-2 rounded-full font-medium text-sm transition-all ${activeTab === 'quiz' ? 'bg-emerald-600 text-white shadow-md' : 'bg-white text-slate-600 hover:bg-slate-50'}`}
             >
               Practice Quiz
             </button>
             <button 
                onClick={() => { setMaterial(null); setUploadedFile(null); }}
                className="px-6 py-2 rounded-full font-medium text-sm bg-slate-200 text-slate-600 hover:bg-slate-300 ml-4"
             >
                New Paper
             </button>
           </div>

           {/* Flashcards View */}
           {activeTab === 'flashcards' && (
             <div className="max-w-2xl mx-auto">
                <div 
                  className="relative aspect-video bg-white rounded-2xl shadow-xl border border-slate-200 cursor-pointer perspective-1000 group transition-transform hover:scale-[1.02]"
                  onClick={() => setIsFlipped(!isFlipped)}
                >
                   <div className="absolute inset-0 flex flex-col items-center justify-center p-8 text-center transition-all duration-500 backface-hidden">
                      {!isFlipped ? (
                        <>
                          <span className="text-xs font-bold text-emerald-500 uppercase tracking-widest mb-4">Concept</span>
                          <h3 className="text-3xl font-bold text-slate-800">{material.flashcards[currentCardIndex].front}</h3>
                          <p className="absolute bottom-6 text-slate-400 text-xs">Click to flip</p>
                        </>
                      ) : (
                        <div className="bg-emerald-50 absolute inset-0 flex flex-col items-center justify-center p-8 rounded-2xl">
                           <span className="text-xs font-bold text-emerald-600 uppercase tracking-widest mb-4">Definition</span>
                           <p className="text-xl font-medium text-slate-700 leading-relaxed">{material.flashcards[currentCardIndex].back}</p>
                           <p className="absolute bottom-6 text-emerald-400 text-xs">Click to flip back</p>
                        </div>
                      )}
                   </div>
                </div>

                <div className="flex items-center justify-between mt-8 px-4">
                   <button 
                     onClick={() => { setCurrentCardIndex(Math.max(0, currentCardIndex - 1)); setIsFlipped(false); }}
                     disabled={currentCardIndex === 0}
                     className="p-3 rounded-full bg-white shadow-md border border-slate-100 disabled:opacity-30 hover:bg-slate-50 transition-colors"
                   >
                      <ChevronLeft className="w-6 h-6 text-slate-600" />
                   </button>
                   <span className="font-medium text-slate-500">
                     Card {currentCardIndex + 1} of {material.flashcards.length}
                   </span>
                   <button 
                     onClick={() => { setCurrentCardIndex(Math.min(material.flashcards.length - 1, currentCardIndex + 1)); setIsFlipped(false); }}
                     disabled={currentCardIndex === material.flashcards.length - 1}
                     className="p-3 rounded-full bg-white shadow-md border border-slate-100 disabled:opacity-30 hover:bg-slate-50 transition-colors"
                   >
                      <ChevronRight className="w-6 h-6 text-slate-600" />
                   </button>
                </div>
             </div>
           )}

           {/* Quiz View */}
           {activeTab === 'quiz' && (
             <div className="max-w-2xl mx-auto space-y-8">
               {material.quiz.map((q, idx) => (
                 <div key={idx} className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
                    <h3 className="font-bold text-lg text-slate-900 mb-4">{idx + 1}. {q.question}</h3>
                    <div className="space-y-2">
                       {q.options.map((opt, optIdx) => {
                         let baseClass = "w-full p-3 text-left rounded-lg border transition-all ";
                         if (showResults) {
                           if (optIdx === q.correctAnswer) baseClass += "bg-emerald-100 border-emerald-500 text-emerald-800 ";
                           else if (selectedAnswers[idx] === optIdx) baseClass += "bg-red-100 border-red-500 text-red-800 ";
                           else baseClass += "bg-white border-slate-200 text-slate-400 opacity-50";
                         } else {
                           if (selectedAnswers[idx] === optIdx) baseClass += "bg-primary-50 border-primary-500 text-primary-700 font-medium";
                           else baseClass += "bg-white border-slate-200 hover:bg-slate-50 text-slate-700";
                         }

                         return (
                           <button 
                             key={optIdx}
                             disabled={showResults}
                             onClick={() => handleQuizSelect(idx, optIdx)}
                             className={baseClass}
                           >
                             <div className="flex items-center justify-between">
                               <span>{opt}</span>
                               {showResults && optIdx === q.correctAnswer && <CheckCircle className="w-5 h-5 text-emerald-600" />}
                             </div>
                           </button>
                         );
                       })}
                    </div>
                    {showResults && (
                      <div className="mt-4 p-4 bg-slate-50 rounded-lg text-sm text-slate-600 border border-slate-100">
                        <span className="font-bold text-slate-800">Explanation:</span> {q.explanation}
                      </div>
                    )}
                 </div>
               ))}
               
               {!showResults && Object.keys(selectedAnswers).length === material.quiz.length && (
                 <button 
                   onClick={() => setShowResults(true)}
                   className="w-full py-4 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl shadow-lg transition-colors"
                 >
                   Check Answers
                 </button>
               )}
             </div>
           )}
        </div>
      )}
    </div>
  );
};