'use client';

import React from 'react';
import {
  FileSearch,
  Eye,
  Type,
  Sun,
  MapPin,
  Satellite,
  BrainCircuit,
  CheckCircle2,
  Loader2,
  Clock,
} from 'lucide-react';
import { AgentProgressUpdate, AgentStepKey } from '@/lib/types/osint';

interface AgentTimelineProps {
  updates: Record<AgentStepKey, AgentProgressUpdate>;
  isProcessing: boolean;
}

const AGENT_CONFIGS: {
  key: AgentStepKey;
  label: string;
  sublabel: string;
  icon: React.ElementType;
}[] = [
  {
    key: 'exif',
    label: 'EXIF Metadata Agent',
    sublabel: 'Raw binary header & GPS parser',
    icon: FileSearch,
  },
  {
    key: 'visual',
    label: 'Visual Scene & Architecture',
    sublabel: 'Gemini Flash Lite scene decomposition',
    icon: Eye,
  },
  {
    key: 'ocr',
    label: 'Multilingual OCR & Text',
    sublabel: 'Signage, scripts & domain reader',
    icon: Type,
  },
  {
    key: 'sun',
    label: 'Sun & Shadow Modeling',
    sublabel: 'SunCalc astronomical azimuth & elevation',
    icon: Sun,
  },
  {
    key: 'geosearch',
    label: 'OSINT GeoSearch & Overpass',
    sublabel: 'OpenStreetMap spatial synthesis',
    icon: MapPin,
  },
  {
    key: 'satellite',
    label: 'Satellite Geometry Matcher',
    sublabel: 'ESRI World Imagery rooftop & road match',
    icon: Satellite,
  },
  {
    key: 'reasoner',
    label: 'AI Lead Reasoner & Ranker',
    sublabel: 'Statistical confidence & evidence chain',
    icon: BrainCircuit,
  },
];

export const AgentTimeline: React.FC<AgentTimelineProps> = ({ updates, isProcessing }) => {
  return (
    <div className="glass-panel rounded-xl p-5 border border-slate-800 space-y-3">
      <div className="flex items-center justify-between border-b border-slate-800/80 pb-3">
        <div className="flex items-center space-x-2">
          <BrainCircuit className="w-4 h-4 text-purple-400" />
          <h3 className="text-sm font-semibold text-slate-200 font-mono uppercase tracking-wider">
            Agentic Pipeline Status
          </h3>
        </div>
        <div className="flex items-center space-x-1.5 text-[11px] font-mono text-slate-400">
          <Clock className="w-3 h-3 text-slate-400" />
          <span>Real-time SSE Stream</span>
        </div>
      </div>

      <div className="space-y-2.5">
        {AGENT_CONFIGS.map((agent) => {
          const update = updates[agent.key];
          const status = update?.status || 'idle';
          const Icon = agent.icon;

          let statusBadge;
          if (status === 'running') {
            statusBadge = (
              <span className="flex items-center space-x-1 px-2 py-0.5 rounded bg-amber-500/10 border border-amber-500/30 text-[10px] font-mono text-amber-400 animate-pulse">
                <Loader2 className="w-2.5 h-2.5 animate-spin" />
                <span>RUNNING</span>
              </span>
            );
          } else if (status === 'completed') {
            statusBadge = (
              <span className="flex items-center space-x-1 px-2 py-0.5 rounded bg-emerald-500/10 border border-emerald-500/30 text-[10px] font-mono text-emerald-400">
                <CheckCircle2 className="w-2.5 h-2.5 text-emerald-400" />
                <span>{update.durationMs ? `${update.durationMs}ms` : 'DONE'}</span>
              </span>
            );
          } else {
            statusBadge = (
              <span className="px-2 py-0.5 rounded bg-slate-900 border border-slate-800 text-[10px] font-mono text-slate-500">
                QUEUED
              </span>
            );
          }

          return (
            <div
              key={agent.key}
              className={`p-3 rounded-lg border transition-all ${
                status === 'running'
                  ? 'bg-slate-900/90 border-cyan-500/50 shadow-[0_0_15px_rgba(0,240,255,0.08)]'
                  : status === 'completed'
                  ? 'bg-slate-900/60 border-slate-800'
                  : 'bg-slate-950/40 border-slate-900 opacity-60'
              }`}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2.5">
                  <div
                    className={`w-7 h-7 rounded-md flex items-center justify-center border ${
                      status === 'running'
                        ? 'bg-cyan-500/20 border-cyan-500/40 text-cyan-300'
                        : status === 'completed'
                        ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400'
                        : 'bg-slate-900 border-slate-800 text-slate-500'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                  </div>
                  <div>
                    <div className="text-xs font-semibold text-slate-200">{agent.label}</div>
                    <div className="text-[10px] text-slate-400 font-mono">{agent.sublabel}</div>
                  </div>
                </div>

                {statusBadge}
              </div>

              {/* Live Findings Insight */}
              {update?.message && (
                <div className="mt-2 text-[11px] text-slate-300 font-mono bg-slate-950/70 rounded p-1.5 border border-slate-800/80 leading-relaxed">
                  <span className="text-cyan-400">&gt; </span>
                  {update.message}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
