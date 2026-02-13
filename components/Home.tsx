
import React from 'react';

interface HomeProps {
  onStartSearch: () => void;
  onNavigateToGallery: () => void;
}

export const Home: React.FC<HomeProps> = ({ onStartSearch, onNavigateToGallery }) => {
  return (
    <div className="max-w-5xl mx-auto py-8 md:py-20 text-center px-4">
      <div className="inline-block px-4 py-1.5 mb-6 md:mb-8 rounded-full glass text-[10px] md:text-xs font-bold uppercase tracking-[0.2em] md:tracking-[0.3em] text-amber-500 border border-amber-500/20 animate-fade-in">
        Capturing Eternal Stories
      </div>
      
      <h1 className="text-4xl md:text-8xl font-bold mb-6 md:mb-10 leading-[1.2] md:leading-[1.1] animate-fade-in px-2" style={{ animationDelay: '0.1s' }}>
        Preserving the <span className="rose-gold-text italic">Magic</span> of your Special Day.
      </h1>
      
      <p className="text-base md:text-xl text-slate-400 mb-10 md:mb-14 max-w-2xl mx-auto leading-relaxed animate-fade-in px-4" style={{ animationDelay: '0.2s' }}>
        Premium wedding photography meets intelligent discovery. Use our proprietary AI to find every candid moment of yourself within our vast wedding collections.
      </p>

      {/* Hero Visual Section */}
      <div className="relative mb-16 md:mb-24 animate-fade-in" style={{ animationDelay: '0.25s' }}>
        <div className="absolute inset-0 bg-amber-500/10 blur-[100px] rounded-full"></div>
        <div className="relative glass p-2 md:p-4 rounded-[2rem] md:rounded-[3rem] border border-amber-500/20 overflow-hidden shadow-2xl">
           <img 
            src="https://images.unsplash.com/photo-1511285560929-80b456fea0bc?q=80&w=2069&auto=format&fit=crop" 
            alt="Wedding Photographer at work" 
            className="w-full h-48 md:h-[450px] object-cover rounded-[1.5rem] md:rounded-[2.5rem] opacity-80"
           />
           <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent flex items-end justify-center pb-8">
              <div className="flex items-center gap-3 glass px-6 py-3 rounded-full border border-white/10">
                <div className="w-3 h-3 bg-red-500 rounded-full animate-pulse"></div>
                <span className="text-white text-xs md:text-sm font-bold uppercase tracking-widest">Live Capture Active</span>
              </div>
           </div>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row gap-4 md:gap-8 justify-center items-center animate-fade-in px-4" style={{ animationDelay: '0.3s' }}>
        <button 
          onClick={onStartSearch}
          className="group relative w-full sm:w-auto px-10 md:px-12 py-5 md:py-6 rose-gold-btn rounded-full font-bold text-lg md:text-xl shadow-2xl shadow-amber-600/20 hover:scale-105 transition-all transform active:scale-95 overflow-hidden"
        >
          <span className="relative z-10 flex items-center justify-center gap-3">
            Find My Photos 
            <CameraIcon />
          </span>
          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000"></div>
        </button>

        <button 
          onClick={onNavigateToGallery}
          className="w-full sm:w-auto px-10 md:px-12 py-5 md:py-6 glass rounded-full font-bold text-lg md:text-xl hover:bg-slate-800 transition-all transform hover:scale-105 active:scale-95 border border-amber-500/10 text-amber-100"
        >
          Explore Collection
        </button>
      </div>

      <div className="mt-20 md:mt-32 grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-10 animate-fade-in px-4" style={{ animationDelay: '0.4s' }}>
        <div className="p-6 md:p-10 glass rounded-[2rem] md:rounded-[2.5rem] text-left border border-white/5 group hover:border-amber-500/30 transition-colors">
          <div className="text-3xl md:text-4xl mb-4 md:mb-6 text-amber-500">💍</div>
          <h3 className="text-xl md:text-2xl font-bold mb-2 md:mb-3 text-white">Timeless Frames</h3>
          <p className="text-sm md:text-base text-slate-400 leading-relaxed">High-definition storytelling that captures the soul of your wedding day forever.</p>
        </div>
        <div className="p-6 md:p-10 glass rounded-[2rem] md:rounded-[2.5rem] text-left border border-white/5 group hover:border-amber-500/30 transition-colors">
          <div className="text-3xl md:text-4xl mb-4 md:mb-6 text-amber-500">✨</div>
          <h3 className="text-xl md:text-2xl font-bold mb-2 md:mb-3 text-white">AI Face Finder</h3>
          <p className="text-sm md:text-base text-slate-400 leading-relaxed">Instantly filter thousands of guest photos to find only the ones you're featured in.</p>
        </div>
        <div className="p-6 md:p-10 glass rounded-[2rem] md:rounded-[2.5rem] text-left border border-white/5 group hover:border-amber-500/30 transition-colors">
          <div className="text-3xl md:text-4xl mb-4 md:mb-6 text-amber-500">🏛️</div>
          <h3 className="text-xl md:text-2xl font-bold mb-2 md:mb-3 text-white">Private Gallery</h3>
          <p className="text-sm md:text-base text-slate-400 leading-relaxed">Secure, high-speed access to your memories with state-of-the-art encryption.</p>
        </div>
      </div>
    </div>
  );
};

const CameraIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/><circle cx="12" cy="13" r="4"/>
  </svg>
);
