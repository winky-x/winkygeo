'use client';

import React from 'react';
import {
  FileText as FileTextIcon,
  Layers,
  MapPin,
  Eye,
  Type,
  Sun,
  Satellite,
  BrainCircuit,
  Zap,
  CheckCircle2,
  Compass,
  Radio,
} from 'lucide-react';
import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';
import { BentoCard, BentoGrid } from '@/components/ui/bento-grid';
import { Marquee } from '@/components/ui/marquee';

const osintClues = [
  {
    name: 'EXIF Header Geotag',
    badge: 'Hardware Layer',
    body: 'Direct camera GPS coordinate extraction: 48.8584° N, 2.2945° E (Alt: 35m)',
  },
  {
    name: 'Multilingual Road OCR',
    badge: 'Signage & Route',
    body: 'Extracted Latin & Kanji scripts: "道玄坂 (Dogenzaka) / Shibuya 109"',
  },
  {
    name: 'Solar Angle & Shadow',
    badge: 'SunCalc Engine',
    body: 'Sun azimuth 214.2° at 14:35 UTC estimates Mediterranean Northern Hemisphere',
  },
  {
    name: 'Utility Infrastructure',
    badge: 'Visual Clue',
    body: 'Triple-tier transformer insulator brackets match Japanese Tokyo Power grid standards',
  },
  {
    name: 'Driving Side Forensics',
    badge: 'Traffic Law',
    body: 'Vehicular road arrow directions confirm Left-Hand Drive (LHD) jurisdiction',
  },
  {
    name: 'Satellite Tile Contour',
    badge: 'ESRI Verification',
    body: 'Overhead rooftop geometry aligns with 0.5m/pixel high-res orbital imagery',
  },
];

const mockNotifications = [
  {
    title: 'Visual Scene Model Confirmed',
    desc: 'Wazir Khan Mosque minaret tile patterns matched with 97.4% confidence.',
    time: 'just now',
    icon: Eye,
    color: 'text-cyan-400 bg-cyan-950/60 border-cyan-500/30',
  },
  {
    title: 'OSM Overpass Node Located',
    desc: 'Matched intersection junction on Nominatim global spatial index.',
    time: '1s ago',
    icon: MapPin,
    color: 'text-emerald-400 bg-emerald-950/60 border-emerald-500/30',
  },
  {
    title: 'Bayesian Reasoner Finalized',
    desc: 'Synthesized 7 parallel agent outputs into unified coordinate pinpoint.',
    time: '2s ago',
    icon: BrainCircuit,
    color: 'text-purple-400 bg-purple-950/60 border-purple-500/30',
  },
];

