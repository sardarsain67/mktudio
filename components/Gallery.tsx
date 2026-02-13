
import React, { useState } from 'react';
import { ImageEntry } from '../types';

interface GalleryProps {
  images: ImageEntry[];
  isAdmin: boolean;
  onBatchUpload: (files: FileList) => void;
  onDelete: (id: string) => void;
  onPreview: (url: string) => void;
  onLoginRequest: () => void;
  storageUsage?: number;
  storageLimit?: number;
  uploadProgress?: { total: number; completed: number; active: boolean };
}

export const Gallery: React.FC<GalleryProps> = ({ 
  images = [], 
  isAdmin = false, 
  onBatchUpload, 
  onDelete, 
  onPreview,
  onLoginRequest,
  storageUsage = 0,
  storageLimit = 10 * 1024 * 1024 * 1024,
  uploadProgress = { total: 0, completed: 0, active: false }
}) => {
  const [filterMode, setFilterMode] = useState<'ALL' | 'UNINDEXED'>('ALL');
  
  const isStorageFull = storageUsage >= storageLimit;
  const storagePercentage = Math.min(100, (storageUsage / storageLimit) * 100);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!isAdmin) return;
    if (isStorageFull) {
      alert("Storage limit reached (10GB)!");
      return;
    }
    const files = e.target.files;
    if (files && files.length > 0) {
      onBatchUpload(files);
    }
  };

  const formatSize = (bytes: number) => {
    return (bytes / (1024 ** 3)).toFixed(2) + " GB";
  };

  // Filter Logic: Unindexed = 0 faces detected
  const filteredImages = filterMode === 'ALL' 
    ? images 
    : images.filter(img => !img.faceDescriptors || img.faceDescriptors.length === 0);

  // --- VISITOR VIEW ---
  if (!isAdmin) {
    return (
      <div className="animate-fade-in flex flex-col items-center justify-center py-20 text-center px-4">
        <div className="glass p-10 md:p-16 rounded-[2.5rem] border border-amber-500/20 max-w-2xl shadow-2xl">
          <div className="w-20 h-20 bg-amber-500/10 rounded-full flex items-center justify-center mx-auto mb-8 text-3xl">🔒</div>
          <h2 className="text-3xl md:text-5xl font-bold mb-6 logo-font">Exclusive Gallery</h2>
          <p className="text-slate-400 mb-10 text-sm md:text-base">This collection is private. Please follow us on Instagram or login as admin to view the wedding memories.</p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
             <button onClick={onLoginRequest} className="rose-gold-btn px-10 py-4 rounded-full font-bold">Admin Login</button>
             <a href="https://www.instagram.com/mk_photography_bhogadeet" target="_blank" className="glass px-10 py-4 rounded-full font-bold border border-amber-500/20 text-amber-500">Instagram</a>
          </div>
        </div>
      </div>
    );
  }

  // --- ADMIN VIEW ---
  return (
    <div className="animate-fade-in">
      {/* Upload Progress Overlay */}
      {uploadProgress.active && (
        <div className="mb-12 glass p-8 rounded-[2rem] border-2 border-amber-500/40 shadow-2xl">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-xl font-bold text-white uppercase tracking-widest">Processing Archive...</h3>
            <span className="text-amber-500 font-black text-2xl">{uploadProgress.completed} / {uploadProgress.total}</span>
          </div>
          <div className="w-full bg-white/5 h-3 rounded-full overflow-hidden">
            <div 
              className="h-full bg-amber-500 transition-all duration-700" 
              style={{ width: `${(uploadProgress.completed / uploadProgress.total) * 100}%` }}
            ></div>
          </div>
        </div>
      )}

      {/* Admin Dashboard Controls */}
      <div className="flex flex-col xl:flex-row gap-6 mb-12 items-start xl:items-center justify-between border-b border-white/5 pb-10">
        <div className="flex flex-wrap gap-4 items-center">
          <div className="glass px-6 py-3 rounded-2xl border border-white/5 shadow-lg">
            <p className="text-[10px] text-slate-500 uppercase font-bold tracking-widest mb-1">Storage Usage</p>
            <p className="text-sm font-bold text-white">{formatSize(storageUsage)} / 10 GB</p>
          </div>
          
          {/* QUICK FILTER SWITCHER */}
          <div className="glass p-1.5 rounded-full border border-white/5 flex gap-1 shadow-inner">
            <button 
              onClick={() => setFilterMode('ALL')}
              className={`px-6 py-2 rounded-full text-[10px] font-bold uppercase transition-all ${filterMode === 'ALL' ? 'bg-amber-500 text-black shadow-md' : 'text-slate-400 hover:text-white'}`}
            >
              All Photos ({images.length})
            </button>
            <button 
              onClick={() => setFilterMode('UNINDEXED')}
              className={`px-6 py-2 rounded-full text-[10px] font-bold uppercase transition-all ${filterMode === 'UNINDEXED' ? 'bg-red-500 text-white shadow-md' : 'text-slate-400 hover:text-white'}`}
            >
              No Faces ({images.filter(i => !i.faceDescriptors || i.faceDescriptors.length === 0).length})
            </button>
          </div>
        </div>

        <label className={`rose-gold-btn px-10 py-5 rounded-full font-bold text-xl cursor-pointer hover:scale-105 active:scale-95 transition-all shadow-2xl flex items-center gap-3 ${isStorageFull ? 'opacity-50 grayscale' : ''}`}>
          <span>+ Upload New Photos</span>
          <input type="file" multiple accept="image/*" className="hidden" disabled={isStorageFull} onChange={handleFileChange} />
        </label>
      </div>

      {/* Gallery Grid */}
      {filteredImages.length === 0 ? (
        <div className="py-40 text-center glass rounded-[3rem] border-2 border-dashed border-white/5">
          <div className="text-6xl mb-6 opacity-20">📂</div>
          <p className="text-2xl text-slate-500 font-light italic">
            {filterMode === 'ALL' ? 'No photos in the gallery yet.' : 'Great job! No unindexed photos found.'}
          </p>
        </div>
      ) : (
        <div className="columns-2 md:columns-4 lg:columns-5 xl:columns-6 gap-6 space-y-6">
          {filteredImages.map((img) => {
            const faceCount = img.faceDescriptors?.length || 0;
            const isUnindexed = faceCount === 0;

            return (
              <div 
                key={img.id} 
                className={`break-inside-avoid group relative glass rounded-[2rem] overflow-hidden border transition-all duration-500 ${isUnindexed ? 'border-red-500/40' : 'border-white/5 hover:border-amber-500/30'}`}
                onClick={() => onPreview(img.image_path)}
              >
                <img 
                  src={img.image_path} 
                  className="w-full h-auto block transform group-hover:scale-110 transition-transform duration-1000" 
                  alt="Wedding Memory" 
                  loading="lazy"
                  onError={(e) => {
                    e.currentTarget.src = "https://placehold.co/400x600/1e293b/amber?text=File+Not+Found";
                  }}
                />
                
                {/* Status Badges */}
                <div className="absolute top-4 left-4 right-4">
                  <div className={`px-3 py-1.5 glass rounded-full text-[8px] font-bold uppercase tracking-widest flex items-center gap-2 border shadow-lg ${isUnindexed ? 'border-red-500/40 text-red-500 bg-red-950/20' : 'border-white/10 text-white/80'}`}>
                    <span className={`w-1.5 h-1.5 rounded-full ${isUnindexed ? 'bg-red-500 animate-pulse' : 'bg-emerald-500'}`}></span>
                    <span>{isUnindexed ? '⚠️ NO FACES DETECTED' : `${faceCount} FACES INDEXED`}</span>
                  </div>
                </div>

                {/* Overlay Actions */}
                <div className="absolute inset-0 bg-black/70 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center gap-4 backdrop-blur-[2px]">
                   <button 
                     onClick={(e) => { e.stopPropagation(); if(confirm("Permanently delete this photo from the cloud?")) onDelete(img.id); }}
                     className="p-5 bg-red-500 text-white rounded-full shadow-2xl hover:scale-110 active:scale-95 transition-all"
                   >
                     <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M3 6h18m-2 0v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6m3 0V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/></svg>
                   </button>
                   <span className="text-white text-[10px] font-bold uppercase tracking-widest px-6 py-2 glass rounded-full border border-white/10">Preview Image</span>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
