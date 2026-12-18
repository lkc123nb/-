import React from 'react';
import { AchievementToastItem, TIER_META } from '../game/achievements';
import { TrophySvg } from './TrophySvg';

interface AchievementToastProps {
  item: AchievementToastItem | null;
}

export function AchievementToast({ item }: AchievementToastProps) {
  if (!item) return null;

  const { achievement } = item;
  const meta = TIER_META[achievement.tier];

  return (
    <div
      key={item.key}
      role="status"
      aria-live="polite"
      className="pointer-events-none fixed top-16 right-3 sm:right-5 z-50 w-[min(92vw,310px)] animate-toast-slide-in"
    >
      <div
        className="flex items-center gap-3 p-3 rounded-xl border-2 shadow-[0_12px_28px_rgba(0,0,0,0.65)]"
        style={{
          backgroundColor: meta.bg,
          borderColor: meta.border,
        }}
      >
        <div className="w-12 h-12 rounded-lg bg-[#160e0a] border border-[#523927] flex items-center justify-center shrink-0">
          <TrophySvg tier={achievement.tier} unlocked className="w-10 h-10" />
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1.5 text-[11px] font-bold tracking-wide">
            <span style={{ color: meta.accent }}>成就解锁</span>
            <span aria-hidden="true" className="text-[#8a6e54]">·</span>
            <span className="text-[#d9c1a0]">{meta.label}</span>
          </div>
          <div className="mt-0.5 text-sm font-black text-[#fff3d6] truncate">
            {achievement.title}
          </div>
          <div className="mt-0.5 text-xs font-mono-num font-bold text-[#ffd94a] truncate">
            奖励 {achievement.reward.label}
          </div>
        </div>
      </div>
    </div>
  );
}
