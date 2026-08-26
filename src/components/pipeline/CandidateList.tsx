'use client';

import React from 'react';
import { MapPin, Navigation, ExternalLink, ShieldCheck } from 'lucide-react';
import { GeolocationCandidate } from '@/lib/types/osint';

interface CandidateListProps {
  candidates: GeolocationCandidate[];
  selectedRank: number;
  onSelectCandidate: (candidate: GeolocationCandidate) => void;
}

export const CandidateList: React.FC<CandidateListProps> = ({
  candidates,
  selectedRank,
  onSelectCandidate,
}) => {
  return (
    <div className="glass-panel rounded-xl p-5 border border-slate-800 space-y-3">
      <div className="flex items-center justify-between border-b border-slate-800/80 pb-3">
        <div className="flex items-center space-x-2">
          <MapPin className="w-4 h-4 text-cyan-400" />
          <h3 className="text-sm font-semibold text-slate-200 font-mono uppercase tracking-wider">
            Ranked Hypotheses ({candidates.length})
          </h3>
        </div>
        <span className="text-[10px] font-mono text-slate-400">Bayesian Ranker</span>
      </div>

      <div className="space-y-2.5">
        {candidates.map((candidate) => {
          const isSelected = selectedRank === candidate.rank;

          return (
            <div
              key={candidate.rank}
              onClick={() => onSelectCandidate(candidate)}
              className={`p-3.5 rounded-lg border cursor-pointer transition-all ${
                isSelected
                  ? 'bg-slate-900/90 border-cyan-500 shadow-[0_0_15px_rgba(0,240,255,0.12)]'
                  : 'bg-slate-900/50 border-slate-800 hover:border-slate-700'
              }`}
            >
              <div className="flex items-start justify-between">
                <div className="space-y-1 pr-2">
                  <div className="flex items-center space-x-2">
                    <span
                      className={`w-5 h-5 rounded flex items-center justify-center text-[11px] font-mono font-bold ${
                        candidate.rank === 1
                          ? 'bg-cyan-500 text-slate-950'
                          : 'bg-slate-800 text-slate-300'
                      }`}
                    >
                      #{candidate.rank}
                    </span>
                    <h4 className="text-xs font-bold text-slate-100">
                      {candidate.cityOrTown || candidate.country}
                    </h4>
                  </div>
                  <p className="text-[11px] text-slate-400 font-sans line-clamp-2 leading-relaxed">
                    {candidate.formattedAddress}
                  </p>
                </div>

                {/* Confidence Badge */}
                <div className="text-right shrink-0">
                  <div className="text-sm font-bold font-mono text-cyan-400">
                    {candidate.confidenceScore}%
                  </div>
                  <div className="text-[10px] text-slate-500 font-mono">
                    ±{candidate.uncertaintyRadiusMeters}m
                  </div>
                </div>
              </div>

              {/* Progress Bar */}
              <div className="w-full bg-slate-950 rounded-full h-1.5 mt-2.5 overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all duration-500 ${
                    candidate.rank === 1
                      ? 'bg-gradient-to-r from-cyan-500 to-emerald-400'
                      : 'bg-slate-600'
                  }`}
                  style={{ width: `${candidate.confidenceScore}%` }}
                />
              </div>

              {/* Coordinates & External Link Footer */}
              <div className="flex items-center justify-between mt-3 pt-2 border-t border-slate-800/80 text-[10px] font-mono">
                <span className="text-slate-400">
                  {candidate.latitude.toFixed(5)}°, {candidate.longitude.toFixed(5)}°
                </span>

                <div className="flex items-center space-x-2">
                  <a
                    href={`https://www.google.com/maps?q=${candidate.latitude},${candidate.longitude}`}
                    target="_blank"
                    rel="noreferrer"
                    onClick={(e) => e.stopPropagation()}
                    className="text-cyan-400 hover:text-cyan-300 flex items-center space-x-1"
                  >
                    <span>Google Maps</span>
                    <ExternalLink className="w-2.5 h-2.5" />
                  </a>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
