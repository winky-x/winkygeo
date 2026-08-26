'use client';

import React, { useState } from 'react';
import {
  ShieldAlert,
  Eye,
  Type,
  Sun,
  MapPin,
  CheckCircle,
  FileCheck2,
  HelpCircle,
  Sparkles,
  Layers,
} from 'lucide-react';
import { OsintAnalysisResult } from '@/lib/types/osint';

interface EvidenceChainProps {
  result: OsintAnalysisResult;
}

export const EvidenceChain: React.FC<EvidenceChainProps> = ({ result }) => {
  const [activeTab, setActiveTab] = useState<'reasoning' | 'visual' | 'ocr' | 'sun' | 'satellite'>('reasoning');

  const top = result.topCandidate;

  return (
    <div className="glass-panel rounded-xl p-5 border border-slate-800 space-y-4">
      <div className="flex items-center justify-between border-b border-slate-800/80 pb-3">
        <div className="flex items-center space-x-2">
          <FileCheck2 className="w-4 h-4 text-cyan-400" />
          <h3 className="text-sm font-semibold text-slate-200 font-mono uppercase tracking-wider">
            Verifiable OSINT Evidence Dossier
          </h3>
        </div>
        <div className="flex items-center space-x-2">
          <span className="px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 text-[11px] font-mono font-bold">
            Confidence: {top.confidenceScore}%
          </span>
        </div>
      </div>

      {/* Primary Conclusion Banner */}
      <div className="p-3.5 rounded-lg bg-cyan-950/30 border border-cyan-500/30 text-slate-200 space-y-1">
        <div className="flex items-center space-x-1.5 text-xs font-mono text-cyan-400 font-bold uppercase">
          <Sparkles className="w-3.5 h-3.5" />
          <span>Final Intelligence Verdict</span>
        </div>
        <p className="text-xs text-slate-300 leading-relaxed font-sans">
          {top.reasoningSummary}
        </p>
      </div>

      {/* Tabs */}
      <div className="flex space-x-1 border-b border-slate-800 pb-2 overflow-x-auto">
        <button
          onClick={() => setActiveTab('reasoning')}
          className={`px-3 py-1.5 rounded-lg text-xs font-mono transition-colors whitespace-nowrap ${
            activeTab === 'reasoning'
              ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 font-semibold'
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          Reasoning Chain ({result.reasoningChain.length})
        </button>
        <button
          onClick={() => setActiveTab('visual')}
          className={`px-3 py-1.5 rounded-lg text-xs font-mono transition-colors whitespace-nowrap ${
            activeTab === 'visual'
              ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 font-semibold'
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          Visual & Biome
        </button>
        <button
          onClick={() => setActiveTab('ocr')}
          className={`px-3 py-1.5 rounded-lg text-xs font-mono transition-colors whitespace-nowrap ${
            activeTab === 'ocr'
              ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 font-semibold'
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          OCR & Signage ({result.ocr.detectedTexts.length})
        </button>
        <button
          onClick={() => setActiveTab('sun')}
          className={`px-3 py-1.5 rounded-lg text-xs font-mono transition-colors whitespace-nowrap ${
            activeTab === 'sun'
              ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 font-semibold'
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          Solar Modeling
        </button>
        <button
          onClick={() => setActiveTab('satellite')}
          className={`px-3 py-1.5 rounded-lg text-xs font-mono transition-colors whitespace-nowrap ${
            activeTab === 'satellite'
              ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 font-semibold'
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          Satellite Alignment
        </button>
      </div>

      {/* Tab Content */}
      <div className="pt-1">
        {activeTab === 'reasoning' && (
          <div className="space-y-2">
            {result.reasoningChain.map((step, idx) => (
              <div
                key={idx}
                className="flex items-start space-x-2.5 p-2.5 rounded-lg bg-slate-900/60 border border-slate-800 text-xs font-mono"
              >
                <div className="w-5 h-5 rounded-full bg-cyan-500/20 text-cyan-300 flex items-center justify-center shrink-0 mt-0.5 text-[10px] font-bold">
                  {idx + 1}
                </div>
                <div className="text-slate-300 leading-relaxed">{step}</div>
              </div>
            ))}

            {/* Contradictions resolved */}
            {top.evidence.contradictionsResolved && top.evidence.contradictionsResolved.length > 0 && (
              <div className="mt-3 p-3 rounded-lg bg-purple-950/30 border border-purple-500/30 space-y-1.5">
                <div className="flex items-center space-x-1.5 text-xs font-mono text-purple-300 font-bold">
                  <ShieldAlert className="w-3.5 h-3.5" />
                  <span>Contradictions & False Positives Eliminated</span>
                </div>
                {top.evidence.contradictionsResolved.map((item, i) => (
                  <p key={i} className="text-xs text-slate-300 font-sans">
                    • {item}
                  </p>
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === 'visual' && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            <div className="p-3 rounded-lg bg-slate-900/60 border border-slate-800 space-y-1">
              <span className="text-[10px] font-mono text-slate-400 uppercase">Driving Side & Traffic</span>
              <div className="font-semibold text-cyan-300">{result.visual.roadFeatures.drivingSide}</div>
              <div className="text-slate-400 text-[11px]">{result.visual.roadFeatures.surfaceType}</div>
            </div>

            <div className="p-3 rounded-lg bg-slate-900/60 border border-slate-800 space-y-1">
              <span className="text-[10px] font-mono text-slate-400 uppercase">Landscape Biome</span>
              <div className="font-semibold text-emerald-300">{result.visual.landscapeBiome}</div>
              <div className="text-slate-400 text-[11px]">{result.visual.climateEstimation}</div>
            </div>

            <div className="p-3 rounded-lg bg-slate-900/60 border border-slate-800 space-y-1">
              <span className="text-[10px] font-mono text-slate-400 uppercase">Architectural Classification</span>
              {result.visual.architecturalStyles.map((style, i) => (
                <div key={i} className="text-slate-300 font-mono text-[11px]">
                  • {style}
                </div>
              ))}
            </div>

            <div className="p-3 rounded-lg bg-slate-900/60 border border-slate-800 space-y-1">
              <span className="text-[10px] font-mono text-slate-400 uppercase">Flora & Utility Infrastructure</span>
              {result.visual.floraVegetation.map((flora, i) => (
                <div key={i} className="text-slate-300 text-[11px]">
                  🌲 {flora}
                </div>
              ))}
              {result.visual.utilityPolesAndWiring.map((pole, i) => (
                <div key={i} className="text-slate-300 text-[11px]">
                  ⚡ {pole}
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'ocr' && (
          <div className="space-y-3 text-xs">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <div className="p-2.5 rounded-lg bg-slate-900/60 border border-slate-800">
                <span className="text-[10px] font-mono text-slate-400">Identified Alphabets & Scripts:</span>
                <div className="flex flex-wrap gap-1 mt-1">
                  {result.ocr.scriptsIdentified.map((script, i) => (
                    <span
                      key={i}
                      className="px-1.5 py-0.5 rounded bg-cyan-950 border border-cyan-800 text-[10px] font-mono text-cyan-300"
                    >
                      {script}
                    </span>
                  ))}
                </div>
              </div>

              <div className="p-2.5 rounded-lg bg-slate-900/60 border border-slate-800">
                <span className="text-[10px] font-mono text-slate-400">Regional TLDs / Country Hints:</span>
                <div className="flex flex-wrap gap-1 mt-1">
                  {result.ocr.countryCodeHints.concat(result.ocr.phoneNumbersOrDomains).map((hint, i) => (
                    <span
                      key={i}
                      className="px-1.5 py-0.5 rounded bg-purple-950 border border-purple-800 text-[10px] font-mono text-purple-300"
                    >
                      {hint}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            <div className="space-y-1.5">
              <span className="text-[10px] font-mono text-slate-400 uppercase">Extracted Text Segments:</span>
              <div className="space-y-1">
                {result.ocr.detectedTexts.map((text, i) => (
                  <div
                    key={i}
                    className="p-2 rounded bg-slate-900/80 border border-slate-800 font-mono text-slate-200 flex items-center justify-between"
                  >
                    <span>&ldquo;{text}&rdquo;</span>
                    <CheckCircle className="w-3 h-3 text-emerald-400 shrink-0" />
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'sun' && (
          <div className="p-3 rounded-lg bg-slate-900/60 border border-slate-800 space-y-2 text-xs">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              <div className="p-2 bg-slate-950 rounded border border-slate-800 text-center">
                <div className="text-[10px] text-slate-400 font-mono">Sun Elevation</div>
                <div className="text-sm font-bold text-amber-400 font-mono">{result.sun.solarAltitudeDeg}°</div>
              </div>
              <div className="p-2 bg-slate-950 rounded border border-slate-800 text-center">
                <div className="text-[10px] text-slate-400 font-mono">Solar Azimuth</div>
                <div className="text-sm font-bold text-amber-400 font-mono">{result.sun.solarAzimuthDeg}°</div>
              </div>
              <div className="p-2 bg-slate-950 rounded border border-slate-800 text-center">
                <div className="text-[10px] text-slate-400 font-mono">Est. Hemisphere</div>
                <div className="text-xs font-bold text-slate-200">{result.sun.estimatedHemisphere}</div>
              </div>
              <div className="p-2 bg-slate-950 rounded border border-slate-800 text-center">
                <div className="text-[10px] text-slate-400 font-mono">Shadow Project</div>
                <div className="text-xs font-bold text-cyan-300">{result.sun.shadowDirection}</div>
              </div>
            </div>
            <p className="text-[11px] text-slate-300 font-mono leading-relaxed pt-1">
              {result.sun.notes}
            </p>
          </div>
        )}

        {activeTab === 'satellite' && (
          <div className="p-3 rounded-lg bg-slate-900/60 border border-slate-800 space-y-3 text-xs">
            <div className="flex items-center justify-between">
              <div>
                <span className="text-[10px] font-mono text-slate-400 uppercase">ESRI Satellite Match Score</span>
                <div className="text-sm font-bold text-emerald-400 font-mono">
                  {result.satellite.rooftopGeometryMatchScore}% Overlap Correlation
                </div>
              </div>
              <span className="px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 text-[10px] font-mono">
                Geometry Verified
              </span>
            </div>
            <p className="text-[11px] text-slate-300 font-mono leading-relaxed">
              {result.satellite.coastlineRoadAlignment}
            </p>
          </div>
        )}
      </div>
    </div>
  );
};
