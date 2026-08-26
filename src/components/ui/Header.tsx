'use client';

import React, { useState } from 'react';
import { Shield, Sparkles, Key, Radio, Cpu, Layers } from 'lucide-react';

interface HeaderProps {
  apiKey: string;
  onApiKeyChange: (key: string) => void;
  isProcessing: boolean;
}

export const Header: React.FC<HeaderProps> = ({ apiKey, onApiKeyChange, isProcessing }) => {
  const [showKeyModal, setShowKeyModal] = useState(false);
  const [tempKey, setTempKey] = useState(apiKey);

  const handleSaveKey = () => {
    onApiKeyChange(tempKey);
    setShowKeyModal(false);
  };

  return (
    <>
      <header className="border-b border-slate-800/80 bg-background/80 backdrop-blur-md sticky top-0 z-40 px-4 lg:px-8 py-3.5 flex items-center justify-between">
        {/* Brand & Logo */}
        <div className="flex items-center space-x-3">
          <div className="relative flex items-center justify-center w-10 h-10 rounded-lg bg-cyan-500/10 border border-cyan-500/30 text-cyan-400 shadow-[0_0_15px_rgba(0,240,255,0.15)]">
            <Shield className="w-5 h-5" />
            <span className="absolute -top-1 -right-1 flex h-2.5 w-2.5">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500"></span>
            </span>
          </div>

          <div>
            <div className="flex items-center space-x-2">
              <h1 className="text-lg font-bold tracking-wider text-slate-100 uppercase">
                Geo<span className="text-cyan-400">AI</span>
              </h1>
              <span className="px-1.5 py-0.5 text-[10px] font-mono font-semibold uppercase tracking-wider rounded bg-cyan-500/20 text-cyan-300 border border-cyan-500/30">
                Agentic OSINT
              </span>
            </div>
            <p className="text-xs text-slate-400 hidden sm:block">
              Multi-Agent Geolocation Intelligence Pipeline
            </p>
          </div>
        </div>

        {/* Engine Status & Badges */}
        <div className="flex items-center space-x-3">
          {/* Active Model Badge */}
          <div className="hidden md:flex items-center space-x-2 px-2.5 py-1 rounded-md bg-slate-900/90 border border-slate-800 text-xs text-slate-300 font-mono">
            <Cpu className="w-3.5 h-3.5 text-purple-400" />
            <span>Gemini 3.1 Flash Lite</span>
            <span className="text-[10px] text-emerald-400 font-medium">Fast & Low-Cost</span>
          </div>

          {/* Active Status */}
          <div className="flex items-center space-x-2 px-2.5 py-1 rounded-md bg-slate-900/90 border border-slate-800 text-xs font-mono">
            <Radio
              className={`w-3.5 h-3.5 ${
                isProcessing ? 'text-amber-400 animate-pulse' : 'text-emerald-400'
              }`}
            />
            <span className="text-slate-300">
              {isProcessing ? 'Agents Active' : '7 Agents Ready'}
            </span>
          </div>

          {/* API Key Modal Button */}
          <button
            onClick={() => setShowKeyModal(true)}
            className="flex items-center space-x-1.5 px-3 py-1.5 rounded-md bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs font-mono transition-colors"
          >
            <Key className="w-3.5 h-3.5 text-cyan-400" />
            <span>{apiKey ? 'Custom Key Set' : 'Gemini Key'}</span>
          </button>
        </div>
      </header>

      {/* Key Config Modal */}
      {showKeyModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
          <div className="w-full max-w-md bg-slate-900 border border-slate-700 rounded-xl p-6 shadow-2xl space-y-4">
            <div className="flex items-center space-x-2 text-cyan-400">
              <Key className="w-5 h-5" />
              <h2 className="text-base font-bold text-slate-100">Google Gemini API Key</h2>
            </div>
            <p className="text-xs text-slate-400 leading-relaxed">
              Enter your Google AI Studio Gemini API key to enable live real-time multimodal image analysis & reasoning via Gemini Flash Lite.
              If omitted, intelligent built-in OSINT demonstration heuristics and OpenStreetMap APIs will be used.
            </p>

            <input
              type="password"
              placeholder="AIzaSy..."
              value={tempKey}
              onChange={(e) => setTempKey(e.target.value)}
              className="w-full px-3 py-2 text-sm bg-slate-950 border border-slate-700 rounded-lg text-slate-200 focus:outline-none focus:border-cyan-500 font-mono"
            />

            <div className="flex justify-end space-x-2 pt-2">
              <button
                onClick={() => setShowKeyModal(false)}
                className="px-4 py-1.5 text-xs text-slate-400 hover:text-slate-200 font-mono"
              >
                Cancel
              </button>
              <button
                onClick={handleSaveKey}
                className="px-4 py-1.5 text-xs bg-cyan-600 hover:bg-cyan-500 text-white rounded-lg font-mono font-medium shadow-md shadow-cyan-600/30"
              >
                Save Configuration
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
