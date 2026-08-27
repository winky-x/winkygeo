'use client';

import React, { useEffect, useState, useRef } from 'react';
import { GeolocationMap } from '@/components/map/GeolocationMap';
import { AgentMovementFeed } from '@/components/investigation/AgentMovementFeed';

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

export default function InvestigatePage() {
  const [targetImage, setTargetImage] = useState<string | null>(null);
  const [userHint, setUserHint] = useState<string>('');
  const [targetMode, setTargetMode] = useState<'fast' | 'agent'>('fast');
  const [isProcessing, setIsProcessing] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<'map' | 'satellite'>('satellite');

  const [steps, setSteps] = useState<StepItem[]>([
    { step: 1, text: 'Starting fast analysis', completed: false },
    { step: 2, text: 'Checking metadata & image quality', completed: false },
    { step: 3, text: 'Scanning image for recognizable landmarks & visual clues', completed: false },
    { step: 4, text: 'Triangulating geographic coordinates', completed: false },
  ]);

  const [result, setResult] = useState<IdentifiedLocationData | null>(null);

  const hasStartedRef = useRef(false);

  useEffect(() => {
    if (typeof window !== 'undefined' && !hasStartedRef.current) {
      hasStartedRef.current = true;
      const storedImage = sessionStorage.getItem('winkygeo_target_image') || sessionStorage.getItem('geoai_target_image');
      const storedHint = sessionStorage.getItem('winkygeo_target_hint') || sessionStorage.getItem('geoai_target_hint') || '';
      const rawMode = sessionStorage.getItem('winkygeo_target_mode') || sessionStorage.getItem('geoai_target_mode') || 'fast';
      const mode = rawMode === 'agent' || rawMode === 'deep' ? 'agent' : 'fast';
      const savedKey = localStorage.getItem('winkygeo_gemini_key') || localStorage.getItem('geoai_gemini_key') || '';

      setTargetMode(mode);

      if (storedImage) {
        setTargetImage(storedImage);
        setUserHint(storedHint);
        runInvestigation(storedImage, storedHint, undefined, mode);
      } else {
        // Fallback demo image if visited directly
        const defaultImage =
          'https://images.unsplash.com/photo-1587974928442-77dc3e0dba72?q=80&w=800&auto=format&fit=crop';
        setTargetImage(defaultImage);
        runInvestigation(defaultImage, 'Lahore Mosque minaret', undefined, mode);
      }
    }
  }, []);

  const runInvestigation = async (
    image: string,
    hint: string,
    apiKey?: string,
    mode: 'fast' | 'agent' = 'fast'
  ) => {
    setIsProcessing(true);
    setError(null);
    setResult(null);

    if (mode === 'agent') {
      setSteps([
        { step: 1, text: 'Parsing image binary headers & EXIF metadata', completed: false },
        { step: 2, text: 'Running visual forensics & multilingual OCR with Google Search Grounding', completed: false },
        { step: 3, text: 'Querying OpenStreetMap spatial database & solar angle validation', completed: false },
        { step: 4, text: 'Synthesizing evidence matrix with Master Reasoner & Google Search', completed: false },
      ]);
    } else {
      setSteps([
        { step: 1, text: 'Starting fast analysis', completed: false },
        { step: 2, text: 'Checking metadata & image quality', completed: false },
        { step: 3, text: 'Scanning image for recognizable landmarks, signage & visual clues', completed: false },
        { step: 4, text: 'Triangulating geographic coordinates & Google Search verification', completed: false },
      ]);
    }

    try {
      const response = await fetch('/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          image,
          hint: hint || undefined,
          apiKey: apiKey || undefined,
          mode,
        }),
      });

      if (!response.ok) {
        const errJson = await response.json().catch(() => ({}));
        throw new Error(errJson.error || errJson.message || `Server error (${response.status})`);
      }

      if (!response.body) {
        throw new Error('No stream body received');
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let buffer = '';

      while (true) {
        const { value, done } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split('\n\n');
        buffer = lines.pop() || '';

        for (const line of lines) {
          if (!line.trim()) continue;
          const matchEvent = line.match(/^event: (.+)$/m);
          const matchData = line.match(/^data: (.+)$/m);

          if (matchEvent && matchData) {
            const eventType = matchEvent[1].trim();
            const data = JSON.parse(matchData[1]);

            if (eventType === 'step') {
              setSteps((prev) => {
                const exists = prev.some((s) => s.step === data.step);
                if (exists) {
                  return prev.map((s) =>
                    s.step === data.step ? { ...s, completed: data.completed, text: data.text } : s
                  );
                }
                return [...prev, { step: data.step, text: data.text, completed: data.completed }];
              });
            } else if (eventType === 'complete') {
              const resData = data as IdentifiedLocationData;
              setResult(resData);
              setIsProcessing(false);
            } else if (eventType === 'error') {
              throw new Error(data.message || 'Analysis error');
            }
          }
        }
      }
    } catch (err: any) {
      console.error('Investigation error:', err);
      setError(err?.message || 'Analysis failed. Please try again.');
      setIsProcessing(false);
    }
  };

  const handleRetry = () => {
    if (targetImage) {
      runInvestigation(targetImage, userHint, undefined, targetMode);
    }
  };

  return (
    <div className="w-screen h-screen bg-[#050914] text-slate-100 flex flex-col md:flex-row overflow-hidden font-sans relative">
      {/* 3D Globe / Satellite Map (Full-screen background on mobile, 70% width on desktop) */}
      <div className="absolute inset-0 w-full h-full md:relative md:w-[68%] lg:w-[72%] md:h-full z-0">
        <GeolocationMap
          latitude={result?.latitude}
          longitude={result?.longitude}
          locationName={result?.locationName}
          formattedAddress={result?.formattedAddress}
          userImage={targetImage}
          isProcessing={isProcessing}
          viewMode={viewMode}
        />
      </div>

      {/* Sidebar Overlay (Floating card on mobile, 30% docked sidebar on desktop) */}
      <div className="absolute inset-0 md:relative md:w-[32%] lg:w-[28%] md:h-full z-20 pointer-events-none md:pointer-events-auto md:border-l md:border-slate-800/80 flex flex-col justify-start">
        <AgentMovementFeed
          targetImage={targetImage}
          isProcessing={isProcessing}
          steps={steps}
          result={result}
          error={error}
          onRetry={handleRetry}
          viewMode={viewMode}
          onViewModeChange={setViewMode}
        />
      </div>
    </div>
  );
}
