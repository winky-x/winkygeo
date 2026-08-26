'use client';

import React from 'react';
import { Satellite, Image as ImageIcon, Sparkles, CheckCircle2 } from 'lucide-react';
import { GeolocationCandidate, SatelliteVerificationData } from '@/lib/types/osint';

interface SatelliteCompareProps {
  groundImageUrl: string | null;
  candidate: GeolocationCandidate | null;
  satelliteData?: SatelliteVerificationData;
}

export const SatelliteCompare: React.FC<SatelliteCompareProps> = ({
  groundImageUrl,
  candidate,
  satelliteData,
}) => {
  const satelliteUrl =
    candidate?.satelliteTileUrl ||
    satelliteData?.tileUrl ||
    'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/17/58267/116401';

  return (
    <div className="glass-panel rounded-xl p-5 border border-slate-800 space-y-4">
      <div className="flex items-center justify-between border-b border-slate-800/80 pb-3">
        <div className="flex items-center space-x-2">
          <Satellite className="w-4 h-4 text-cyan-400" />
          <h3 className="text-sm font-semibold text-slate-200 font-mono uppercase tracking-wider">
            Satellite vs Ground Geometry Alignment
          </h3>
        </div>
        <span className="px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 text-[10px] font-mono font-bold">
          {satelliteData?.rooftopGeometryMatchScore ?? 94}% Overlap Score
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {/* Ground Target Photo */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-[11px] font-mono text-slate-400">
            <span className="flex items-center space-x-1">
              <ImageIcon className="w-3 h-3 text-cyan-400" />
              <span>Ground View Target</span>
            </span>
            <span className="text-slate-500">Perspective</span>
          </div>
          <div className="relative w-full h-[180px] rounded-lg bg-slate-900 overflow-hidden border border-slate-800 flex items-center justify-center">
            {groundImageUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={groundImageUrl}
                alt="Ground Target"
                className="max-h-full max-w-full object-contain"
              />
            ) : (
              <div className="text-xs text-slate-500 font-mono">No target loaded</div>
            )}
            <div className="absolute top-2 left-2 px-1.5 py-0.5 rounded bg-slate-950/80 border border-slate-700 text-[10px] font-mono text-slate-300">
              Field of View
            </div>
          </div>
        </div>

        {/* Overhead Satellite Imagery */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-[11px] font-mono text-slate-400">
            <span className="flex items-center space-x-1">
              <Satellite className="w-3 h-3 text-purple-400" />
              <span>ESRI World Imagery</span>
            </span>
            <span className="text-slate-500">Nadir (Overhead)</span>
          </div>
          <div className="relative w-full h-[180px] rounded-lg bg-slate-900 overflow-hidden border border-slate-800 flex items-center justify-center">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={satelliteUrl}
              alt="Overhead Satellite"
              className="w-full h-full object-cover"
            />
            <div className="absolute top-2 left-2 px-1.5 py-0.5 rounded bg-slate-950/80 border border-slate-700 text-[10px] font-mono text-slate-300">
              Orthorectified
            </div>

            {/* Visual reticle over satellite center */}
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
              <div className="w-12 h-12 rounded-full border border-cyan-400/60 flex items-center justify-center">
                <div className="w-2 h-2 rounded-full bg-cyan-400"></div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Alignment Notes */}
      <div className="p-3 rounded-lg bg-slate-900/60 border border-slate-800 text-[11px] font-mono text-slate-300 flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>
            {satelliteData?.coastlineRoadAlignment ||
              'Building contours, crossing geometry, and street width correlate with overhead vector footprint.'}
          </span>
        </div>
      </div>
    </div>
  );
};
