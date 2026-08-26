'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import {
  X,
  Loader2,
  Copy,
  Check,
  Share2,
  ExternalLink,
  ImageIcon,
  Sparkles,
  Wrench,
} from 'lucide-react';

interface StepItem {
  step: number;
  text: string;
  completed: boolean;
}

interface IdentifiedLocationData {
  locationName: string;
  formattedAddress: string;
  latitude: number;
  longitude: number;
  confidenceScore: number;
  reasoning: string;
  userHint?: string;
  mode?: 'fast' | 'agent';
}

interface AgentMovementFeedProps {
  targetImage: string | null;
  isProcessing: boolean;
  steps: StepItem[];
  result: IdentifiedLocationData | null;
  error: string | null;
  onRetry: () => void;
  viewMode: 'map' | 'satellite';
  onViewModeChange: (mode: 'map' | 'satellite') => void;
}

export const AgentMovementFeed: React.FC<AgentMovementFeedProps> = ({
  targetImage,
  isProcessing,
  steps,
  result,
  error,
  onRetry,
  viewMode,
  onViewModeChange,
}) => {
  const [copied, setCopied] = useState(false);

  const handleCopyCoords = () => {
    if (!result) return;
    const text = `${result.latitude.toFixed(4)}° N, ${result.longitude.toFixed(4)}° E`;
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // Find the index of the first incomplete (active) step
  const activeStepIndex = steps.findIndex((s) => !s.completed);

  // -------------------------------------------------------------
  // STATE 1: Analyzing Location (Smooth Blur-In & Vibrant Shimmer)
  // -------------------------------------------------------------
  if (isProcessing || (!result && !error)) {
    return (
      <div className="w-full h-full bg-[#080d19] text-slate-100 flex flex-col justify-between p-6 sm:p-7 select-none">
        {/* Top Header */}
        <div>
          <div className="flex items-center justify-between border-b border-slate-800/80 pb-4">
            <div className="flex items-center space-x-3">
              <Loader2 className="w-5 h-5 text-cyan-400 animate-spin" />
              <h2 className="text-base font-semibold text-slate-100 font-sans tracking-wide">
                Analyzing Location
              </h2>
            </div>
            <Link
              href="/"
              className="p-1.5 rounded-full hover:bg-slate-800 text-slate-400 hover:text-slate-200 transition-colors"
              title="Close"
            >
              <X className="w-4 h-4" />
            </Link>
          </div>

          {/* Clean Step-by-Step List with Smooth BlurIn & Shimmer (No 3 dots) */}
          <div className="mt-6 space-y-3.5 font-sans text-sm">
            {steps.map((item, idx) => {
              const isCurrent = idx === activeStepIndex;
              const isUpcoming = idx > activeStepIndex && activeStepIndex !== -1;

              if (isUpcoming) return null; // Only show steps as they appear

              return (
                <motion.div
                  key={idx}
                  initial={{ opacity: 0, filter: 'blur(8px)', y: 4 }}
                  animate={{ opacity: 1, filter: 'blur(0px)', y: 0 }}
                  transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
                  className="flex items-start space-x-2.5"
                >
                  <span
                    className={`text-base leading-5 shrink-0 ${
                      isCurrent ? 'text-cyan-400' : 'text-slate-500'
                    }`}
                  >
                    •
                  </span>

                  <span
                    className={
                      isCurrent
                        ? 'shimmer-cyan font-medium tracking-normal'
                        : 'text-slate-300 transition-colors duration-300'
                    }
                  >
                    {item.text}
                  </span>
                </motion.div>
              );
            })}
          </div>
        </div>

        {/* Bottom Status */}
        <div className="border-t border-slate-800/80 pt-4 text-xs font-sans text-slate-400 flex items-center justify-between">
          <span>Processing with FAST MODE</span>
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
        </div>
      </div>
    );
  }

  // -------------------------------------------------------------
  // STATE 2: Error State (Shows EXACT Real Error from Gemini)
  // -------------------------------------------------------------
  if (error) {
    return (
      <div className="w-full h-full bg-[#080d19] p-6 flex flex-col items-center justify-center text-center space-y-5">
        <h2 className="text-lg font-bold text-slate-100 font-sans">Analysis Failed</h2>
        <p className="text-xs text-red-400 font-mono max-w-xs leading-relaxed break-words bg-red-950/40 p-3 rounded-lg border border-red-800/60">
          {error}
        </p>
        <div className="flex items-center space-x-3 pt-2">
          <button
            onClick={onRetry}
            className="px-4 py-2 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 text-xs font-bold font-sans transition-all"
          >
            Try Again
          </button>
          <Link
            href="/"
            className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-sans transition-all"
          >
            Back Home
          </Link>
        </div>
      </div>
    );
  }

  // -------------------------------------------------------------
  // STATE 3: Location Identified (Result Details)
  // -------------------------------------------------------------
  return (
    <div className="w-full h-full bg-[#080d19] text-slate-100 flex flex-col justify-between p-6 sm:p-7 overflow-y-auto">
      <div className="space-y-6">
        {/* Top Header Bar */}
        <div className="flex items-center justify-between border-b border-slate-800/80 pb-4">
          <div className="flex items-center space-x-2">
            <Sparkles className="w-4 h-4 text-cyan-400" />
            <h2 className="text-sm font-semibold text-slate-100 font-sans tracking-wide">
              Location Identified
            </h2>
          </div>
          <Link
            href="/"
            className="p-1.5 rounded-full hover:bg-slate-800 text-slate-400 hover:text-slate-200 transition-colors"
            title="Close"
          >
            <X className="w-4 h-4" />
          </Link>
        </div>

        {/* Target Image Thumbnail */}
        {targetImage && (
          <div className="relative w-full h-36 rounded-2xl overflow-hidden border border-slate-800/80 shadow-lg group">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={targetImage}
              alt="Investigated Subject"
              className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-transparent to-transparent" />
            <span className="absolute bottom-2.5 left-3 text-[11px] font-mono text-cyan-300 flex items-center space-x-1.5 bg-slate-950/60 px-2 py-0.5 rounded-full backdrop-blur-sm border border-cyan-500/30">
              <ImageIcon className="w-3 h-3" />
              <span>Target Source</span>
            </span>
          </div>
        )}

        {/* Location Name & Address */}
        <div className="space-y-1.5">
          <h1 className="text-xl font-bold text-slate-100 tracking-tight leading-snug font-sans">
            {result?.locationName || 'Identified Landmark'}
          </h1>
          <p className="text-xs text-slate-400 font-sans leading-relaxed">
            {result?.formattedAddress}
          </p>
        </div>

        {/* Mode Pill */}
        <div className="flex items-center space-x-3">
          <div className="liquid-glass px-3.5 py-1 rounded-full flex items-center space-x-2 text-xs font-mono">
            <span className="text-slate-400">Confidence:</span>
            <span className="text-emerald-400 font-bold">
              {result?.confidenceScore || 90}%
            </span>
          </div>
          <div className="liquid-glass px-3.5 py-1 rounded-full flex items-center space-x-2 text-xs font-mono">
            <span className="text-slate-400">Mode:</span>
            <span className={`font-semibold uppercase ${result?.mode === 'agent' ? 'text-purple-300' : 'text-cyan-300'}`}>
              {result?.mode === 'agent' ? 'AGENT MODE' : 'FAST MODE'}
            </span>
          </div>
        </div>

        {/* Coordinates Box with Instant Copy */}
        <div className="liquid-glass-frost rounded-2xl p-4 space-y-2 border border-white/10">
          <div className="flex items-center justify-between">
            <span className="text-xs text-slate-400 font-mono">Estimated Coordinates</span>
            <button
              onClick={handleCopyCoords}
              className="flex items-center space-x-1 text-xs text-cyan-400 hover:text-cyan-300 font-mono transition-colors"
            >
              {copied ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-400" />
                  <span className="text-emerald-400">Copied</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  <span>Copy</span>
                </>
              )}
            </button>
          </div>

          <div className="text-sm font-mono font-bold text-slate-100 tracking-wide">
            {result?.latitude.toFixed(4)}° N, {result?.longitude.toFixed(4)}° E
          </div>
        </div>

        {/* Reasoning Breakdown */}
        {result?.reasoning && (
          <div className="space-y-2">
            <h3 className="text-xs font-semibold text-slate-300 uppercase tracking-wider font-mono flex items-center space-x-1.5">
              <Wrench className="w-3.5 h-3.5 text-cyan-400" />
              <span>Visual Clues & Forensic Reasoning</span>
            </h3>
            <p className="text-xs text-slate-300/90 font-sans leading-relaxed liquid-glass p-3.5 rounded-2xl border border-white/5">
              {result.reasoning}
            </p>
          </div>
        )}
      </div>

      {/* Footer Controls & Actions */}
      <div className="pt-6 border-t border-slate-800/80 space-y-3">
        {/* Layer Switcher (Map vs Satellite) */}
        <div className="flex items-center justify-between bg-slate-900/90 p-1 rounded-xl border border-slate-800 text-xs font-mono">
          <button
            onClick={() => onViewModeChange('satellite')}
            className={`flex-1 py-1.5 rounded-lg transition-all ${
              viewMode === 'satellite'
                ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 font-bold'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Satellite View
          </button>
          <button
            onClick={() => onViewModeChange('map')}
            className={`flex-1 py-1.5 rounded-lg transition-all ${
              viewMode === 'map'
                ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 font-bold'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Street Map
          </button>
        </div>

        {/* External Links */}
        <div className="grid grid-cols-2 gap-2 text-xs font-mono">
          <a
            href={`https://www.google.com/maps?q=${result?.latitude},${result?.longitude}`}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-center space-x-1.5 py-2.5 rounded-xl liquid-glass hover:bg-white/10 text-slate-200 transition-colors border border-white/10"
          >
            <span>Google Maps</span>
            <ExternalLink className="w-3 h-3 text-cyan-400" />
          </a>
          <a
            href={`https://www.openstreetmap.org/?mlat=${result?.latitude}&mlon=${result?.longitude}#map=17/${result?.latitude}/${result?.longitude}`}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-center space-x-1.5 py-2.5 rounded-xl liquid-glass hover:bg-white/10 text-slate-200 transition-colors border border-white/10"
          >
            <span>OpenStreetMap</span>
            <ExternalLink className="w-3 h-3 text-cyan-400" />
          </a>
        </div>
      </div>
    </div>
  );
};

export default AgentMovementFeed;
