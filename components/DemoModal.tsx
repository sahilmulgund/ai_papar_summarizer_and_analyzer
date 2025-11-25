import React, { useEffect, useRef, useState } from 'react';
import { X, Play, Upload, Film } from 'lucide-react';

interface DemoModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const DemoModal: React.FC<DemoModalProps> = ({ isOpen, onClose }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [videoSrc, setVideoSrc] = useState<string | null>(null);

  useEffect(() => {
    // Reset when closed
    if (!isOpen && videoRef.current) {
       videoRef.current.pause();
    }
  }, [isOpen]);

  useEffect(() => {
    // Auto-play when a new source is set
    if (isOpen && videoSrc && videoRef.current) {
       videoRef.current.load();
       videoRef.current.play().catch(e => console.log("Autoplay prevented", e));
    }
  }, [videoSrc, isOpen]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
     const file = e.target.files?.[0];
     if (file) {
        const url = URL.createObjectURL(file);
        setVideoSrc(url);
     }
  };

  if (!isOpen) return null;

  return (
    <div 
      className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/80 backdrop-blur-sm animate-fade-in"
      onClick={onClose}
    >
      <div 
        className="bg-white rounded-2xl shadow-2xl w-full max-w-5xl overflow-hidden relative animate-fade-in-up border border-slate-200 flex flex-col max-h-[90vh]"
        onClick={(e) => e.stopPropagation()}
      >
        
        {/* Modal Header */}
        <div className="p-4 border-b border-slate-100 flex justify-between items-center bg-white shrink-0">
          <div className="flex items-center gap-3">
            <div className="bg-primary-600 p-1.5 rounded-lg">
              <Play className="w-4 h-4 text-white fill-current" />
            </div>
            <span className="text-slate-900 font-bold">Platform Demo</span>
          </div>

          <button 
            onClick={onClose} 
            className="text-slate-400 hover:text-slate-700 transition-colors p-2 hover:bg-slate-100 rounded-full"
          >
             <X className="w-5 h-5" />
          </button>
        </div>

        {/* Video Player Container */}
        <div className="aspect-video bg-slate-950 relative shadow-inner flex items-center justify-center overflow-hidden">
           {videoSrc ? (
             <>
               <video 
                 ref={videoRef}
                 className="w-full h-full object-contain"
                 controls
                 autoPlay
                 playsInline
                 src={videoSrc}
               >
                 Your browser does not support the video tag.
               </video>
               
               {/* Overlay Change Button (Hover) */}
               <div className="absolute top-4 right-4 opacity