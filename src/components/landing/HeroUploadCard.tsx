'use client';

import React, { useState, useRef } from 'react';
import { useRouter } from 'next/navigation';
import {
  UploadCloud,
  ArrowUp,
  Sparkles,
  X,
  CheckCircle2,
  ImageIcon,
} from 'lucide-react';
import exifr from 'exifr';

interface HeroUploadCardProps {
  onDirectInvestigate?: (imageDataUrl: string, hint: string) => void;
}

export const HeroUploadCard: React.FC<HeroUploadCardProps> = ({ onDirectInvestigate }) => {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const dropzoneRef = useRef<HTMLDivElement>(null);
  const modeDropdownRef = useRef<HTMLDivElement>(null);

  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [hintText, setHintText] = useState<string>('');
  const [isDragging, setIsDragging] = useState<boolean>(false);
  const [selectedMode, setSelectedMode] = useState<'fast' | 'deep'>('fast');
  const [showModeDropdown, setShowModeDropdown] = useState<boolean>(false);
  const [exifGpsFound, setExifGpsFound] = useState<string | null>(null);

  // Close dropdown on outside click
  React.useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (modeDropdownRef.current && !modeDropdownRef.current.contains(e.target as Node)) {
        setShowModeDropdown(false);
      }
    };
    if (showModeDropdown) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [showModeDropdown]);

  // 3D Cursor Follow & Tilt Physics State
  const [mousePos, setMousePos] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [isHovered, setIsHovered] = useState<boolean>(false);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!dropzoneRef.current) return;
    const rect = dropzoneRef.current.getBoundingClientRect();
    const x = (e.clientX - rect.left - rect.width / 2) / (rect.width / 2);
    const y = (e.clientY - rect.top - rect.height / 2) / (rect.height / 2);
    setMousePos({ x, y });
  };

  const handleMouseEnter = () => setIsHovered(true);

  const handleMouseLeave = () => {
    setIsHovered(false);
    setMousePos({ x: 0, y: 0 });
  };

  const processFile = async (file: File) => {
    if (!file) return;

    if (file.size > 15 * 1024 * 1024) {
      alert('File size exceeds 15MB limit.');
      return;
    }

    const reader = new FileReader();
    reader.onload = async (e) => {
      const dataUrl = e.target?.result as string;
      setSelectedImage(dataUrl);

      // Client-side fast EXIF inspection
      try {
        const parsed = await exifr.parse(file, { gps: true });
        if (parsed && typeof parsed.latitude === 'number') {
          setExifGpsFound(`${parsed.latitude.toFixed(4)}°, ${parsed.longitude.toFixed(4)}°`);
        } else {
          setExifGpsFound(null);
        }
      } catch (err) {
        setExifGpsFound(null);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) processFile(file);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) processFile(file);
  };

  const handleLaunch = () => {
    if (!selectedImage) return;

    try {
      sessionStorage.setItem('winkygeo_target_image', selectedImage);
      sessionStorage.setItem('winkygeo_target_hint', hintText);
      sessionStorage.setItem('winkygeo_target_mode', selectedMode);
    } catch (e) {
      console.warn('Storage quota note:', e);
    }

    if (onDirectInvestigate) {
      onDirectInvestigate(selectedImage, hintText);
    } else {
      router.push('/investigate');
    }
  };

  const handleClearImage = (e: React.MouseEvent) => {
    e.stopPropagation();
    setSelectedImage(null);
    setExifGpsFound(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  return (
    <div className="w-full max-w-4xl mx-auto">
      {/* Outer Container with Exact Liquid Glass High-Frost Design */}
      <div className="liquid-glass-frost rounded-2xl sm:rounded-3xl p-3.5 sm:p-7 shadow-[0_0_80px_rgba(0,0,0,0.6)] transition-all !overflow-visible">
        {/* Hidden File Input */}
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*,video/*"
          className="hidden"
          onChange={handleFileChange}
        />

        {/* Dropzone Area with Cursor Follow (No 3D Tilt) */}
        <div
          ref={dropzoneRef}
          onMouseMove={handleMouseMove}
          onMouseEnter={handleMouseEnter}
          onMouseLeave={handleMouseLeave}
          onClick={() => !selectedImage && fileInputRef.current?.click()}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          style={{
            transform: isHovered
              ? `translate(${mousePos.x * 6}px, ${mousePos.y * 6}px)`
              : 'translate(0px, 0px)',
            transition: isHovered
              ? 'transform 0.12s ease-out'
              : 'transform 0.5s cubic-bezier(0.16, 1, 0.3, 1)',
          }}
          className={`relative rounded-xl sm:rounded-2xl flex flex-col items-center justify-center overflow-hidden will-change-transform h-[260px] sm:h-[440px] md:h-[480px] ${
            selectedImage
              ? 'border border-white/15 bg-black/50 p-0'
              : `border-2 border-dashed p-4 sm:p-6 text-center cursor-pointer ${
                  isDragging
                    ? 'border-cyan-400 bg-cyan-950/20 scale-[0.99]'
                    : 'border-white/10 hover:border-white/25 bg-white/[0.015] hover:bg-white/[0.03]'
                }`
          }`}
        >
          {selectedImage ? (
            /* Edge-to-Edge Adaptive Preview (Fills Space with Cursor Follow) */
            <div className="relative w-full h-full flex items-center justify-center overflow-hidden rounded-xl sm:rounded-2xl group">
              {/* Ambient Background Fill Layer */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={selectedImage}
                alt=""
                className="absolute inset-0 w-full h-full object-cover blur-2xl scale-110 opacity-35 pointer-events-none"
              />

              {/* Main Image with Subtle Cursor Tracking */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={selectedImage}
                alt="Target Preview"
                style={{
                  transform: isHovered
                    ? `translate(${mousePos.x * 3}px, ${mousePos.y * 3}px)`
                    : 'translate(0px, 0px)',
                  transition: isHovered ? 'transform 0.12s ease-out' : 'transform 0.5s ease-out',
                }}
                className="relative z-0 w-full h-full object-contain sm:object-cover rounded-lg sm:rounded-xl shadow-2xl select-none"
              />

              {/* Top-Right Clear Button (Firmly Anchored to Top Right) */}
              <button
                type="button"
                onClick={handleClearImage}
                className="absolute top-2.5 right-2.5 sm:top-4 sm:right-4 p-2 sm:p-2.5 rounded-full liquid-glass-btn bg-slate-950/75 hover:bg-slate-900/95 text-slate-200 hover:text-red-400 hover:border-red-500/80 transition-all shadow-[0_4px_20px_rgba(0,0,0,0.75)] z-30 cursor-pointer"
                title="Remove image"
              >
                <X className="w-3.5 h-3.5 sm:w-4 sm:h-4 stroke-[2.4]" />
              </button>

              {/* Bottom-Left Status Badges */}
              <div className="absolute bottom-2.5 left-2.5 sm:bottom-3 sm:left-3 flex flex-wrap gap-1.5 sm:gap-2 z-20">
                <div className="flex items-center space-x-1.5 px-2.5 sm:px-3.5 py-1 sm:py-1.5 rounded-full liquid-glass bg-black/60 backdrop-blur-xl text-[10px] sm:text-xs font-mono text-slate-100 shadow-xl border border-white/10">
                  <ImageIcon className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-cyan-400" />
                  <span>Target Loaded</span>
                </div>

                {exifGpsFound && (
                  <div className="flex items-center space-x-1.5 px-2.5 sm:px-3.5 py-1 sm:py-1.5 rounded-full bg-emerald-950/90 border border-emerald-500/60 text-[10px] sm:text-xs font-mono text-emerald-300 shadow-xl backdrop-blur-xl">
                    <CheckCircle2 className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-emerald-400" />
                    <span>GPS: {exifGpsFound}</span>
                  </div>
                )}
              </div>
            </div>
          ) : (
            /* Default Dropzone Visual with Subtle Interactive Floating Float */
            <div
              style={{
                transform: isHovered
                  ? `translateX(${mousePos.x * 5}px) translateY(${mousePos.y * 5}px)`
                  : 'translateX(0px) translateY(0px)',
                transition: isHovered ? 'transform 0.12s ease-out' : 'transform 0.5s ease-out',
              }}
              className="space-y-3 sm:space-y-4 max-w-md pointer-events-none select-none px-2 sm:px-0"
            >
              <div className="w-11 h-11 sm:w-14 sm:h-14 rounded-xl sm:rounded-2xl liquid-glass flex items-center justify-center mx-auto text-cyan-400 shadow-[0_0_25px_rgba(0,240,255,0.15)] group-hover:scale-105 transition-transform">
                <UploadCloud className="w-5 h-5 sm:w-7 sm:h-7" />
              </div>

              <div className="space-y-1 sm:space-y-1.5">
                <h3 className="text-sm sm:text-lg font-bold text-slate-100 tracking-wide font-sans">
                  Drop your image or video here
                </h3>
                <p className="text-xs sm:text-sm text-slate-400 font-medium">
                  or <span className="text-cyan-400 underline underline-offset-4 decoration-cyan-500/40 hover:text-cyan-300">click to browse</span>
                </p>
              </div>

              <p className="text-[10px] sm:text-[11px] font-mono text-slate-500">
                Up to 15 MB total per upload (jpg, png, webp, heic)
              </p>
            </div>
          )}
        </div>

        {/* Bottom Context Capsule Input Bar */}
        <div className="mt-3 sm:mt-4 relative flex items-center h-[46px] sm:h-[56px] liquid-glass rounded-full px-3 sm:px-5 shadow-[inset_0_1px_1.5px_rgba(255,255,255,0.12),0_8px_30px_rgba(0,0,0,0.5)] transition-all !overflow-visible z-30">
          <input
            type="text"
            value={hintText}
            onChange={(e) => setHintText(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && selectedImage && handleLaunch()}
            placeholder="Add context (country, source, etc.)..."
            className="flex-1 bg-transparent text-[11px] sm:text-sm font-sans text-slate-100 placeholder:text-slate-400/70 focus:outline-none pr-2 sm:pr-3 min-w-0"
          />

          <div className="flex items-center space-x-1.5 sm:space-x-2 shrink-0">
            {/* Mode Selector Pill ("⚡ Fast ▾" / "⚛ Agent ▾") */}
            <div ref={modeDropdownRef} className="relative z-50">
              <button
                type="button"
                onClick={() => setShowModeDropdown(!showModeDropdown)}
                className="h-[30px] sm:h-[34px] px-2.5 sm:px-3.5 rounded-full bg-white/[0.07] hover:bg-white/[0.12] border border-white/10 flex items-center space-x-1 sm:space-x-2 text-[11px] sm:text-xs font-sans font-medium text-slate-200 transition-all cursor-pointer select-none"
              >
                {selectedMode === 'fast' ? (
                  <svg xmlns="http://www.w3.org/2000/svg" height="13px" viewBox="0 -960 960 960" width="13px" fill="currentColor" className="text-cyan-400">
                    <path d="m422-232 207-248H469l29-227-185 267h139l-30 208ZM320-80l40-280H160l360-520h80l-40 320h240L400-80h-80Zm151-390Z" />
                  </svg>
                ) : (
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="w-3.5 h-3.5 text-purple-400">
                    <circle cx="12" cy="12" r="2.2" fill="currentColor" stroke="none" />
                    <ellipse cx="12" cy="12" rx="9" ry="4.8" transform="rotate(45 12 12)" />
                    <ellipse cx="12" cy="12" rx="9" ry="4.8" transform="rotate(-45 12 12)" />
                  </svg>
                )}
                <span className="capitalize">{selectedMode === 'fast' ? 'Fast' : 'Agent'}</span>
                <span className="text-[9px] sm:text-[10px] text-slate-400 ml-0.5">▾</span>
              </button>

              {/* Mode Dropdown Popup */}
              {showModeDropdown && (
                <div
                  className="absolute right-0 bottom-full mb-3 w-64 rounded-2xl p-1.5 shadow-[0_20px_50px_rgba(0,0,0,0.95),0_0_0_1px_rgba(255,255,255,0.15)] z-50 font-sans text-xs space-y-1.5 animate-in fade-in zoom-in-95 duration-150"
                  style={{
                    background: 'linear-gradient(180deg, rgba(20, 26, 42, 0.96) 0%, rgba(10, 14, 26, 0.98) 100%)',
                    backdropFilter: 'blur(28px)',
                    WebkitBackdropFilter: 'blur(28px)',
                  }}
                >
                  {/* Fast Mode Option */}
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedMode('fast');
                      setShowModeDropdown(false);
                    }}
                    className={`w-full text-left p-2.5 rounded-xl flex items-center justify-between transition-all cursor-pointer ${
                      selectedMode === 'fast'
                        ? 'bg-cyan-500/15 text-cyan-200 border border-cyan-500/40 shadow-[0_0_15px_rgba(0,240,255,0.15)]'
                        : 'text-slate-300 hover:bg-white/[0.06] border border-transparent'
                    }`}
                  >
                    <div className="flex items-center space-x-3">
                      <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${selectedMode === 'fast' ? 'bg-cyan-500/20 text-cyan-400 shadow-[0_0_10px_rgba(0,240,255,0.3)]' : 'bg-white/5 text-slate-400'}`}>
                        <svg xmlns="http://www.w3.org/2000/svg" height="20px" viewBox="0 -960 960 960" width="20px" fill="currentColor">
                          <path d="m422-232 207-248H469l29-227-185 267h139l-30 208ZM320-80l40-280H160l360-520h80l-40 320h240L400-80h-80Zm151-390Z" />
                        </svg>
                      </div>
                      <div>
                        <span className="font-semibold block text-slate-100 text-xs">Fast Mode</span>
                        <span className="text-[10px] text-slate-400 font-mono">Gemini 3.1 Flash Lite</span>
                      </div>
                    </div>
                    {selectedMode === 'fast' && (
                      <div className="w-2 h-2 rounded-full bg-cyan-400 shadow-[0_0_8px_#00f0ff]" />
                    )}
                  </button>

                  {/* Agent Mode Option */}
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedMode('deep');
                      setShowModeDropdown(false);
                    }}
                    className={`w-full text-left p-2.5 rounded-xl flex items-center justify-between transition-all cursor-pointer ${
                      selectedMode === 'deep'
                        ? 'bg-purple-500/15 text-purple-200 border border-purple-500/40 shadow-[0_0_15px_rgba(168,85,247,0.2)]'
                        : 'text-slate-300 hover:bg-white/[0.06] border border-transparent'
                    }`}
                  >
                    <div className="flex items-center space-x-3">
                      <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${selectedMode === 'deep' ? 'bg-purple-500/20 text-purple-400 shadow-[0_0_10px_rgba(168,85,247,0.4)]' : 'bg-white/5 text-slate-400'}`}>
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="w-[20px] h-[20px]">
                          <circle cx="12" cy="12" r="2.2" fill="currentColor" stroke="none" />
                          <ellipse cx="12" cy="12" rx="9" ry="4.8" transform="rotate(45 12 12)" />
                          <ellipse cx="12" cy="12" rx="9" ry="4.8" transform="rotate(-45 12 12)" />
                        </svg>
                      </div>
                      <div>
                        <span className="font-semibold block text-slate-100 text-xs">Agent Mode</span>
                        <span className="text-[10px] text-slate-400 font-mono">Multi-Agent + Google Search</span>
                      </div>
                    </div>
                    {selectedMode === 'deep' && (
                      <div className="w-2 h-2 rounded-full bg-purple-400 shadow-[0_0_8px_#c084fc]" />
                    )}
                  </button>
                </div>
              )}
            </div>

            {/* Circular Launch Arrow Button */}
            <button
              type="button"
              disabled={!selectedImage}
              onClick={handleLaunch}
              className={`w-[34px] h-[34px] sm:w-[36px] sm:h-[36px] rounded-full flex items-center justify-center transition-all ${selectedImage
                  ? 'bg-cyan-400 hover:bg-cyan-300 text-slate-950 shadow-[0_0_20px_rgba(0,240,255,0.6)] active:scale-95 cursor-pointer'
                  : 'bg-white/[0.07] text-slate-400/80 border border-white/10 hover:bg-white/10 cursor-not-allowed'
                }`}
              title={selectedImage ? 'Start Geolocation Investigation' : 'Upload an image first'}
            >
              <ArrowUp className="w-4 h-4 stroke-[2.4]" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default HeroUploadCard;
