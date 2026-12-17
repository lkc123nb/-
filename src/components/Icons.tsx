import React from 'react';
import { PowerUpType, UpgradeType } from '../game/types';

export function HeartIcon({ filled = true, className = 'w-5 h-5' }: { filled?: boolean; className?: string }) {
  return (
    <svg viewBox="0 0 16 16" className={className} aria-hidden="true">
      <path
        d="M4 2h3v1h2V2h3v1h2v3h-1v2h-1v1h-1v1h-1v1H9v1H7v-1H6v-1H5V9H4V8H3V6H2V3h2V2z"
        fill={filled ? '#e03636' : '#3d2820'}
        stroke="#1a0e0a"
        strokeWidth="1"
      />
      {filled && <rect x="4" y="4" width="2" height="2" fill="#ff9e9e" />}
    </svg>
  );
}

export function CoinIcon({ className = 'w-5 h-5' }: { className?: string }) {
  return (
    <svg viewBox="0 0 16 16" className={className} aria-hidden="true">
      <circle cx="8" cy="8" r="6.5" fill="#f5c542" stroke="#24150a" strokeWidth="1.5" />
      <circle cx="8" cy="8" r="4.2" fill="#d99a1e" />
      <rect x="7.2" y="5" width="1.6" height="6" fill="#fff4bd" />
    </svg>
  );
}

export function PowerUpSvg({ type, className = 'w-7 h-7' }: { type: PowerUpType; className?: string }) {
  switch (type) {
    case 'coffee':
      return (
        <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
          <path d="M5 8h11v9a4 4 0 0 1-4 4H9a4 4 0 0 1-4-4V8z" fill="#f2ead9" stroke="#1e120b" strokeWidth="1.8" />
          <path d="M16 10h2.5a2.5 2.5 0 0 1 0 5H16" fill="none" stroke="#f2ead9" strokeWidth="2.2" />
          <rect x="7" y="10" width="7" height="5" fill="#5e3a24" />
          <path d="M8 5c0-1.5 1-2 1-3M12 5c0-1.5 1-2 1-3" stroke="#ffe49e" strokeWidth="1.8" strokeLinecap="round" />
        </svg>
      );
    case 'machine_gun':
      return (
        <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
          <rect x="3" y="8" width="16" height="5" rx="1" fill="#8b97a6" stroke="#181210" strokeWidth="1.6" />
          <rect x="19" y="9.5" width="3" height="2" fill="#d9b54a" />
          <rect x="8" y="13" width="4" height="7" fill="#6b3e22" stroke="#181210" strokeWidth="1.5" />
          <rect x="13" y="13" width="3" height="5" fill="#f2c14e" stroke="#181210" strokeWidth="1.2" />
        </svg>
      );
    case 'wagon_wheel':
      return (
        <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
          <circle cx="12" cy="12" r="8.5" fill="none" stroke="#a66433" strokeWidth="3" />
          <circle cx="12" cy="12" r="2.5" fill="#f2c14e" stroke="#1e120b" strokeWidth="1.2" />
          <path d="M12 3.5v17M3.5 12h17M6 6l12 12M18 6L6 18" stroke="#78421d" strokeWidth="1.8" />
        </svg>
      );
    case 'sheriff_badge':
      return (
        <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
          <polygon
            points="12,2.5 14.9,8.3 21.2,9.2 16.6,13.7 17.7,20 12,17 6.3,20 7.4,13.7 2.8,9.2 9.1,8.3"
            fill="#ffd447"
            stroke="#24150a"
            strokeWidth="1.6"
          />
          <circle cx="12" cy="12" r="2.4" fill="#fff7cc" />
        </svg>
      );
    case 'shotgun':
      return (
        <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
          <path d="M3 16l5-4 11-7 2 3-11 7-4 4z" fill="#8b97a6" stroke="#1c120c" strokeWidth="1.6" />
          <path d="M3 16l4-3 2 3-4 3z" fill="#824622" stroke="#1c120c" strokeWidth="1.4" />
        </svg>
      );
    case 'smoke_bomb':
      return (
        <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
          <circle cx="12" cy="13" r="6.5" fill="#9a6ee0" stroke="#1f122e" strokeWidth="1.8" />
          <circle cx="9.5" cy="11" r="2" fill="#e1d1ff" />
          <rect x="10.5" y="4" width="3" height="3" fill="#d9c6f7" stroke="#1f122e" strokeWidth="1.2" />
        </svg>
      );
    case 'nuke':
      return (
        <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
          <circle cx="11" cy="14" r="7" fill="#2d2933" stroke="#120e14" strokeWidth="1.8" />
          <circle cx="9" cy="12" r="2" fill="#635c6e" />
          <path d="M14 8l3-3" stroke="#c98e49" strokeWidth="2.2" strokeLinecap="round" />
          <circle cx="18.5" cy="4.5" r="2.5" fill="#ff9429" />
          <circle cx="18.5" cy="4.5" r="1.2" fill="#fff3b0" />
        </svg>
      );
    default:
      return <CoinIcon className={className} />;
  }
}

