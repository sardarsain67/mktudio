
import React from 'react';

interface SearchOverlayProps {
  progress: number;
  onCancel: () => void;
}

export const SearchOverlay: React.FC<SearchOverlayProps> = ({ progress, onCancel }) => {
  return (
    <div className="fixed inset-0 bg-slate-950/95 backdrop-blur-xl z-[100] flex flex-col items-center justify-center p-6 text-center">
      <div className="relative w-24 h-24 md:w-32 md:h-32 mb-8 md:mb-12">
        <div className="absolute inset-0 border-4 border-amber-500/20 rounded-full"></div>
        <div 
          className="absolute inset-0 border-4 border-amber-500 rounded-full border-t-transparent animate-spin"
          style={{ animationDuration: '2s' }}
        ></div>
        <div className="absolute inset-0 flex items-center justify-center text-xl md:text-2xl font-bold text-white">
          {progress}%
        </div>
      </div>

      <h2 className="text-2xl md:text-3xl font-bold mb-3 md:mb-4 animate-pulse text-amber-500">Scanning Archive...</h2>
      <p className="text-sm md:text-base text-slate-400 max-w-xs md:max-w-md mb-8 leading-relaxed">
        Our local AI is searching through every breathtaking moment to find you. Your privacy is protected as all scanning stays on this device.
      </p>

      <div className="w-full max-w-xs md:max-w-md bg-white/5 rounded-full h-2.5 md:h-3 mb-10 overflow-hidden">
        <div 
          className="h-full bg-gradient-to-r from-amber-600 to-amber-400 transition-all duration-500 shadow-[0_0_15px_rgba(245,158,11,0.5)]"
          style={{ width: `${progress}%` }}
        ></div>
      </div>

      <button 
        onClick={onCancel}
        className="px-8 py-3 glass rounded-xl text-slate-400 hover:text-white transition-colors text-sm md:text-base"
      >
        Cancel Search
      </button>
      
      <div className="mt-10 md:mt-12 flex gap-4 opacity-50">
        <div className="animate-bounce delay-100 w-2 h-2 bg-amber-500 rounded-full"></div>
        <div className="animate-bounce delay-200 w-2 h-2 bg-amber-500 rounded-full"></div>
        <div className="animate-bounce delay-300 w-2 h-2 bg-amber-500 rounded-full"></div>
      </div>
    </div>
  );
};
