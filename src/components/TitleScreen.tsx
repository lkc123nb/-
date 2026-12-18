import React, { useState } from 'react';
import { BookOpen, MapPin, Shirt, Trophy, Volume2, VolumeX } from 'lucide-react';
import titleArtUrl from '../assets/images/prairie_king_title_art_1797510641425.jpg';
import { CAMPAIGN_STAGES } from '../game/stages';
import { DifficultyId } from '../game/types';
import { PrairieKingTitleLockup } from './Icons';

interface TitleScreenProps {
  highScore: number;
  bestStageCode: string;
  difficulty: DifficultyId;
  selectedStageIndex: number;
  maxUnlockedStageIndex: number;
  unlockedAchievements: number;
  totalAchievements: number;
  muted: boolean;
  onSelectDifficulty: (d: DifficultyId) => void;
  onStart: () => void;
  onOpenGuide: () => void;
  onOpenTrophies: () => void;
  onOpenOutfitter: () => void;
  onOpenStageSelect: () => void;
  onToggleMute: () => void;
}

const DIFFICULTIES: { id: DifficultyId; label: string; hint: string }[] = [
  { id: 'casual', label: '解压休闲', hint: '5红心 · 高掉率' },
  { id: 'normal', label: '标准冒险', hint: '3红心 · 经典平衡' },
  { id: 'hardcore', label: '荒野硬核', hint: '2红心 · 1.5×得分' },
];

