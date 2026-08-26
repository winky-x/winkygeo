'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { LogIn, Compass, ArrowRight, Check } from 'lucide-react';

export interface LiquidGlassButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  label?: string;
  icon?: React.ReactNode;
  showIcon?: boolean;
  isJoined?: boolean;
  onJoinToggle?: (joined: boolean) => void;
  href?: string;
}

export const LiquidGlassButton: React.FC<LiquidGlassButtonProps> = ({
  label = 'Cockpit',
  icon,
  showIcon = false,
  isJoined: externalIsJoined,
  onJoinToggle,
  onClick,
  className = '',
  style,
  href,
  children,
  ...props
}) => {
  const router = useRouter();
  const [internalJoined, setInternalJoined] = useState(false);
  const isJoined = externalIsJoined !== undefined ? externalIsJoined : internalJoined;

  const handleClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    onClick?.(e);
    const next = !isJoined;
    if (externalIsJoined === undefined) setInternalJoined(next);
    onJoinToggle?.(next);

    if (href) {
      router.push(href);
    }
  };

  const displayText = children || (isJoined ? 'Joined' : label);

  return (
    <button
      type="button"
      onClick={handleClick}
      style={{
        background: isJoined
          ? 'linear-gradient(180deg, rgba(38, 76, 50, 0.94) 0%, rgba(16, 36, 22, 0.98) 100%)'
          : 'linear-gradient(180deg, rgba(62, 62, 66, 0.92) 0%, rgba(26, 26, 28, 0.98) 100%)',
        boxShadow: isJoined
          ? 'inset 0 1px 0.5px rgba(110, 231, 183, 0.35), inset 0 -1px 0.5px rgba(0, 0, 0, 0.5), 0 0 0 1px rgba(110, 231, 183, 0.18), 0 4px 14px rgba(0, 0, 0, 0.4), 0 0 16px rgba(16, 185, 129, 0.15)'
          : 'inset 0 1px 0.5px rgba(255, 255, 255, 0.22), inset 0 -1px 0.5px rgba(0, 0, 0, 0.5), 0 0 0 1px rgba(255, 255, 255, 0.08), 0 4px 14px rgba(0, 0, 0, 0.4), 0 1px 3px rgba(0, 0, 0, 0.25)',
        ...style,
      }}
      className={`
        group relative inline-flex items-center justify-center gap-2
        h-[38px] sm:h-[42px] px-5 sm:px-6 rounded-full
        font-sans font-semibold text-[13px] sm:text-[14px] leading-none tracking-[-0.01em]
        ${isJoined ? 'text-emerald-300' : 'text-white'}
        backdrop-blur-xl
        select-none outline-none cursor-pointer border-none
        transition-all duration-200 cubic-bezier(0.16, 1, 0.3, 1)
        hover:scale-[1.02] active:scale-[0.97]
        hover:brightness-110
        ${className}
      `}
      {...props}
    >
      {showIcon && (
        <span className="flex-shrink-0 transition-transform duration-200 group-hover:translate-y-[-0.5px]">
          {icon ? (
            icon
          ) : isJoined ? (
            <Check size={15} strokeWidth={2.4} />
          ) : (
            <LogIn size={15} strokeWidth={2.2} />
          )}
        </span>
      )}
      <span>{displayText}</span>
    </button>
  );
};

export default LiquidGlassButton;
