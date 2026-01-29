import React, { useEffect, useRef, useState } from 'react';
import { X, Play, Upload, Film } from 'lucide-react';

interface DemoModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const DemoModal: React.FC<DemoModalProps> = ({ isOpen, onClose }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [videoSrc, setVideoSrc] = useState<string | null>(null);
  const createdObjectUrl = useRef<boolean>(false);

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
      videoRef.current.play().catch((e) => console.log('Autoplay prevented', e));
    }
  }, [videoSrc, isOpen]);

  useEffect(() => {
    // Cleanup object URL when component unmounts
    return () => {
      if (createdObjectUrl.current && videoSrc) {
        try {
          URL.revokeObjectURL(videoSrc);
        } catch {}
      }
    };
  }, [videoSrc]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (createdObjectUrl.current && videoSrc) {
        try {
          URL.revokeObjectURL(videoSrc);
        } catch {}
      }

      const url = URL.createObjectURL(file);
      createdObjectUrl.current = true;
      setVideoSrc(url);
    }
  };

  const loadSample = () => {
    const sample = 'https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4';
    if (createdObjectUrl.current && videoSrc) {
      try {
        URL.revokeObjectURL(videoSrc);
      } catch {}
      createdObjectUrl.current = false;
    }
    setVideoSrc(sample);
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

              {/* Overlay controls */}
              <div className="absolute top-4 right-4 flex gap-2">
                <label className="bg-white/80 hover:bg-white px-3 py-2 rounded-lg flex items-center gap-2 cursor-pointer text-sm">
                  <Upload className="w-4 h-4" />
                  <span>Change</span>
                  <input type="file" accept="video/*" onChange={handleFileChange} className="hidden" />
                </label>

                <button
                  onClick={() => {
                    if (videoRef.current) videoRef.current.pause();
                    if (createdObjectUrl.current && videoSrc) {
                      try {
                        URL.revokeObjectURL(videoSrc);
                      } catch {}
                      createdObjectUrl.current = false;
                    }
                    setVideoSrc(null);
                  }}
                  className="bg-white/80 hover:bg-white px-3 py-2 rounded-lg text-sm"
                >
                  Remove
                </button>
              </div>
            </>
          ) : (
            <div className="flex flex-col items-center justify-center gap-4 text-center p-6 text-white/90">
              <div className="bg-white/5 p-8 rounded-md">
                <Film className="w-12 h-12 text-white/80" />
              </div>
              <div className="space-y-2">
                <p className="text-white text-lg font-medium">Try the platform demo</p>
                <p className="text-sm text-white/80">Upload your own demo video or load a sample</p>
              </div>

              <div className="flex gap-3">
                <label className="bg-white/10 hover:bg-white/20 px-4 py-2 rounded-md flex items-center gap-2 cursor-pointer text-sm text-white">
                  <Upload className="w-4 h-4" />
                  <span>Upload video</span>
                  <input type="file" accept="video/*" onChange={handleFileChange} className="hidden" />
                </label>

                <button onClick={loadSample} className="bg-white/10 hover:bg-white/20 px-4 py-2 rounded-md text-sm text-white">
                  Load sample
                </button>
              </div>
            </div>
          )}
        </div>

      </div>
    </div>
  );
};

export default DemoModal;