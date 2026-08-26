'use client';

import React, { useState, useRef } from 'react';
import { UploadCloud, Image as ImageIcon, Sparkles, CheckCircle, Crosshair, AlertCircle, Camera } from 'lucide-react';
import exifr from 'exifr';
import { ExifData } from '@/lib/types/osint';

interface ImageUploaderProps {
  onAnalyze: (imageDataUrl: string) => void;
  isProcessing: boolean;
}

// High-detail curated demo presets
const PRESET_SAMPLES = [
  {
    id: 'tokyo',
    name: 'Tokyo Shibuya Crossing',
    tag: 'OCR & Urban Architecture',
    // Realistic SVG data URL representation of Shibuya Crossing for instant zero-dependency testing
    imageUrl: 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="800" height="500" viewBox="0 0 800 500"><rect width="800" height="500" fill="%230f172a"/><rect x="50" y="80" width="300" height="350" fill="%231e293b" stroke="%2338bdf8" stroke-width="2"/><text x="80" y="140" fill="%2338bdf8" font-family="sans-serif" font-size="28" font-weight="bold">SHIBUYA 109</text><text x="80" y="180" fill="%23f43f5e" font-family="sans-serif" font-size="24">道玄坂 (Dogenzaka)</text><rect x="420" y="80" width="320" height="220" fill="%231e293b" stroke="%2310b981" stroke-width="2"/><text x="440" y="140" fill="%2310b981" font-family="sans-serif" font-size="26" font-weight="bold">TSUTAYA / STARBUCKS</text><text x="440" y="180" fill="%2394a3b8" font-family="sans-serif" font-size="18">www.starbucks.co.jp</text><path d="M 0 420 L 800 420" stroke="%23ffffff" stroke-width="8" stroke-dasharray="20,15"/><path d="M 150 350 L 350 490 M 200 350 L 400 490 M 250 350 L 450 490" stroke="%23ffffff" stroke-width="6"/><rect x="550" y="380" width="120" height="50" fill="%23ffffff" rx="4"/><text x="565" y="415" fill="%23000000" font-family="sans-serif" font-size="18" font-weight="bold">品川 300</text></svg>',
  },
  {
    id: 'amalfi',
    name: 'Amalfi Coast Road, Italy',
    tag: 'SunCalc & Flora Biome',
    imageUrl: 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="800" height="500" viewBox="0 0 800 500"><rect width="800" height="500" fill="%230284c7"/><path d="M 0 250 Q 200 150 400 300 T 800 220 L 800 500 L 0 500 Z" fill="%2378716c"/><circle cx="700" cy="100" r="50" fill="%23facc15" opacity="0.9"/><path d="M 50 350 Q 300 320 600 420 L 800 480" stroke="%23334155" stroke-width="60" fill="none"/><path d="M 50 350 Q 300 320 600 420 L 800 480" stroke="%23ffffff" stroke-width="4" stroke-dasharray="15,15" fill="none"/><text x="100" y="440" fill="%23ffffff" font-family="sans-serif" font-size="22" font-weight="bold">Ristorante La Terrazza - Costiera Amalfitana</text><text x="100" y="470" fill="%23cbd5e1" font-family="sans-serif" font-size="16">Via Panoramica 14, SS163</text></svg>',
  },
  {
    id: 'gps_sample',
    name: 'Direct EXIF GPS Geotag',
    tag: 'Hardware GPS Fix (Eiffel Tower)',
    imageUrl: 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="800" height="500" viewBox="0 0 800 500"><rect width="800" height="500" fill="%230f172a"/><polygon points="400,60 360,400 440,400" fill="%23b45309" stroke="%23fbbf24" stroke-width="2"/><rect x="340" y="240" width="120" height="20" fill="%23fbbf24"/><rect x="300" y="380" width="200" height="40" fill="%2378350f"/><text x="60" y="100" fill="%2338bdf8" font-family="sans-serif" font-size="24" font-weight="bold">Champ de Mars, 75007 Paris</text><text x="60" y="140" fill="%2394a3b8" font-family="sans-serif" font-size="16">EXIF GPS Header: 48.8584° N, 2.2945° E (Alt: 35m)</text></svg>',
    forcedGps: { lat: 48.8584, lon: 2.2945, alt: 35, make: 'Sony', model: 'Alpha 7 IV' },
  },
];

