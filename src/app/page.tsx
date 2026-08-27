'use client';

import React from 'react';
import { useRouter } from 'next/navigation';
import { LandingNavbar } from '@/components/landing/LandingNavbar';
import { HeroUploadCard } from '@/components/landing/HeroUploadCard';
import { Features } from '@/components/landing/Features';
import { LiquidGlassButton } from '@/components/ui/LiquidGlassButton';
import { LightTunnel } from '@/components/ui/LightTunnel';
import {
  FileSearch,
  Eye,
  Type,
  Sun,
  MapPin,
  Satellite,
  BrainCircuit,
  Zap,
  Globe2,
  ArrowRight,
  Shield,
  Layers,
  Sparkles,
} from 'lucide-react';

const PRESET_SAMPLES = [
  {
    name: 'Wazir Khan Mosque, Lahore',
    tag: 'Historic Architecture & Minarets',
    hint: 'Distinctive kashi-kari tile work on minarets and historic domes in South Asia',
    imageUrl:
      'https://images.unsplash.com/photo-1587974928442-77dc3e0dba72?q=80&w=800&auto=format&fit=crop',
  },
  {
    name: 'Amalfi Coast Highway, Italy',
    tag: 'SunCalc & Biome',
    hint: 'Cliffside coastal Mediterranean roadway overlooking the sea with midday sun',
    imageUrl:
      'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="800" height="500" viewBox="0 0 800 500"><rect width="800" height="500" fill="%230284c7"/><path d="M 0 250 Q 200 150 400 300 T 800 220 L 800 500 L 0 500 Z" fill="%2378716c"/><circle cx="700" cy="100" r="50" fill="%23facc15" opacity="0.9"/><path d="M 50 350 Q 300 320 600 420 L 800 480" stroke="%23334155" stroke-width="60" fill="none"/><path d="M 50 350 Q 300 320 600 420 L 800 480" stroke="%23ffffff" stroke-width="4" stroke-dasharray="15,15" fill="none"/><text x="100" y="440" fill="%23ffffff" font-family="sans-serif" font-size="22" font-weight="bold">Ristorante La Terrazza - Costiera Amalfitana</text><text x="100" y="470" fill="%23cbd5e1" font-family="sans-serif" font-size="16">Via Panoramica 14, SS163</text></svg>',
  },
  {
    name: 'Champ de Mars, Paris',
    tag: 'EXIF GPS Geotag',
    hint: 'Hardware camera GPS metadata embedded in original binary file',
    imageUrl:
      'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="800" height="500" viewBox="0 0 800 500"><rect width="800" height="500" fill="%230f172a"/><polygon points="400,60 360,400 440,400" fill="%23b45309" stroke="%23fbbf24" stroke-width="2"/><rect x="340" y="240" width="120" height="20" fill="%23fbbf24"/><rect x="300" y="380" width="200" height="40" fill="%2378350f"/><text x="60" y="100" fill="%2338bdf8" font-family="sans-serif" font-size="24" font-weight="bold">Champ de Mars, 75007 Paris</text><text x="60" y="140" fill="%2394a3b8" font-family="sans-serif" font-size="16">EXIF GPS Header: 48.8584° N, 2.2945° E (Alt: 35m)</text></svg>',
  },
];

const AGENTS = [
  {
    icon: FileSearch,
    name: 'EXIF Metadata Forensics',
    desc: 'Extracts embedded hardware GPS coordinates, camera model, and timestamp layers instantly.',
    tech: 'exifr binary parser',
  },
  {
    icon: Eye,
    name: 'Visual Scene & Architecture',
    desc: 'Analyzes roof designs, utility pole insulator styles, road markings, and driving side (LHD/RHD).',
    tech: 'Gemini 3.1 Flash Lite',
  },
  {
    icon: Type,
    name: 'Multilingual OCR & Text',
    desc: 'Transcribes Kanji, Arabic, Cyrillic, Greek, and Latin storefronts, street markers, and TLDs.',
    tech: 'Vision OCR Extractor',
  },
  {
    icon: Sun,
    name: 'Solar & Shadow Modeling',
    desc: 'Calculates solar azimuth and elevation to estimate time of day and validate hemisphere consistency.',
    tech: 'SunCalc Engine',
  },
  {
    icon: MapPin,
    name: 'OSINT GeoSearch',
    desc: 'Executes targeted spatial queries against global OpenStreetMap and Nominatim databases.',
    tech: 'OSM Overpass / Nominatim',
  },
  {
    icon: Satellite,
    name: 'Satellite Alignment',
    desc: 'Retrieves overhead ESRI World Imagery satellite tiles to verify rooftop and intersection contours.',
    tech: 'ESRI World Imagery',
  },
  {
    icon: BrainCircuit,
    name: 'Lead Reasoner & Ranker',
    desc: 'Synthesizes all evidence, resolves contradictions, and assigns statistical confidence scores.',
    tech: 'Bayesian LLM Reasoner',
  },
];