export function UpgradeSvg({ type, className = 'w-6 h-6' }: { type: UpgradeType; className?: string }) {
  if (type === 'boots') {
    return (
      <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
        <path d="M8 4h6v10h4a2 2 0 0 1 2 2v3H6V15l2-1V4z" fill="#9e5a2b" stroke="#1f120b" strokeWidth="1.7" />
        <rect x="8" y="8" width="6" height="2" fill="#f2c14e" />
      </svg>
    );
  }
  if (type === 'gun') {
    return <PowerUpSvg type="machine_gun" className={className} />;
  }
  if (type === 'ammo') {
    return (
      <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
        <path d="M7 9a2.5 2.5 0 0 1 5 0v10H7V9zM13 9a2.5 2.5 0 0 1 5 0v10h-5V9z" fill="#f0bd3c" stroke="#1f120b" strokeWidth="1.6" />
        <rect x="7" y="14" width="5" height="2" fill="#a86d19" />
        <rect x="13" y="14" width="5" height="2" fill="#a86d19" />
      </svg>
    );
  }
  return <HeartIcon filled className={className} />;
}

export function PrairieKingTitleLockup() {
  return (
    <div className="flex flex-col items-center select-none">
      <svg
        viewBox="0 0 460 132"
        className="w-[min(90vw,460px)] h-auto drop-shadow-[0_6px_18px_rgba(14,8,4,0.85)]"
        role="img"
        aria-label="草原大王 Prairie King"
      >
        <defs>
          <linearGradient id="goldText" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#fff6cc" />
            <stop offset="48%" stopColor="#f5c142" />
            <stop offset="100%" stopColor="#c4731d" />
          </linearGradient>
          <linearGradient id="ribbonGrad" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#4f1d18" />
            <stop offset="50%" stopColor="#7c2821" />
            <stop offset="100%" stopColor="#4f1d18" />
          </linearGradient>
        </defs>

        {/* Subtle Western Sheriff Emblem Crown */}
        <g transform="translate(230, 20)">
          <line x1="-112" y1="0" x2="-22" y2="0" stroke="#e3b149" strokeWidth="1.5" strokeOpacity="0.7" />
          <line x1="22" y1="0" x2="112" y2="0" stroke="#e3b149" strokeWidth="1.5" strokeOpacity="0.7" />
          <polygon
            points="0,-13 3.4,-4.2 12.6,-3.5 5.4,2.4 7.7,11.5 0,6.6 -7.7,11.5 -5.4,2.4 -12.6,-3.5 -3.4,-4.2"
            fill="#f7ca4d"
            stroke="#261309"
            strokeWidth="1.6"
          />
        </g>

        {/* Main Chinese Display Title */}
        <text
          x="230"
          y="82"
          textAnchor="middle"
          fill="#261208"
          stroke="#261208"
          strokeWidth="10"
          strokeLinejoin="round"
          style={{
            fontFamily: "'Noto Sans SC', serif",
            fontWeight: 900,
            fontSize: '56px',
            letterSpacing: '0.12em',
          }}
        >
          草原大王
        </text>
        <text
          x="230"
          y="80"
          textAnchor="middle"
          fill="url(#goldText)"
          style={{
            fontFamily: "'Noto Sans SC', serif",
            fontWeight: 900,
            fontSize: '56px',
            letterSpacing: '0.12em',
          }}
        >
          草原大王
        </text>

        {/* Subtitle Western Banner */}
        <path
          d="M118 96 L342 96 L332 118 L128 118 Z"
          fill="url(#ribbonGrad)"
          stroke="#e0aa43"
          strokeWidth="1.5"
        />
        <text
          x="230"
          y="111.5"
          textAnchor="middle"
          fill="#f7e8c8"
          style={{
            fontFamily: "'Cinzel', serif",
            fontWeight: 700,
            fontSize: '12.5px',
            letterSpacing: '0.26em',
          }}
        >
          JOURNEY OF THE PRAIRIE KING
        </text>
      </svg>
    </div>
  );
}
