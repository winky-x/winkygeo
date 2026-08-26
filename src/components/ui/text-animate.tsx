'use client';

import React, { memo } from 'react';
import { motion, AnimatePresence, Variants } from 'framer-motion';

type AnimationType = 'text' | 'word' | 'character' | 'line';
type AnimationVariant =
  | 'fadeIn'
  | 'blurIn'
  | 'blurInUp'
  | 'blurInDown'
  | 'slideUp'
  | 'slideDown'
  | 'scaleUp';

interface TextAnimateProps {
  children: string;
  className?: string;
  segmentClassName?: string;
  delay?: number;
  duration?: number;
  as?: keyof JSX.IntrinsicElements;
  by?: AnimationType;
  animation?: AnimationVariant;
  once?: boolean;
}

const staggerTimings: Record<AnimationType, number> = {
  text: 0.06,
  word: 0.05,
  character: 0.02,
  line: 0.06,
};

const defaultItemAnimationVariants: Record<
  AnimationVariant,
  { container: Variants; item: Variants }
> = {
  fadeIn: {
    container: {
      hidden: { opacity: 0 },
      show: { opacity: 1, transition: { staggerChildren: 0.05 } },
    },
    item: {
      hidden: { opacity: 0, y: 10 },
      show: { opacity: 1, y: 0, transition: { duration: 0.25 } },
    },
  },
  blurIn: {
    container: {
      hidden: { opacity: 0 },
      show: { opacity: 1, transition: { staggerChildren: 0.03 } },
    },
    item: {
      hidden: { opacity: 0, filter: 'blur(8px)' },
      show: { opacity: 1, filter: 'blur(0px)', transition: { duration: 0.25 } },
    },
  },
  blurInUp: {
    container: {
      hidden: { opacity: 0 },
      show: { opacity: 1, transition: { staggerChildren: 0.03 } },
    },
    item: {
      hidden: { opacity: 0, filter: 'blur(8px)', y: 12 },
      show: {
        opacity: 1,
        filter: 'blur(0px)',
        y: 0,
        transition: { duration: 0.25, ease: 'easeOut' },
      },
    },
  },
  blurInDown: {
    container: {
      hidden: { opacity: 0 },
      show: { opacity: 1, transition: { staggerChildren: 0.03 } },
    },
    item: {
      hidden: { opacity: 0, filter: 'blur(8px)', y: -12 },
      show: { opacity: 1, filter: 'blur(0px)', y: 0, transition: { duration: 0.25 } },
    },
  },
  slideUp: {
    container: {
      hidden: { opacity: 0 },
      show: { opacity: 1, transition: { staggerChildren: 0.04 } },
    },
    item: {
      hidden: { opacity: 0, y: 15 },
      show: { opacity: 1, y: 0, transition: { duration: 0.25 } },
    },
  },
  slideDown: {
    container: {
      hidden: { opacity: 0 },
      show: { opacity: 1, transition: { staggerChildren: 0.04 } },
    },
    item: {
      hidden: { opacity: 0, y: -15 },
      show: { opacity: 1, y: 0, transition: { duration: 0.25 } },
    },
  },
  scaleUp: {
    container: {
      hidden: { opacity: 0 },
      show: { opacity: 1, transition: { staggerChildren: 0.04 } },
    },
    item: {
      hidden: { opacity: 0, scale: 0.7 },
      show: { opacity: 1, scale: 1, transition: { duration: 0.25 } },
    },
  },
};

const TextAnimateBase: React.FC<TextAnimateProps> = ({
  children,
  delay = 0,
  duration = 0.3,
  className = '',
  segmentClassName = '',
  by = 'word',
  animation = 'blurInUp',
  once = true,
}) => {
  let segments: string[] = [];
  switch (by) {
    case 'word':
      segments = children.split(/(\s+)/);
      break;
    case 'character':
      segments = children.split('');
      break;
    case 'line':
      segments = children.split('\n');
      break;
    case 'text':
    default:
      segments = [children];
      break;
  }

  const anim = defaultItemAnimationVariants[animation];

  return (
    <motion.span
      variants={anim.container}
      initial="hidden"
      animate="show"
      className={`inline-block ${className}`}
    >
      {segments.map((segment, i) => (
        <motion.span
          key={`${by}-${segment}-${i}`}
          variants={anim.item}
          custom={i * staggerTimings[by]}
          className={`inline-block ${by === 'word' && segment === ' ' ? 'w-[0.25em]' : ''} ${segmentClassName}`}
        >
          {segment}
        </motion.span>
      ))}
    </motion.span>
  );
};

export const TextAnimate = memo(TextAnimateBase);