const features = [
  {
    Icon: FileTextIcon,
    name: 'Forensic Signal Decomposition',
    description:
      'Inspects metadata headers, infrastructure styles, vehicle road markings, and building facades simultaneously.',
    href: '/investigate',
    cta: 'Test image analysis',
    className: 'col-span-3 lg:col-span-1',
    background: (
      <Marquee
        pauseOnHover
        className="absolute top-8 [mask-image:linear-gradient(to_top,transparent_30%,#000_100%)] [--duration:22s]"
      >
        {osintClues.map((f, idx) => (
          <figure
            key={idx}
            className={cn(
              'relative w-44 cursor-pointer overflow-hidden rounded-2xl border p-3.5',
              'border-white/10 bg-white/[0.02] hover:bg-white/[0.06]',
              'backdrop-blur-md transition-all duration-300 ease-out hover:scale-105'
            )}
          >
            <div className="flex flex-col space-y-1">
              <span className="text-[10px] font-mono font-semibold text-cyan-400">
                {f.badge}
              </span>
              <figcaption className="text-xs font-bold text-slate-100 font-sans truncate">
                {f.name}
              </figcaption>
            </div>
            <blockquote className="mt-2 text-[11px] text-slate-400 font-sans leading-snug line-clamp-2">
              {f.body}
            </blockquote>
          </figure>
        ))}
      </Marquee>
    ),
  },
  {
    Icon: Radio,
    name: 'Real-Time Agent Movement Feed',
    description:
      'Watch each specialized agent execute parallel checks with live status streaming and verifiable reasoning steps.',
    href: '/investigate',
    cta: 'Open live feed',
    className: 'col-span-3 lg:col-span-2',
    background: (
      <div className="absolute top-4 right-4 left-4 h-[240px] overflow-hidden [mask-image:linear-gradient(to_top,transparent_10%,#000_100%)] flex flex-col space-y-2.5 p-2">
        {mockNotifications.map((n, i) => {
          const NIcon = n.icon;
          return (
            <div
              key={i}
              className="liquid-glass rounded-xl p-3 flex items-center space-x-3 transition-all duration-300 hover:scale-[1.01]"
            >
              <div className={cn('w-8 h-8 rounded-lg border flex items-center justify-center shrink-0', n.color)}>
                <NIcon className="w-4 h-4" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-bold text-slate-200 truncate">{n.title}</h4>
                  <span className="text-[10px] font-mono text-slate-500">{n.time}</span>
                </div>
                <p className="text-[11px] text-slate-400 truncate mt-0.5">{n.desc}</p>
              </div>
            </div>
          );
        })}
      </div>
    ),
  },
  {
    Icon: Satellite,
    name: 'Satellite & Coordinate Alignment',
    description:
      'High-resolution orbital ESRI World Imagery and MapLibre GL verification match road geometries with precision.',
    href: '/investigate',
    cta: 'View satellite matching',
    className: 'col-span-3 lg:col-span-2',
    background: (
      <div className="absolute top-3 right-4 left-4 h-[230px] rounded-2xl border border-white/10 bg-slate-950/80 overflow-hidden [mask-image:linear-gradient(to_top,transparent_10%,#000_100%)] flex items-center justify-center">
        <div className="relative w-full h-full flex items-center justify-center bg-grid-pattern opacity-60">
          <div className="w-32 h-32 rounded-full border border-cyan-500/30 animate-ping absolute" />
          <div className="w-48 h-48 rounded-full border border-dashed border-cyan-400/40 animate-spin absolute" />
          <div className="flex flex-col items-center space-y-2 z-10">
            <div className="w-10 h-10 rounded-full bg-cyan-400 text-slate-950 flex items-center justify-center shadow-[0_0_25px_rgba(0,240,255,0.8)]">
              <Compass className="w-5 h-5 animate-pulse" />
            </div>
            <span className="text-xs font-mono font-bold text-cyan-300 bg-slate-950/80 px-2.5 py-1 rounded-full border border-cyan-500/30">
              31.5832° N, 74.3240° E
            </span>
          </div>
        </div>
      </div>
    ),
  },
  {
    Icon: Sun,
    name: 'Solar & Environmental Physics',
    description:
      'Validates hemisphere consistency using celestial shadow modeling and local biome flora classification.',
    href: '/investigate',
    cta: 'Explore physics engine',
    className: 'col-span-3 lg:col-span-1',
    background: (
      <div className="absolute top-8 right-6 left-6 h-[210px] [mask-image:linear-gradient(to_top,transparent_30%,#000_100%)] flex items-center justify-center">
        <div className="liquid-glass rounded-2xl p-4 w-full text-center space-y-2">
          <div className="w-10 h-10 rounded-full bg-amber-500/20 border border-amber-500/40 text-amber-400 flex items-center justify-center mx-auto shadow-[0_0_20px_rgba(245,158,11,0.3)]">
            <Sun className="w-5 h-5" />
          </div>
          <span className="text-xs font-bold text-slate-200 block">Solar Shadow Arc 214°</span>
          <span className="text-[11px] font-mono text-emerald-400">Hemisphere Match: 99.2%</span>
        </div>
      </div>
    ),
  },
];

export const Features: React.FC = () => {
  return (
    <section id="features" className="w-full max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-20 sm:py-28 space-y-12">
      {/* Section Header */}
      <div className="text-center space-y-3.5 max-w-3xl mx-auto">
        <motion.div
          className="liquid-glass rounded-full px-4 py-1.5 inline-flex items-center space-x-2 text-xs font-mono text-cyan-300 shadow-[0_0_20px_rgba(0,240,255,0.2)] mx-auto"
          initial={{ opacity: 0, y: 15 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
        >
          <Layers size={13} className="text-cyan-400" />
          <span>Cognitive OSINT Architecture</span>
        </motion.div>

        <motion.h2
          className="text-2xl sm:text-4xl lg:text-5xl font-extrabold text-slate-100 tracking-tight leading-[1.2]"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7, delay: 0.1 }}
        >
          Engineered For{' '}
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 via-sky-300 to-blue-500">
            Autonomous Scale
          </span>
        </motion.h2>

        <motion.p
          className="text-xs sm:text-sm md:text-base text-slate-400 font-sans leading-relaxed"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7, delay: 0.2 }}
        >
          A modular intelligence substrate designed to compose reasoning loops, execute sub-millisecond
          retrievals, and pinpoint real-world geographic coordinates with zero manual effort.
        </motion.p>
      </div>

      {/* Bento Grid */}
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
      >
        <BentoGrid className="w-full">
          {features.map((feature, idx) => (
            <BentoCard key={idx} {...feature} />
          ))}
        </BentoGrid>
      </motion.div>
    </section>
  );
};

export default Features;
