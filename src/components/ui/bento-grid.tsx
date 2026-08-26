'use client';

import React, { ReactNode } from 'react';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { cn } from '@/lib/utils';

interface BentoGridProps {
  children: ReactNode;
  className?: string;
}

export const BentoGrid: React.FC<BentoGridProps> = ({ children, className }) => {
  return (
    <div
      className={cn(
        'grid w-full auto-rows-[22rem] grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4',
        className
      )}
    >
      {children}
    </div>
  );
};

export interface BentoCardProps {
  name: string;
  className?: string;
  background?: ReactNode;
  Icon: React.ElementType;
  description: string;
  href?: string;
  cta?: string;
}

export const BentoCard: React.FC<BentoCardProps> = ({
  name,
  className,
  background,
  Icon,
  description,
  href = '#',
  cta = 'Explore agent',
}) => {
  return (
    <div
      key={name}
      className={cn(
        'group relative col-span-3 flex flex-col justify-between overflow-hidden rounded-3xl',
        'liquid-glass p-6 transition-all duration-300 hover:scale-[1.01] hover:shadow-[0_0_40px_rgba(0,240,255,0.1)]',
        className
      )}
    >
      <div>{background}</div>
      <div className="pointer-events-none z-10 flex transform-gpu flex-col gap-1.5 p-2 transition-all duration-300 group-hover:-translate-y-2">
        <div className="w-9 h-9 rounded-xl bg-cyan-500/10 border border-cyan-500/20 text-cyan-400 flex items-center justify-center shadow-[0_0_15px_rgba(0,240,255,0.15)] mb-1">
          <Icon className="h-5 w-5 origin-left transform-gpu text-cyan-400 transition-all duration-300 ease-in-out group-hover:scale-110" />
        </div>
        <h3 className="text-base sm:text-lg font-bold text-slate-100 font-sans tracking-wide">
          {name}
        </h3>
        <p className="max-w-lg text-xs sm:text-sm text-slate-400 font-sans leading-relaxed">
          {description}
        </p>
      </div>

      <div
        className={cn(
          'pointer-events-none absolute bottom-0 flex w-full translate-y-10 transform-gpu flex-row items-center p-6 opacity-0 transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100'
        )}
      >
        <Link
          href={href}
          className="pointer-events-auto inline-flex items-center space-x-1.5 text-xs font-semibold font-mono text-cyan-300 hover:text-cyan-200 transition-colors"
        >
          <span>{cta}</span>
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>
      <div className="pointer-events-none absolute inset-0 transform-gpu transition-all duration-300 group-hover:bg-cyan-500/[.03]" />
    </div>
  );
};