export default function LandingPage() {
  const router = useRouter();

  const handleLaunchPreset = (preset: typeof PRESET_SAMPLES[0]) => {
    try {
      sessionStorage.setItem('winkygeo_target_image', preset.imageUrl);
      sessionStorage.setItem('winkygeo_target_hint', preset.hint);
      sessionStorage.setItem('winkygeo_target_mode', 'fast');
    } catch (e) {
      console.warn('Storage error:', e);
    }
    router.push('/investigate');
  };

  return (
    <div className="min-h-screen bg-[#050813] text-slate-100 flex flex-col selection:bg-cyan-500/30 selection:text-cyan-200 relative overflow-x-hidden font-sans">
      {/* Dynamic React Bits LightTunnel Full-Page Background */}
      <div className="fixed inset-0 w-full h-full pointer-events-none z-0 overflow-hidden">
        <LightTunnel
          cableColor="#8440c5"
          pulseColor="#b72bb6"
          tunnelColor="#5227FF"
          tunnelOpacity={0}
          speed={0.05}
          flowDirection="inward"
          pulseSpeed={2}
          pulseLength={0.28}
          pulseBlend={1}
          pulseWidth={1}
          cableCount={20}
          thickness={0.35}
          rimWidth={0.15}
          waviness={0.3}
          sway={0.5}
          size={1.0}
          centerX={0.0}
          centerY={0.0}
          glow={1.0}
          fadeNear={0.5}
          fadeFar={2}
          brightness={1.0}
          colorVariance={true}
          grain={true}
          grainIntensity={0.05}
          opacity={0.85}
          mouseInteraction={true}
          mouseStrength={0.1}
        />
        {/* Ambient Dark Overlay to maintain ultra-crisp foreground contrast */}
        <div className="absolute inset-0 bg-[#050813]/45 pointer-events-none" />
      </div>

      {/* Floating Capsule Liquid Glass Navbar */}
      <LandingNavbar />

      {/* Main Hero Section */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-3.5 sm:px-6 lg:px-8 pt-24 sm:pt-36 pb-16 sm:pb-20 flex flex-col items-center justify-center text-center z-10 space-y-6 sm:space-y-9">
        {/* Top Intelligence Pill with Liquid Glass */}
        <div className="liquid-glass rounded-full px-3 sm:px-4 py-1 sm:py-1.5 inline-flex items-center space-x-1.5 sm:space-x-2 text-[10.5px] sm:text-xs font-mono text-cyan-300 shadow-[0_0_20px_rgba(0,240,255,0.2)] max-w-full">
          <Zap className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-cyan-400 shrink-0" />
          <span className="truncate hidden sm:inline">7-Agent Parallel OSINT Pipeline • Gemini 3.1 Flash Lite</span>
          <span className="truncate sm:hidden">7-Agent OSINT Pipeline • Gemini 3.1</span>
        </div>

        {/* Hero Title */}
        <div className="space-y-2.5 sm:space-y-4 max-w-4xl px-2 sm:px-0">
          <h1 className="text-2xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-slate-100 leading-[1.2] sm:leading-[1.15]">
            Autonomous <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 via-sky-300 to-blue-500">OSINT Geolocation</span> Intelligence
          </h1>
          <p className="text-xs sm:text-base md:text-lg text-slate-400 max-w-2xl mx-auto font-sans leading-relaxed">
            Decompose any photo or video frame into geographic coordinates, satellite geometry matches, and a step-by-step verifiable reasoning chain.
          </p>
        </div>

        {/* Hero Upload Card (Liquid Glass) */}
        <div className="w-full pt-0 sm:pt-1">
          <HeroUploadCard />
        </div>

        {/* Quick Preload Scenario Chips with Liquid Glass */}
        <div className="w-full max-w-4xl text-left pt-2 sm:pt-3 space-y-2.5">
          <span className="text-[11px] sm:text-xs font-mono uppercase tracking-wider text-slate-400 block text-center sm:text-left">
            Or test with preloaded intelligence scenarios:
          </span>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 sm:gap-3.5">
            {PRESET_SAMPLES.map((preset, idx) => (
              <button
                key={idx}
                onClick={() => handleLaunchPreset(preset)}
                className="liquid-glass rounded-2xl p-4 text-left transition-all duration-300 hover:scale-[1.02] group shadow-lg cursor-pointer"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-200 group-hover:text-cyan-300 transition-colors">
                    {preset.name}
                  </span>
                  <ArrowRight className="w-3.5 h-3.5 text-slate-500 group-hover:text-cyan-400 group-hover:translate-x-0.5 transition-all" />
                </div>
                <span className="text-[10px] font-mono text-cyan-400/90 mt-1 block">
                  {preset.tag}
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* Features Bento Grid Section */}
        <Features />
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-800/80 bg-slate-950/60 py-6 text-center text-xs font-mono text-slate-500">
        WinkyGeo AI • Liquid Glass Design System • Powered by Gemini 3.1 Flash Lite
      </footer>
    </div>
  );
}
