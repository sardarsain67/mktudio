
import React from 'react';
import { AppView } from '../types';

interface NavbarProps {
  currentView: AppView;
  onViewChange: (view: AppView) => void;
  onLogout?: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({ currentView, onViewChange, onLogout }) => {
  return (
    <nav className="sticky top-0 z-40 glass border-b border-amber-500/10 px-4 md:px-6 py-3 md:py-4 flex items-center justify-between">
      <div 
        className="flex items-center gap-2 md:gap-3 cursor-pointer group"
        onClick={() => onViewChange('HOME')}
      >
        <div className="w-15 h-15 md:w-14 md:h-14 bg-black/20 rounded-xl flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform overflow-hidden border border-amber-500/20">
          {/* Replace /logo.png with your actual logo file path */}
          <img 
            src="/images/mk1.jpg.jpeg" 
            alt="MK Logo" 
            className="w-full h-full object-contain p-1"
            onError={(e) => {
              // Fallback if image not found
              e.currentTarget.style.display = 'none';
              e.currentTarget.parentElement!.innerHTML = '<span class="text-xl font-bold text-amber-500">MK</span>';
            }}
          />
        </div>
        <div className="flex flex-col">
          <span className="text-sm md:text-xl font-bold tracking-widest uppercase text-white leading-none">
            MK Photography
          </span>
          <span className="text-[8px] md:text-[9px] uppercase tracking-[0.3em] text-amber-500 font-bold">
            BHOGADEET • LUXURY
          </span>
        </div>
      </div>

      <div className="flex items-center gap-4">
        <div className="flex gap-1 p-1 glass rounded-full border border-white/5 scale-90 md:scale-100 origin-right">
          <button 
            onClick={() => onViewChange('HOME')}
            className={`px-4 md:px-6 py-1.5 md:py-2 rounded-full text-xs md:text-sm font-semibold transition ${currentView === 'HOME' ? 'bg-amber-500 text-black shadow-lg shadow-amber-500/20' : 'text-slate-400 hover:text-amber-200'}`}
          >
            Home
          </button>
          <button 
            onClick={() => onViewChange('GALLERY')}
            className={`px-4 md:px-6 py-1.5 md:py-2 rounded-full text-xs md:text-sm font-semibold transition ${currentView === 'GALLERY' ? 'bg-amber-500 text-black shadow-lg shadow-amber-500/20' : 'text-slate-400 hover:text-amber-200'}`}
          >
            Gallery
          </button>
        </div>

        {onLogout && (
          <button 
            onClick={onLogout}
            className="px-4 py-2 border border-red-500/50 text-red-500 rounded-full text-xs font-bold uppercase tracking-widest hover:bg-red-500 hover:text-white transition"
          >
            Logout
          </button>
        )}
      </div>
    </nav>
  );
};
