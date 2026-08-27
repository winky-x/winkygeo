'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import {
  X,
  Loader2,
  Copy,
  Check,
  ExternalLink,
  ImageIcon,
  Sparkles,
  Wrench,
  ChevronDown,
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
  const [showFullDossier, setShowFullDossier] = useState(true);

  const handleCopyCoords = () => {
    if (!result) return;
    const text = `${result.latitude.toFixed(4)}° N, ${result.longitude.toFixed(4)}° E`;
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // Find the index of the first incomplete (active) step
  const activeStepIndex = steps.findIndex((s) => !s.completed);

  return (
    <motion.div
      layout
      transition={{ layout: { duration: 0.55, ease: [0.16, 1, 0.3, 1] } }}
      className="w-[calc(100%-24px)] max-w-md m-3 md:m-0 md:w-full md:h-full rounded-2xl md:rounded-none p-4 sm:p-5 md:p-7 liquid-glass-cockpit md:bg-[#080d19] pointer-events-auto flex flex-col justify-between select-none z-20 max-h-[85vh] md:max-h-full overflow-y-auto shadow-[0_20px_60px_rgba(0,0,0,0.95)]"
    >
      <AnimatePresence mode="wait">
        {/* =========================================================
            STATE 1: Analyzing Location (Floating Card with Blur-In Steps)
            ========================================================= */}
        {isProcessing || (!result && !error) ? (
          <motion.div
            key="processing-state"
            initial={{ opacity: 0, filter: 'blur(10px)' }}
            animate={{ opacity: 1, filter: 'blur(0px)' }}
            exit={{ opacity: 0, filter: 'blur(10px)' }}
            transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
            className="flex flex-col justify-between h-full space-y-4"
          >
            {/* Top Header */}
            <div>
              <div className="flex items-center justify-between border-b border-slate-800/80 pb-3 sm:pb-4">
                <div className="flex items-center space-x-2.5 sm:space-x-3">
                  <Loader2 className="w-4 h-4 sm:w-5 sm:h-5 text-cyan-400 animate-spin" />
                  <h2 className="text-sm sm:text-base font-semibold text-slate-100 font-sans tracking-wide">
                    Analyzing Location
                  </h2>
                </div>
                <Link
                  href="/"
                  className="p-1 rounded-full hover:bg-slate-800 text-slate-400 hover:text-slate-200 transition-colors"
                  title="Close"
                >
                  <X className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                </Link>
              </div>

              {/* Clean Step-by-Step List with Smooth BlurIn & Shimmer */}
              <div className="mt-4 sm:mt-6 space-y-2.5 sm:space-y-3.5 font-sans text-xs sm:text-sm">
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
                      className="flex items-start space-x-2 sm:space-x-2.5"
                    >
                      <span
                        className={`text-sm sm:text-base leading-4 sm:leading-5 shrink-0 ${
                          isCurrent ? 'text-cyan-400' : 'text-slate-500'
                        }`}
                      >
                        •
                      </span>

                      <span
                        className={
                          isCurrent
                            ? 'shimmer-cyan font-medium tracking-normal'
                            : 'text-slate-200 transition-colors duration-300'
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
            <div className="border-t border-slate-800/80 pt-3 sm:pt-4 text-[11px] sm:text-xs font-sans text-slate-400 flex items-center justify-between mt-4">
              <span>Processing with FAST MODE</span>
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
            </div>
          </motion.div>
        ) : error ? (
          /* =========================================================
             STATE 2: Error State
             ========================================================= */
          <motion.div
            key="error-state"
            initial={{ opacity: 0, filter: 'blur(10px)', scale: 0.96 }}
            animate={{ opacity: 1, filter: 'blur(0px)', scale: 1 }}
            exit={{ opacity: 0, filter: 'blur(10px)' }}
            transition={{ duration: 0.45 }}
            className="flex flex-col items-center justify-center text-center space-y-4 py-4"
          >
            <h2 className="text-base sm:text-lg font-bold text-slate-100 font-sans">Analysis Failed</h2>
            <p className="text-xs text-red-400 font-mono max-w-xs leading-relaxed break-words bg-red-950/40 p-3 rounded-lg border border-red-800/60">
              {error}
            </p>
            <div className="flex items-center space-x-3 pt-2">
              <button
                onClick={onRetry}
                className="px-4 py-2 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 text-xs font-bold font-sans transition-all cursor-pointer"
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
          </motion.div>
        ) : (
          /* =========================================================
             STATE 3: Location Identified (Seamless Morph in Same Card)
             ========================================================= */
          <motion.div
            key="result-state"
            initial={{ opacity: 0, filter: 'blur(12px)', y: 8 }}
            animate={{ opacity: 1, filter: 'blur(0px)', y: 0 }}
            exit={{ opacity: 0, filter: 'blur(10px)' }}
            transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
            className="space-y-4 sm:space-y-5"
          >
            {/* Top Header Bar */}
            <div className="flex items-center justify-between border-b border-slate-800/80 pb-2.5 sm:pb-3">
              <div className="flex items-center space-x-2">
                <Sparkles className="w-4 h-4 text-cyan-400" />
                <h2 className="text-xs sm:text-sm font-semibold text-slate-100 font-sans tracking-wide">
                  Location Identified
                </h2>
              </div>
              <Link
                href="/"
                className="p-1 rounded-full hover:bg-slate-800 text-slate-400 hover:text-slate-200 transition-colors"
                title="Close"
              >
                <X className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
              </Link>
            </div>

            {/* 1. Location Name & Formatted Address (Blur-In Stagger) */}
            <motion.div
              initial={{ opacity: 0, filter: 'blur(8px)', y: 4 }}
              animate={{ opacity: 1, filter: 'blur(0px)', y: 0 }}
              transition={{ delay: 0.1, duration: 0.45 }}
              className="space-y-1"
            >
              <h1 className="text-base sm:text-xl font-bold text-slate-100 tracking-tight leading-snug font-sans">
                {result?.locationName || 'Identified Landmark'}
              </h1>
              <p className="text-xs text-slate-300 font-sans leading-relaxed">
                {result?.formattedAddress}
              </p>
            </motion.div>

            {/* 2. Confidence & Mode Badges */}
            <motion.div
              initial={{ opacity: 0, filter: 'blur(6px)' }}
              animate={{ opacity: 1, filter: 'blur(0px)' }}
              transition={{ delay: 0.15, duration: 0.45 }}
              className="flex items-center space-x-2 sm:space-x-3"
            >
              <div className="liquid-glass px-2.5 sm:px-3 py-0.5 sm:py-1 rounded-full flex items-center space-x-1.5 text-[10.5px] sm:text-xs font-mono">
                <span className="text-slate-400">Confidence:</span>
                <span className="text-emerald-400 font-bold">
                  {result?.confidenceScore || 90}%
                </span>
              </div>
              <div className="liquid-glass px-2.5 sm:px-3 py-0.5 sm:py-1 rounded-full flex items-center space-x-1.5 text-[10.5px] sm:text-xs font-mono">
                <span className="text-slate-400">Mode:</span>
                <span className={`font-semibold uppercase ${result?.mode === 'agent' ? 'text-purple-300' : 'text-cyan-300'}`}>
                  {result?.mode === 'agent' ? 'AGENT' : 'FAST'}
                </span>
              </div>
            </motion.div>

            {/* 3. Estimated Coordinates Box with Instant Copy (Final element on mobile) */}
            <motion.div
              initial={{ opacity: 0, filter: 'blur(8px)', y: 6 }}
              animate={{ opacity: 1, filter: 'blur(0px)', y: 0 }}
              transition={{ delay: 0.2, duration: 0.45 }}
              className="liquid-glass rounded-2xl p-3 sm:p-3.5 space-y-1.5 border border-white/10 shadow-inner"
            >
              <div className="flex items-center justify-between">
                <span className="text-[10.5px] sm:text-xs text-slate-400 font-mono">Estimated Coordinates</span>
                <button
                  onClick={handleCopyCoords}
                  className="flex items-center space-x-1 text-xs text-cyan-400 hover:text-cyan-300 font-mono transition-colors cursor-pointer"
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

              <div className="text-xs sm:text-base font-mono font-bold text-slate-100 tracking-wide">
                {result?.latitude.toFixed(4)}° N, {result?.longitude.toFixed(4)}° E
              </div>
            </motion.div>

            {/* Desktop-Only Extended Forensic Dossier (Hidden on mobile for ultra-clean, full-map view) */}
            <div className="hidden md:block space-y-4 sm:space-y-5 pt-2">
              {/* 4. Target Source Image Thumbnail */}
              {targetImage && (
                <motion.div
                  initial={{ opacity: 0, filter: 'blur(8px)' }}
                  animate={{ opacity: 1, filter: 'blur(0px)' }}
                  transition={{ delay: 0.25, duration: 0.45 }}
                  className="relative w-full h-32 sm:h-36 rounded-2xl overflow-hidden border border-slate-800/80 shadow-lg group"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={targetImage}
                    alt="Investigated Subject"
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-transparent to-transparent" />
                  <span className="absolute bottom-2.5 left-3 text-[11px] font-mono text-cyan-300 flex items-center space-x-1.5 bg-slate-950/75 px-2.5 py-0.5 rounded-full backdrop-blur-sm border border-cyan-500/30">
                    <ImageIcon className="w-3 h-3" />
                    <span>Target Source</span>
                  </span>
                </motion.div>
              )}

              {/* 5. Forensic Reasoning */}
              {result?.reasoning && (
                <motion.div
                  initial={{ opacity: 0, filter: 'blur(8px)', y: 6 }}
                  animate={{ opacity: 1, filter: 'blur(0px)', y: 0 }}
                  transition={{ delay: 0.3, duration: 0.45 }}
                  className="space-y-1.5 sm:space-y-2"
                >
                  <h3 className="text-xs font-semibold text-slate-300 uppercase tracking-wider font-mono flex items-center space-x-1.5">
                    <Wrench className="w-3.5 h-3.5 text-cyan-400" />
                    <span>Visual Clues & Forensic Reasoning</span>
                  </h3>
                  <p className="text-xs text-slate-200 font-sans leading-relaxed liquid-glass p-3.5 rounded-2xl border border-white/10">
                    {result.reasoning}
                  </p>
                </motion.div>
              )}

              {/* Footer Controls & Actions */}
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.35, duration: 0.45 }}
                className="pt-3 sm:pt-4 border-t border-slate-800/80 space-y-2.5"
              >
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
                    className="flex items-center justify-center space-x-1.5 py-2 rounded-xl liquid-glass hover:bg-white/10 text-slate-200 transition-colors border border-white/10"
                  >
                    <span>Google Maps</span>
                    <ExternalLink className="w-3 h-3 text-cyan-400" />
                  </a>
                  <a
                    href={`https://www.openstreetmap.org/?mlat=${result?.latitude}&mlon=${result?.longitude}#map=17/${result?.latitude}/${result?.longitude}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-center space-x-1.5 py-2 rounded-xl liquid-glass hover:bg-white/10 text-slate-200 transition-colors border border-white/10"
                  >
                    <span>OpenStreetMap</span>
                    <ExternalLink className="w-3 h-3 text-cyan-400" />
                  </a>
                </div>
              </motion.div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};
