'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { Globe2, LogIn } from 'lucide-react';
import { LiquidGlassButton } from '@/components/ui/LiquidGlassButton';

export const LandingNavbar: React.FC = () => {
  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    let lastScrollY = window.scrollY;

    const handleScroll = () => {
      const currentScrollY = window.scrollY;

      // Always full at the top of the page
      if (currentScrollY <= 20) {
        setIsScrolled(false);
      } else if (currentScrollY > lastScrollY && currentScrollY > 40) {
        // Scrolling DOWN -> morph to small pill
        setIsScrolled(true);
      } else if (currentScrollY < lastScrollY) {
        // Scrolling UP (even a bit) -> expand to full navbar
        setIsScrolled(false);
      }

      lastScrollY = currentScrollY;
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Shared liquid glass inline style (matching LiquidGlassButton)
  const glassStyle: React.CSSProperties = {
    background:
      'linear-gradient(180deg, rgba(62, 62, 66, 0.92) 0%, rgba(26, 26, 28, 0.98) 100%)',
    boxShadow:
      'inset 0 1px 0.5px rgba(255, 255, 255, 0.22), inset 0 -1px 0.5px rgba(0, 0, 0, 0.5), 0 0 0 1px rgba(255, 255, 255, 0.08), 0 4px 14px rgba(0, 0, 0, 0.4), 0 1px 3px rgba(0, 0, 0, 0.25)',
    backdropFilter: 'blur(24px)',
    WebkitBackdropFilter: 'blur(24px)',
  };

  return (
    <>
      {/* Gradual Top Blur Mask */}
      {isScrolled && <div className="gradual-blur-top" />}

      {/* Floating Center Capsule Navbar */}
      <header className="fixed top-5 left-1/2 -translate-x-1/2 z-50 flex items-center justify-center pointer-events-none">
        <div
          style={{
            ...glassStyle,
            width: isScrolled ? '158px' : '650px',
            maxWidth: '95vw',
            height: '56px', // Constant height across both expanded and collapsed states
            transition:
              'width 0.45s cubic-bezier(0.16, 1, 0.3, 1), padding 0.45s cubic-bezier(0.16, 1, 0.3, 1)',
          }}
          className={`rounded-full flex items-center select-none overflow-hidden pointer-events-auto transition-all ${
            isScrolled ? 'justify-center px-3.5' : 'justify-between px-4 sm:px-5'
          }`}
        >
          {/* ─── Left: Brand / Logo (Permanently Centered & Stable) ─── */}
          <Link
            href="/"
            className="flex items-center gap-2.5 shrink-0 py-1 group select-none z-10"
          >
            <div className="relative w-[34px] h-[34px] rounded-full bg-gradient-to-tr from-cyan-400 via-sky-400 to-blue-600 flex items-center justify-center text-slate-950 shadow-[0_0_14px_rgba(0,240,255,0.45)] group-hover:scale-105 transition-transform shrink-0">
              <Globe2 className="w-[17px] h-[17px] stroke-[2.4]" />
              <span className="absolute -top-0.5 -right-0.5 w-[7px] h-[7px] rounded-full bg-emerald-400 animate-ping" />
            </div>
            <span className="text-[17px] font-bold text-white tracking-tight whitespace-nowrap">
              WinkyGeo
            </span>
          </Link>

          {/* ─── Right: Nav Links + Cockpit Button (Smooth Blur Fade) ─── */}
          <div
            className={`flex items-center gap-5 sm:gap-6 transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] ${
              isScrolled
                ? 'opacity-0 filter blur-md pointer-events-none max-w-0 -translate-x-3 overflow-hidden'
                : 'opacity-100 filter-none pointer-events-auto max-w-[500px] translate-x-0 pl-6'
            }`}
          >
            <nav className="hidden md:flex items-center gap-4 lg:gap-5 text-[13.5px] font-sans font-semibold tracking-wider uppercase text-slate-300">
              <a
                href="#pricing"
                className="hover:text-white transition-colors whitespace-nowrap"
              >
                Pricing
              </a>
              <a
                href="#docs"
                className="hover:text-white transition-colors whitespace-nowrap"
              >
                Docs
              </a>
              <Link
                href="/investigate"
                className="hover:text-white transition-colors whitespace-nowrap"
              >
                Dashboard
              </Link>
              <a
                href="#enterprise"
                className="hover:text-white transition-colors whitespace-nowrap"
              >
                Enterprise
              </a>
            </nav>

            <LiquidGlassButton
              label="Cockpit"
              showIcon
              icon={<LogIn size={15} strokeWidth={2.2} />}
              href="/investigate"
              className="!h-[40px] !px-4.5 !text-[13.5px] !rounded-full whitespace-nowrap font-semibold shrink-0"
            />
          </div>
        </div>
      </header>
    </>
  );
};

export default LandingNavbar;
