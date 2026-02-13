
import React, { useState, useEffect, useRef } from 'react';
import { Navbar } from './components/Navbar';
import { Home } from './components/Home';
import { Gallery } from './components/Gallery';
import { AdminLogin } from './components/AdminLogin';
import { SearchOverlay } from './components/SearchOverlay';
import { storageService } from './services/storageService';
import { ImageEntry, AppView, MLStatus } from './types';
import { mlService } from './services/mlService';
import { processImage, downloadImage } from './services/imageUtils';

const App: React.FC = () => {
  const [view, setView] = useState<AppView>('HOME');
  const [isAdmin, setIsAdmin] = useState<boolean>(false);
  const [images, setImages] = useState<ImageEntry[]>([]);
  const [searchStatus, setSearchStatus] = useState<'IDLE' | 'SCANNING' | 'COMPLETED'>('IDLE');
  const [searchResults, setSearchResults] = useState<ImageEntry[]>([]);
  const [searchProgress, setSearchProgress] = useState(0);
  const [isProcessing, setIsProcessing] = useState(false);
  const [uploadingStatus, setUploadingStatus] = useState({ total: 0, completed: 0, active: false });
  const [mlStatus, setMlStatus] = useState<MLStatus>({ loaded: false, message: 'Warming up AI...' });
  const [showInstaPopup, setShowInstaPopup] = useState(false);
  const [storageUsage, setStorageUsage] = useState(0);
  const [previewImage, setPreviewImage] = useState<string | null>(null);
  
  const STORAGE_LIMIT = 10 * 1024 * 1024 * 1024; // 10GB
  const fileInputRef = useRef<HTMLInputElement>(null);

  const CONTACT_INFO = {
    phone: "7665411595",
    email: "mkbhogadeet@gmail.com",
    instagram: "https://www.instagram.com/mk_photography_bhogadeet?utm_source=qr&igsh=MXBvNXZlZDdzbWd4cw==",
    whatsapp: "https://wa.me/message/HLKSACMDY4VTE1"
  };

  // Lock scroll when modal is open
  useEffect(() => {
    if (previewImage || showInstaPopup || searchStatus === 'SCANNING') {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
  }, [previewImage, showInstaPopup, searchStatus]);

  const refreshGallery = async () => {
    try {
      // First fetch to get image data
      const imageData = await storageService.getImages();
      setImages(imageData || []);

      // Secondary fetch for storage info
      const usageData = await storageService.getStorageUsage();
      setStorageUsage(usageData?.total_bytes || 0);
    } catch (e) {
      console.error("Gallery refresh failed:", e);
    }
  };

  useEffect(() => {
    const initApp = async () => {
      const savedAdmin = sessionStorage.getItem('isAdmin');
      if (savedAdmin === 'true') {
        setIsAdmin(true);
      }

      try {
        await mlService.loadModels();
        setMlStatus({ loaded: true, message: 'Ready' });
        await refreshGallery();
      } catch (e) {
        setMlStatus({ loaded: false, message: 'ML Load Error' });
      }
    };
    initApp();
  }, []);

  const handleBatchUpload = async (files: FileList) => {
    if (!isAdmin || !mlStatus.loaded) return;
    
    const fileArray = Array.from(files);
    setUploadingStatus({ total: fileArray.length, completed: 0, active: true });
    setIsProcessing(true);

    for (let i = 0; i < fileArray.length; i++) {
      const file = fileArray[i];
      try {
        const reader = new FileReader();
        const dataUrlPromise = new Promise<string>((resolve) => {
          reader.onloadend = () => resolve(reader.result as string);
        });
        reader.readAsDataURL(file);
        const dataUrl = await dataUrlPromise;

        const optimizedImage = await processImage(dataUrl);
        const descriptors = await mlService.getAllImageDescriptors(optimizedImage);
        const result = await storageService.saveImage(optimizedImage, descriptors);
        
        if (result.success) {
          setUploadingStatus(prev => ({ ...prev, completed: i + 1 }));
        }
      } catch (err) {
        console.error("Error processing file:", err);
      }
    }

    await refreshGallery();
    setIsProcessing(false);
    setTimeout(() => {
      setUploadingStatus({ total: 0, completed: 0, active: false });
    }, 3000);
  };

  const handleSearch = async (referenceDataUrl: string) => {
    if (!mlStatus.loaded) return;
    setSearchStatus('SCANNING');
    setSearchProgress(10);
    
    try {
      const optimizedSearchImg = await processImage(referenceDataUrl);
      setSearchProgress(25);
      const searchDescriptor = await mlService.getSingleImageDescriptor(optimizedSearchImg);
      
      if (!searchDescriptor) {
        alert("Face not detected. Try a clearer photo.");
        setSearchStatus('IDLE');
        return;
      }

      setSearchProgress(40);
      const matches: ImageEntry[] = [];
      const gallery = images.filter(img => img.faceDescriptors && img.faceDescriptors.length > 0);

      if (gallery.length === 0) {
        setSearchResults([]);
        setSearchStatus('COMPLETED');
        return;
      }

      gallery.forEach((img, index) => {
        if (mlService.isMatch(searchDescriptor, img.faceDescriptors!)) {
          matches.push(img);
        }
        setSearchProgress(40 + Math.round(((index + 1) / gallery.length) * 60));
      });

      setSearchResults(matches);
      setSearchStatus('COMPLETED');
    } catch (err) {
      console.error("Search error", err);
      setSearchStatus('IDLE');
    }
  };

  const handleLogout = () => {
    sessionStorage.removeItem('isAdmin');
    setIsAdmin(false);
    setView('HOME');
  };

  return (
    <div className="min-h-screen flex flex-col">
      {!mlStatus.loaded && (
        <div className="fixed inset-0 bg-black z-[200] flex flex-col items-center justify-center">
          <div className="w-12 h-12 border-2 border-amber-500 border-t-transparent rounded-full animate-spin mb-6"></div>
          <p className="text-amber-500 font-bold uppercase tracking-widest text-sm animate-pulse">{mlStatus.message}</p>
        </div>
      )}

      {/* RE-ENGINEERED MOBILE PREVIEW MODAL */}
      {previewImage && (
        <div 
          className="fixed inset-0 bg-black/98 z-[100000] flex flex-col items-center justify-center p-0 animate-fade-in pointer-events-auto cursor-pointer"
          onClick={() => setPreviewImage(null)}
          style={{ touchAction: 'none' }}
        >
          {/* HIGH-VISIBILITY CLOSE BUTTON - Safe Area Compliant */}
          <div className="absolute top-8 right-8 z-[100001] pointer-events-auto">
            <button 
              className="w-14 h-14 bg-black/60 hover:bg-black/80 rounded-full flex items-center justify-center text-white text-3xl transition-all active:scale-90 shadow-2xl border border-white/20 backdrop-blur-md"
              onClick={(e) => { 
                e.preventDefault();
                e.stopPropagation(); 
                setPreviewImage(null); 
              }}
              aria-label="Close"
            >
              ✕
            </button>
          </div>
          
          <div className="relative w-full h-full flex flex-col items-center justify-center gap-8 px-4" onClick={(e) => e.stopPropagation()}>
            <div className="relative glass p-1 rounded-2xl border border-white/10 overflow-hidden shadow-2xl">
              <img 
                src={previewImage} 
                className="max-w-full max-h-[75vh] object-contain block" 
                alt="Full Preview"
                onError={(e) => {
                  e.currentTarget.src = "https://placehold.co/800x600/1e293b/amber?text=Preview+Load+Error";
                }}
              />
            </div>
            
            <button 
              onClick={(e) => {
                e.stopPropagation();
                downloadImage(previewImage!, `MK_Wedding_Memory.jpg`);
              }}
              className="rose-gold-btn px-10 py-5 rounded-full font-bold flex items-center gap-4 text-lg active:scale-95 transition pointer-events-auto shadow-2xl mb-4"
            >
              <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
              Download Original
            </button>
            
            <p className="text-white/40 text-[10px] uppercase tracking-[0.3em] font-bold">Tap outside to close</p>
          </div>
        </div>
      )}

      {/* Instagram Popup */}
      {showInstaPopup && (
        <div className="fixed inset-0 bg-black/95 backdrop-blur-md z-[150] flex items-center justify-center p-6 animate-fade-in pointer-events-auto">
          <div className="glass p-10 rounded-[2.5rem] border border-amber-500/20 max-w-md w-full text-center">
            <h3 className="text-3xl font-bold mb-4 text-white">Unlock AI Search</h3>
            <p className="text-slate-400 mb-8 text-sm">Follow us on Instagram to activate the face recognition search feature.</p>
            <div className="flex flex-col gap-4">
              <a href={CONTACT_INFO.instagram} target="_blank" rel="noopener noreferrer" className="bg-amber-500 text-black py-4 rounded-2xl font-bold">Follow Instagram</a>
              <button 
                onClick={() => { 
                  setShowInstaPopup(false); 
                  setTimeout(() => fileInputRef.current?.click(), 100);
                }} 
                className="glass py-4 rounded-2xl font-bold text-amber-500 border border-amber-500/20"
              >
                I've Followed
              </button>
              <button onClick={() => setShowInstaPopup(false)} className="text-slate-500 text-xs mt-2 uppercase tracking-widest font-bold">Maybe later</button>
            </div>
          </div>
        </div>
      )}

      <Navbar 
        currentView={view} 
        onViewChange={(v) => setView(v)} 
        onLogout={isAdmin ? handleLogout : undefined} 
      />
      
      <main className="flex-1 container mx-auto px-4 md:px-6 py-12">
        {isProcessing && !uploadingStatus.active && (
          <div className="fixed top-28 right-10 z-50 glass px-6 py-3 rounded-full flex items-center gap-3 border-amber-500/20 animate-bounce">
             <div className="w-2 h-2 bg-amber-500 rounded-full animate-pulse"></div>
             <span className="font-bold text-[10px] tracking-widest text-amber-500 uppercase">Processing...</span>
          </div>
        )}

        {view === 'HOME' && <Home onStartSearch={() => setView('SEARCH_RESULTS')} onNavigateToGallery={() => setView('GALLERY')} />}
        
        {view === 'GALLERY' && (
          <Gallery 
            images={images} 
            isAdmin={isAdmin}
            onBatchUpload={handleBatchUpload} 
            onDelete={async (id) => {
              const res = await storageService.deleteImage(id);
              if(res.success) await refreshGallery();
            }}
            onPreview={(url) => setPreviewImage(url)}
            onLoginRequest={() => setView('ADMIN_LOGIN')}
            storageUsage={storageUsage}
            storageLimit={STORAGE_LIMIT}
            uploadProgress={uploadingStatus}
          />
        )}

        {view === 'ADMIN_LOGIN' && (
          <AdminLogin onLoginSuccess={() => { setIsAdmin(true); setView('GALLERY'); }} />
        )}

        {view === 'SEARCH_RESULTS' && (
          <div className="animate-fade-in max-w-6xl mx-auto">
             <h2 className="text-4xl font-bold mb-8 logo-font">AI Search</h2>
             {searchStatus === 'SCANNING' && <SearchOverlay progress={searchProgress} onCancel={() => setSearchStatus('IDLE')} />}
             {searchStatus === 'IDLE' && (
                <div className="glass p-12 rounded-[3rem] text-center border border-white/5">
                  <p className="mb-8 text-slate-400">Upload a selfie to find your wedding photos.</p>
                  <button onClick={() => setShowInstaPopup(true)} className="rose-gold-btn px-12 py-4 rounded-full font-bold">Search Now</button>
                  <input 
                    type="file" 
                    ref={fileInputRef} 
                    className="hidden" 
                    accept="image/*" 
                    capture="user"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) {
                        const reader = new FileReader();
                        reader.onloadend = () => handleSearch(reader.result as string);
                        reader.readAsDataURL(file);
                      }
                    }} 
                  />
                </div>
             )}
             {searchStatus === 'COMPLETED' && (
                <div className="animate-fade-in">
                   <div className="flex justify-between mb-8 items-center border-b border-white/5 pb-4">
                     <p className="text-amber-500 font-bold tracking-widest text-xs uppercase">Found {searchResults.length} matches</p>
                     <button onClick={() => setSearchStatus('IDLE')} className="text-xs text-white underline font-bold">New Search</button>
                   </div>
                   <div className="columns-2 md:columns-4 lg:columns-5 gap-4 space-y-4">
                     {searchResults.map(img => (
                       <div 
                         key={img.id} 
                         className="break-inside-avoid relative glass rounded-3xl overflow-hidden cursor-pointer group hover:scale-[1.02] transition-transform duration-300"
                         onClick={() => setPreviewImage(img.image_path)}
                       >
                         <img 
                           src={img.image_path} 
                           className="w-full h-auto block" 
                           alt="Search result"
                           onError={(e) => {
                             e.currentTarget.src = "https://placehold.co/400x600/1e293b/amber?text=Error";
                           }}
                         />
                         <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                            <span className="text-white font-bold text-xs uppercase tracking-widest">View Full</span>
                         </div>
                       </div>
                     ))}
                   </div>
                   {searchResults.length === 0 && (
                      <div className="py-20 text-center glass rounded-3xl border-2 border-dashed border-white/5 mt-8">
                        <p className="text-slate-500 italic">No matching faces found. Try a different photo.</p>
                      </div>
                   )}
                </div>
             )}
          </div>
        )}
      </main>

       <footer className="py-16 border-t border-white/5 text-center space-y-8">
        <div className="flex flex-wrap justify-center gap-6 md:gap-12 px-6">
          <a href={`tel:${CONTACT_INFO.phone}`} className="flex items-center gap-3 text-slate-400 hover:text-amber-500 transition group">
            <div className="p-2 glass rounded-full border border-white/5 group-hover:border-amber-500/50 transition">
              <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l2.18-2.18a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"></path></svg>
            </div>
            <span className="text-sm font-bold tracking-wider">{CONTACT_INFO.phone}</span>
          </a>
          <a href={`mailto:${CONTACT_INFO.email}`} className="flex items-center gap-3 text-slate-400 hover:text-amber-500 transition group">
            <div className="p-2 glass rounded-full border border-white/5 group-hover:border-amber-500/50 transition">
              <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"></path><polyline points="22,6 12,13 2,6"></polyline></svg>
            </div>
            <span className="text-sm font-bold tracking-wider">{CONTACT_INFO.email}</span>
          </a>
          <a href={CONTACT_INFO.whatsapp} target="_blank" rel="noopener noreferrer" className="flex items-center gap-3 text-slate-400 hover:text-amber-500 transition group">
            <div className="p-2 glass rounded-full border border-white/5 group-hover:border-amber-500/50 transition">
              <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 1 1-7.6-14 8.38 8.38 0 0 1 3.8.9L21 3z"></path></svg>
            </div>
            <span className="text-sm font-bold tracking-wider">WhatsApp</span>
          </a>
          <a href={CONTACT_INFO.instagram} target="_blank" rel="noopener noreferrer" className="flex items-center gap-3 text-slate-400 hover:text-amber-500 transition group">
             <div className="p-2 glass rounded-full border border-white/5 group-hover:border-amber-500/50 transition">
               <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="2" width="20" height="20" rx="5" ry="5"></rect><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"></path><line x1="17.5" y1="6.5" x2="17.51" y2="6.5"></line></svg>
             </div>
            <span className="text-sm font-bold tracking-wider">Instagram</span>
          </a>
        </div>

        <div className="flex flex-col items-center gap-3">
          <div className="w-24 h-[1px] bg-gradient-to-r from-transparent via-amber-500/50 to-transparent"></div>
          <p className="text-slate-500 text-[10px] md:text-xs uppercase tracking-[0.4em] font-bold">
            &copy; 2026 MK Photography BHOGADEET &bull; Luxury Wedding Excellence
          </p>
          <div className="mt-2 group">
            <span className="text-slate-600 text-[9px] uppercase tracking-widest block mb-1">Architecture & Engineering</span>
            <a 
              href="https://sardarfullstack.netlify.app/" 
              target="_blank" 
              rel="noopener noreferrer" 
              className="text-amber-500/40 group-hover:text-amber-500 transition duration-500 font-bold uppercase tracking-[0.2em] text-[10px]"
            >
              Developed by <span className="underline decoration-amber-500/20 underline-offset-4">Sardar Sain</span>
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default App;