export function TitleScreen({
  highScore,
  bestStageCode,
  difficulty,
  selectedStageIndex,
  maxUnlockedStageIndex,
  unlockedAchievements,
  totalAchievements,
  muted,
  onSelectDifficulty,
  onStart,
  onOpenGuide,
  onOpenTrophies,
  onOpenOutfitter,
  onOpenStageSelect,
  onToggleMute,
}: TitleScreenProps) {
  const [imgError, setImgError] = useState(false);
  const selectedStage =
    CAMPAIGN_STAGES[selectedStageIndex] ?? CAMPAIGN_STAGES[0];

  return (
    <div className="relative w-full h-full overflow-hidden bg-[#1b1116] flex flex-col justify-between">
      {/* Illustrated 16:9 Pixel-Art Key Art Backdrop (ES module import for portable GitHub Pages builds) */}
      {!imgError ? (
        <img
          src={titleArtUrl}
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
            'linear-gradient(180deg, rgba(16,10,20,0.68) 0%, rgba(16,10,20,0.22) 38%, rgba(18,11,8,0.14) 60%, rgba(16,10,6,0.86) 100%)',
        }}
        aria-hidden="true"
      />

      {/* Top right quiet affordances: Outfitter, Trophies, Field Guide & Audio */}
      <div className="relative z-10 flex items-center justify-end gap-1.5 sm:gap-2.5 px-3 sm:px-6 pt-5">
        <button
          type="button"
          onClick={onOpenOutfitter}
          className="h-10 px-2.5 sm:px-3.5 inline-flex items-center gap-1.5 rounded-lg bg-[#1d130e]/82 hover:bg-[#2b1c14] border border-[#b58747]/45 text-[#f5e7cb] text-xs sm:text-sm font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[#f5c542]"
        >
          <Shirt className="w-4 h-4 text-[#f5c542]" />
          <span>装扮</span>
        </button>

        <button
          type="button"
          onClick={onOpenTrophies}
          className="h-10 px-2.5 sm:px-3.5 inline-flex items-center gap-1.5 rounded-lg bg-[#1d130e]/82 hover:bg-[#2b1c14] border border-[#b58747]/45 text-[#f5e7cb] text-xs sm:text-sm font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[#f5c542]"
        >
          <Trophy className="w-4 h-4 text-[#ffd94a]" />
          <span>奖杯</span>
          <span className="font-mono-num text-[#ffd94a] font-bold">
            {unlockedAchievements}/{totalAchievements}
          </span>
        </button>

        <button
          type="button"
          onClick={onOpenGuide}
          className="h-10 px-3 sm:px-3.5 inline-flex items-center gap-1.5 sm:gap-2 rounded-lg bg-[#1d130e]/82 hover:bg-[#2b1c14] border border-[#b58747]/45 text-[#f5e7cb] text-xs sm:text-sm font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[#f5c542]"
        >
          <BookOpen className="w-4 h-4 text-[#f5c542]" />
          <span>图鉴</span>
        </button>

        <button
          type="button"
          onClick={onToggleMute}
          aria-label={muted ? '开启音效' : '关闭音效'}
          className="h-10 px-3.5 inline-flex items-center gap-2 rounded-lg bg-[#1d130e]/82 hover:bg-[#2b1c14] border border-[#b58747]/45 text-[#f5e7cb] text-sm font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[#f5c542]"
        >
          {muted ? (
            <VolumeX className="w-4 h-4 text-[#d4a36a]" />
          ) : (
            <Volume2 className="w-4 h-4 text-[#f5c542]" />
          )}
          <span>{muted ? '静音' : '音效开'}</span>
        </button>
      </div>

      {/* Upper 40% Calm Twilight Sky: Title Lockup */}
      <div className="relative z-10 flex flex-col items-center justify-start pt-1 md:pt-3 px-4">
        <div className="animate-subtle-float">
          <PrairieKingTitleLockup />
        </div>

        {/* Quiet unboxed high-score metadata line */}
        <div className="mt-2.5 flex items-center gap-3 text-xs sm:text-sm text-[#f3dfb9]/92 font-medium tracking-wide drop-shadow-[0_1px_3px_rgba(0,0,0,0.9)]">
          <span className="font-mono-num">最高分 {highScore.toLocaleString()}</span>
          <span aria-hidden="true" className="text-[#d4a359]">·</span>
          <span className="font-mono-num">最远关卡 {bestStageCode}</span>
          <span aria-hidden="true" className="text-[#d4a359]">·</span>
          <span>三幕荒野与首领决战</span>
        </div>
      </div>

      {/* Lower Action Zone: Difficulty + Stage Selector + Primary Start CTA + Flat Control Hint */}
      <div className="relative z-10 flex flex-col items-center pb-6 sm:pb-8 px-4 gap-3">
        <div className="flex flex-wrap items-center justify-center gap-2">
          {/* Interactive difficulty segmented control */}
          <div
            role="radiogroup"
            aria-label="选择游戏难度"
            className="inline-flex items-center gap-1 p-1 rounded-lg bg-[#1a110c]/88 border border-[#8f6638]/55"
          >
            {DIFFICULTIES.map((item) => {
              const active = difficulty === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  onClick={() => onSelectDifficulty(item.id)}
                  className={`px-3 py-1.5 rounded-md text-xs sm:text-sm font-bold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                    active
                      ? 'bg-[#e3a33a] text-[#1a0f08]'
                      : 'text-[#e8d5b5] hover:text-white hover:bg-[#2c1d14]'
                  }`}
                  title={item.hint}
                >
                  {item.label}
                </button>
              );
            })}
          </div>

          {/* Interactive Stage Select trigger */}
          <button
            type="button"
            onClick={onOpenStageSelect}
            className="h-10 px-3.5 inline-flex items-center gap-1.5 rounded-lg bg-[#1a110c]/88 hover:bg-[#2c1d14] border border-[#b58747]/65 text-xs sm:text-sm font-bold text-[#ffebb8] transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <MapPin className="w-3.5 h-3.5 text-[#ffd94a]" />
            <span>选关：</span>
            <span className="font-mono-num text-[#ffd94a]">{selectedStage.code}</span>
            <span>{selectedStage.name}</span>
            {maxUnlockedStageIndex > 0 && (
              <span className="text-[11px] font-mono-num text-[#c7aa84]">
                ({maxUnlockedStageIndex + 1}/{CAMPAIGN_STAGES.length})
              </span>
            )}
          </button>
        </div>

        <button
          type="button"
          onClick={onStart}
          className="group relative h-14 px-10 rounded-lg bg-[#d98c2b] hover:bg-[#eb9d38] active:scale-[0.98] text-[#1a0f08] font-black text-lg tracking-[0.14em] border-2 border-[#ffe294] shadow-[0_6px_0_#6e3b10,0_12px_28px_rgba(0,0,0,0.55)] transition-transform duration-150 cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#ffe294]"
        >
          {selectedStageIndex > 0
            ? `从 ${selectedStage.code} 出发`
            : '开始冒险'}
        </button>

        <p className="text-center text-xs sm:text-sm text-[#efe0c4]/90 tracking-wide drop-shadow-[0_1px_3px_rgba(0,0,0,0.95)]">
          WASD 移动 · 方向键或鼠标 射击 · Space 冲刺闪避 · E 使用道具 · Esc 暂停
        </p>
      </div>
    </div>
  );
}