export const ImageUploader: React.FC<ImageUploaderProps> = ({ onAnalyze, isProcessing }) => {
  const [selectedImage, setSelectedImage] = useState<string | null>(PRESET_SAMPLES[0].imageUrl);
  const [quickExif, setQuickExif] = useState<ExifData | null>(null);
  const [activePreset, setActivePreset] = useState<string>('tokyo');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = async (event) => {
      const dataUrl = event.target?.result as string;
      setSelectedImage(dataUrl);
      setActivePreset('');

      // Fast client-side EXIF inspection
      try {
        const parsed = await exifr.parse(file, { gps: true });
        if (parsed && typeof parsed.latitude === 'number') {
          setQuickExif({
            hasGps: true,
            latitude: parsed.latitude,
            longitude: parsed.longitude,
            cameraMake: parsed.Make,
            cameraModel: parsed.Model,
            timestamp: parsed.DateTimeOriginal ? new Date(parsed.DateTimeOriginal).toISOString() : undefined,
          });
        } else {
          setQuickExif({ hasGps: false });
        }
      } catch (err) {
        setQuickExif({ hasGps: false });
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSelectPreset = (preset: typeof PRESET_SAMPLES[0]) => {
    setSelectedImage(preset.imageUrl);
    setActivePreset(preset.id);
    if (preset.forcedGps) {
      setQuickExif({
        hasGps: true,
        latitude: preset.forcedGps.lat,
        longitude: preset.forcedGps.lon,
        altitudeMeters: preset.forcedGps.alt,
        cameraMake: preset.forcedGps.make,
        cameraModel: preset.forcedGps.model,
      });
    } else {
      setQuickExif({ hasGps: false });
    }
  };

  const handleRunAnalysis = () => {
    if (selectedImage) {
      onAnalyze(selectedImage);
    }
  };

  return (
    <div className="glass-panel rounded-xl p-5 border border-slate-800 space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <Crosshair className="w-4 h-4 text-cyan-400" />
          <h2 className="text-sm font-semibold text-slate-200 font-mono uppercase tracking-wider">
            Target Media Ingestion
          </h2>
        </div>
        <span className="text-[11px] font-mono text-slate-400">Step 1: Input & Parsing</span>
      </div>

      {/* Preset Test Images */}
      <div>
        <label className="text-[11px] font-mono text-slate-400 block mb-2">
          Select Test Preset or Upload Custom Photo / Frame:
        </label>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
          {PRESET_SAMPLES.map((preset) => (
            <button
              key={preset.id}
              onClick={() => handleSelectPreset(preset)}
              className={`p-2.5 rounded-lg border text-left transition-all ${
                activePreset === preset.id
                  ? 'bg-cyan-950/40 border-cyan-500/80 shadow-[0_0_12px_rgba(0,240,255,0.15)]'
                  : 'bg-slate-900/60 border-slate-800 hover:border-slate-700'
              }`}
            >
              <div className="text-xs font-semibold text-slate-200 truncate">{preset.name}</div>
              <div className="text-[10px] font-mono text-cyan-400/90 mt-0.5">{preset.tag}</div>
            </button>
          ))}
        </div>
      </div>

      {/* Image Preview & Drop Area */}
      <div
        onClick={() => fileInputRef.current?.click()}
        className="relative group cursor-pointer border-2 border-dashed border-slate-700 hover:border-cyan-500/60 rounded-xl p-4 bg-slate-950/40 flex flex-col items-center justify-center min-h-[220px] transition-all overflow-hidden"
      >
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={handleFileChange}
        />

        {selectedImage ? (
          <div className="relative w-full h-[220px] rounded-lg overflow-hidden flex items-center justify-center bg-slate-900">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={selectedImage}
              alt="Target Ingestion"
              className="max-h-full max-w-full object-contain rounded"
            />

            {/* Overlay Status Badge */}
            <div className="absolute top-2 right-2 flex items-center space-x-1 px-2 py-1 rounded bg-slate-950/80 backdrop-blur-md border border-slate-700 text-[10px] font-mono text-slate-300">
              <ImageIcon className="w-3 h-3 text-cyan-400" />
              <span>Target Loaded</span>
            </div>

            {/* Fast EXIF Hit Notification */}
            {quickExif?.hasGps && (
              <div className="absolute bottom-2 left-2 flex items-center space-x-1.5 px-2.5 py-1 rounded-md bg-emerald-950/90 border border-emerald-500/50 text-[11px] font-mono text-emerald-300 shadow-lg">
                <CheckCircle className="w-3.5 h-3.5 text-emerald-400" />
                <span>EXIF GPS Detected: {quickExif.latitude?.toFixed(4)}, {quickExif.longitude?.toFixed(4)}</span>
              </div>
            )}
          </div>
        ) : (
          <div className="text-center space-y-2">
            <div className="w-12 h-12 rounded-full bg-slate-900 border border-slate-800 flex items-center justify-center mx-auto text-slate-400 group-hover:text-cyan-400 transition-colors">
              <UploadCloud className="w-6 h-6" />
            </div>
            <p className="text-xs text-slate-300 font-medium">
              Click to browse or drop an image / video frame
            </p>
            <p className="text-[10px] font-mono text-slate-500">
              Supports JPEG, PNG, WEBP, HEIC with raw EXIF metadata layers
            </p>
          </div>
        )}
      </div>

      {/* Action Button */}
      <button
        onClick={handleRunAnalysis}
        disabled={!selectedImage || isProcessing}
        className={`w-full py-3 px-4 rounded-xl font-mono text-xs font-bold uppercase tracking-wider flex items-center justify-center space-x-2 transition-all ${
          isProcessing
            ? 'bg-slate-800 text-slate-500 cursor-not-allowed border border-slate-700'
            : 'bg-cyan-500 hover:bg-cyan-400 text-slate-950 shadow-[0_0_20px_rgba(0,240,255,0.3)] active:scale-[0.99]'
        }`}
      >
        <Sparkles className={`w-4 h-4 ${isProcessing ? 'animate-spin' : ''}`} />
        <span>{isProcessing ? 'Running 7-Agent OSINT Pipeline...' : 'Execute Parallel Geolocation Pipeline'}</span>
      </button>
    </div>
  );
};
