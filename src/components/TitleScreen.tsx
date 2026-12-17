import React, { useState } from 'react';
import { Volume2, VolumeX } from 'lucide-react';
import { PrairieKingTitleLockup } from './Icons';

interface TitleScreenProps {
  highScore: number;
  bestStageCode: string;
  muted: boolean;
  onStart: () => void;
  onToggleMute: () => void;
}

const TITLE_ART_URL = '/src/assets/images/prairie_king_title_art_1797510641425.jpg';

export function TitleScreen({
  highScore,
  bestStageCode,
  muted,
  onStart,
  onToggleMute,
}: TitleScreenProps) {
  const [imgError, setImgError] = useState(false);

  return (
    <div className="relative w-full h-full overflow-hidden bg-[#1b1116] flex flex-col justify-between">
      {/* Illustrated 16:9 Pixel-Art Key Art Backdrop */}
      {!imgError ? (
        <img
          src={TITLE_ART_URL}
          alt="夕阳下的西部荒野与草原游侠"
          referrerPolicy="no-referrer"
          onError={() => setImgError(true)}
          className="absolute inset-0 w-full h-full object-cover object-center select-none pointer-events-none"
        />
      ) : (
        <div
          className="absolute inset-0 bg-gradient-to-b from-[#23152e] via-[#7a3b2e] to-[#c77f3c]"
          aria-hidden="true"
        />
      )}

      {/* Measured contrast scrims preserving the artwork focal centerpiece */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            'linear-gradient(180deg, rgba(16,10,20,0.68) 0%, rgba(16,10,20,0.22) 38%, rgba(18,11,8,0.12) 62%, rgba(16,10,6,0.82) 100%)',
        }}
        aria-hidden="true"
      />

      {/* Top right quiet audio affordance */}
      <div className="relative z-10 flex items-center justify-end px-6 pt-5">
        <button
          type="button"
          onClick={onToggleMute}
          aria-label={muted ? '开启音效' : '关闭音效'}
          className="h-10 px-3.5 inline-flex items-center gap-2 rounded-lg bg-[#1d130e]/80 hover:bg-[#2b1c14] border border-[#b58747]/40 text-[#f5e7cb] text-sm font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[#f5c542]"
        >
          {muted ? <VolumeX className="w-4 h-4 text-[#d4a36a]" /> : <Volume2 className="w-4 h-4 text-[#f5c542]" />}
          <span>{muted ? '静音' : '音效开'}</span>
        </button>
      </div>

      {/* Upper 40% Calm Twilight Sky: Title Lockup */}
      <div className="relative z-10 flex flex-col items-center justify-start pt-2 md:pt-4 px-4">
        <div className="animate-subtle-float">
          <PrairieKingTitleLockup />
        </div>

        {/* Quiet unboxed high-score metadata line (zero pills) */}
        <div className="mt-3 flex items-center gap-3 text-xs sm:text-sm text-[#f3dfb9]/90 font-medium tracking-wide drop-shadow-[0_1px_3px_rgba(0,0,0,0.9)]">
          <span className="font-mono-num">最高分 {highScore.toLocaleString()}</span>
          <span aria-hidden="true" className="text-[#d4a359]">·</span>
          <span className="font-mono-num">最远关卡 {bestStageCode}</span>
          <span aria-hidden="true" className="text-[#d4a359]">·</span>
          <span>三幕荒野与首领决战</span>
        </div>
      </div>

      {/* Lower Action Zone: Single Dominant Start CTA + Flat Control Hint */}
      <div className="relative z-10 flex flex-col items-center pb-7 sm:pb-9 px-4 gap-4">
        <button
          type="button"
          onClick={onStart}
          className="group relative h-14 px-10 rounded-lg bg-[#d98c2b] hover:bg-[#eb9d38] active:scale-[0.98] text-[#1a0f08] font-black text-lg tracking-[0.14em] border-2 border-[#ffe294] shadow-[0_6px_0_#6e3b10,0_12px_28px_rgba(0,0,0,0.55)] transition-transform duration-150 cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#ffe294]"
        >
          开始冒险
        </button>

        <p className="text-center text-xs sm:text-sm text-[#efe0c4]/90 tracking-wide drop-shadow-[0_1px_3px_rgba(0,0,0,0.95)]">
          WASD 移动 · 方向键或鼠标 射击 · Space 冲刺闪避 · E 使用道具 · Esc 暂停
        </p>
      </div>
    </div>
  );
}
