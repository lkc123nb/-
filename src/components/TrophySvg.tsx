import React, { useId } from 'react';
import { AchievementTier } from '../game/achievements';

interface TrophySvgProps {
  tier: AchievementTier;
  unlocked: boolean;
  className?: string;
}

const PALETTES: Record<
  AchievementTier,
  {
    top: string;
    mid: string;
    dark: string;
    rim: string;
    gem: string;
    base: string;
  }
> = {
  bronze: {
    top: '#f4c08c',
    mid: '#c4753d',
    dark: '#753f1b',
    rim: '#ffe1bd',
    gem: '#e08b46',
    base: '#4a2a18',
  },
  silver: {
    top: '#ffffff',
    mid: '#b6c2d4',
    dark: '#637082',
    rim: '#f2f7ff',
    gem: '#74c0fc',
    base: '#313945',
  },
  gold: {
    top: '#fff6b8',
    mid: '#f0b82e',
    dark: '#9e680e',
    rim: '#fffbe0',
    gem: '#ff6b4a',
    base: '#543510',
  },
  legendary: {
    top: '#ffe294',
    mid: '#ff7a38',
    dark: '#9e261b',
    rim: '#fff3c4',
    gem: '#ff2e4c',
    base: '#3b1514',
  },
};

export function TrophySvg({
  tier,
  unlocked,
  className = 'w-11 h-11',
}: TrophySvgProps) {
  const uid = useId().replace(/:/g, '');
  const p = PALETTES[tier];

  if (!unlocked) {
    return (
      <svg
        viewBox="0 0 48 48"
        className={className}
        aria-hidden="true"
      >
        {/* Locked Silhouette Trophy */}
        <path
          d="M14 10h20v11c0 6-4.5 10.5-10 10.5S14 27 14 21V10z"
          fill="#2d2018"
          stroke="#543c2c"
          strokeWidth="2"
        />
        <path
          d="M14 13H9c0 5.5 2 8.5 5 9.5M34 13h5c0 5.5-2 8.5-5 9.5"
          fill="none"
          stroke="#4d3728"
          strokeWidth="2.2"
          strokeLinecap="round"
        />
        <rect x="21" y="31" width="6" height="6" fill="#2d2018" stroke="#543c2c" strokeWidth="1.6" />
        <path
          d="M15 37h18l2 5H13l2-5z"
          fill="#261b14"
          stroke="#543c2c"
          strokeWidth="1.8"
          strokeLinejoin="round"
        />
        <circle cx="24" cy="19.5" r="2.2" fill="#594130" />
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 48 48" className={className} aria-hidden="true">
      <defs>
        <linearGradient id={`cup-${uid}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor={p.top} />
          <stop offset="52%" stopColor={p.mid} />
          <stop offset="100%" stopColor={p.dark} />
        </linearGradient>
        <linearGradient id={`shine-${uid}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.85" />
          <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
        </linearGradient>
      </defs>

      {/* Subtle radiant halo rays for gold & legendary */}
      {(tier === 'gold' || tier === 'legendary') && (
        <g
          stroke={tier === 'legendary' ? '#ff9654' : '#ffe380'}
          strokeWidth="1.6"
          strokeLinecap="round"
          strokeOpacity="0.65"
        >
          <line x1="24" y1="2.5" x2="24" y2="6" />
          <line x1="11" y1="5.5" x2="13.5" y2="8" />
          <line x1="37" y1="5.5" x2="34.5" y2="8" />
        </g>
      )}

      {/* Crown crest on top for Legendary */}
      {tier === 'legendary' && (
        <path
          d="M16 10L18.5 5.5L24 8.5L29.5 5.5L32 10Z"
          fill="#ffd94a"
          stroke="#2b110d"
          strokeWidth="1.5"
          strokeLinejoin="round"
        />
      )}

      {/* Handles */}
      <path
        d="M14 13H8.5c0 6.2 2.4 9.5 5.8 10.2M34 13h5.5c0 6.2-2.4 9.5-5.8 10.2"
        fill="none"
        stroke={p.mid}
        strokeWidth="2.8"
        strokeLinecap="round"
      />
      <path
        d="M14 13H8.5c0 6.2 2.4 9.5 5.8 10.2M34 13h5.5c0 6.2-2.4 9.5-5.8 10.2"
        fill="none"
        stroke="#24140c"
        strokeWidth="1"
        strokeLinecap="round"
      />

      {/* Main Chalice Body */}
      <path
        d="M13.5 10h21v11.2c0 6.2-4.6 10.8-10.5 10.8s-10.5-4.6-10.5-10.8V10z"
        fill={`url(#cup-${uid})`}
        stroke="#24140c"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />

      {/* Rim highlight */}
      <rect
        x="12.5"
        y="9"
        width="23"
        height="3.2"
        rx="1.2"
        fill={p.rim}
        stroke="#24140c"
        strokeWidth="1.4"
      />

      {/* Vertical Metallic Specular Streak */}
      <path
        d="M17.5 13.5h3v9.5c0 2.5 1 4.2 2 5-2.6-.7-5-2.8-5-6.2v-8.3z"
        fill={`url(#shine-${uid})`}
      />

      {/* Center Emblem Star / Gem */}
      {tier === 'bronze' ? (
        <circle
          cx="24"
          cy="20"
          r="3.2"
          fill={p.rim}
          stroke="#3b1e0c"
          strokeWidth="1.3"
        />
      ) : (
        <polygon
          points="24,15.2 25.5,18.4 29,18.8 26.4,21.1 27.1,24.5 24,22.8 20.9,24.5 21.6,21.1 19,18.8 22.5,18.4"
          fill={tier === 'legendary' ? p.gem : '#fff8d6'}
          stroke="#24140c"
          strokeWidth="1.2"
          strokeLinejoin="round"
        />
      )}

      {/* Stem */}
      <rect
        x="21.2"
        y="31.5"
        width="5.6"
        height="5.5"
        fill={p.dark}
        stroke="#24140c"
        strokeWidth="1.5"
      />

      {/* Pedestal Base */}
      <path
        d="M14.5 36.5h19l2 5.5H12.5l2-5.5z"
        fill={p.base}
        stroke="#1a0e09"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      <rect x="19" y="38.6" width="10" height="2" rx="0.6" fill={p.mid} />
    </svg>
  );
}
