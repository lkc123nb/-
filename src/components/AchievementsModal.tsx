import React, { useState } from 'react';
import { X } from 'lucide-react';
import {
  ACHIEVEMENTS,
  AchievementCategory,
  AchievementSaveState,
  getAchievementProgress,
  getStartingBonusCoins,
  TIER_META,
} from '../game/achievements';
import { TrophySvg } from './TrophySvg';

interface AchievementsModalProps {
  open: boolean;
  save: AchievementSaveState;
  onClose: () => void;
}

const FILTER_TABS: { id: 'all' | AchievementCategory; label: string }[] = [
  { id: 'all', label: '全部奖杯' },
  { id: 'kills', label: '击杀里程碑' },
  { id: 'stages', label: '关卡征服' },
  { id: 'upgrades', label: '装备满级' },
];

export function AchievementsModal({
  open,
  save,
  onClose,
}: AchievementsModalProps) {
  const [filter, setFilter] = useState<'all' | AchievementCategory>('all');

  if (!open) return null;

  const unlockedCount = Object.keys(save.unlocked).length;
  const totalCount = ACHIEVEMENTS.length;
  const completionPct = Math.round((unlockedCount / totalCount) * 100);
  const bonusCoins = getStartingBonusCoins(save);

  const visibleList =
    filter === 'all'
      ? ACHIEVEMENTS
      : ACHIEVEMENTS.filter((a) => a.category === filter);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#120b08]/84 px-4 py-6"
      role="dialog"
      aria-modal="true"
      aria-label="荣誉奖杯室"
    >
      <div className="w-full max-w-2xl max-h-[88vh] flex flex-col rounded-xl bg-[#241811] border-2 border-[#b58441] shadow-2xl overflow-hidden">
        {/* Top Header */}
        <div className="flex items-start justify-between gap-4 px-5 pt-4 pb-3 border-b border-[#4a3222] shrink-0">
          <div className="min-w-0">
            <div className="flex items-baseline gap-3">
              <h2 className="text-lg sm:text-xl font-black text-[#ffebb8] tracking-wide">
                荣誉奖杯室
              </h2>
              <span className="font-mono-num text-sm font-bold text-[#ffd94a]">
                {unlockedCount} / {totalCount} ({completionPct}%)
              </span>
            </div>

            {/* Quiet unboxed summary metadata line */}
            <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-[#cbb291]">
              <span className="font-mono-num">
                累计击杀 {save.lifetimeKills.toLocaleString()}
              </span>
              <span aria-hidden="true" className="text-[#8a6a4b]">·</span>
              <span className="font-mono-num">最高连击 {save.bestCombo}</span>
              <span aria-hidden="true" className="text-[#8a6a4b]">·</span>
              <span className="text-[#ffd94a] font-medium">
                奖杯庇佑：开局额外 +{bonusCoins} 金币（每 3 座奖杯 +1G，最高 +4G）
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="关闭荣誉奖杯室"
            className="w-9 h-9 inline-flex items-center justify-center rounded-md bg-[#332217] hover:bg-[#452e20] text-[#f2dfc0] cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Overall Progress + Category Filter Tabs */}
        <div className="px-5 py-3 bg-[#1d130d] border-b border-[#422c1e] flex flex-col sm:flex-row sm:items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-1 p-1 rounded-lg bg-[#150d09] border border-[#452f20] overflow-x-auto">
            {FILTER_TABS.map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setFilter(t.id)}
                className={`px-3 py-1.5 rounded-md text-xs font-bold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  filter === t.id
                    ? 'bg-[#d98c2b] text-[#1a0f08]'
                    : 'text-[#cbb291] hover:text-[#fff0d4]'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          <div className="w-full sm:w-40 h-2 bg-[#140c08] rounded-xs overflow-hidden border border-[#523724]">
            <div
              className="h-full bg-[#e6a639] transition-[width] duration-200"
              style={{ width: `${completionPct}%` }}
            />
          </div>
        </div>

        {/* Trophy Cards Grid */}
        <div className="flex-1 overflow-y-auto p-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {visibleList.map((ach) => {
              const unlockedAt = save.unlocked[ach.id];
              const isUnlocked = Boolean(unlockedAt);
              const isHiddenLocked = Boolean(ach.secret) && !isUnlocked;
              const meta = TIER_META[ach.tier];
              const progress = getAchievementProgress(ach, save);
              const pct = Math.min(100, Math.round((progress / ach.target) * 100));

              return (
                <div
                  key={ach.id}
                  className="flex items-start gap-3 p-3.5 rounded-xl border transition-colors"
                  style={{
                    backgroundColor: isUnlocked ? meta.bg : '#1b120d',
                    borderColor: isUnlocked
                      ? meta.border
                      : isHiddenLocked
                      ? '#6e4530'
                      : '#3f2b1e',
                  }}
                >
                  <div className="w-13 h-13 rounded-lg bg-[#140d09] border border-[#4a3323] flex items-center justify-center shrink-0">
                    <TrophySvg
                      tier={ach.tier}
                      unlocked={isUnlocked}
                      className="w-11 h-11"
                    />
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex items-baseline justify-between gap-2">
                      <span
                        className={`text-sm font-black truncate ${
                          isUnlocked ? 'text-[#fff2d4]' : 'text-[#b59c80]'
                        }`}
                      >
                        {isHiddenLocked ? '？？？' : ach.title}
                      </span>
                      <span
                        className="text-[11px] font-bold shrink-0"
                        style={{
                          color: isUnlocked
                            ? meta.accent
                            : isHiddenLocked
                            ? '#e08b5c'
                            : '#7a624c',
                        }}
                      >
                        {isUnlocked
                          ? '已解锁'
                          : isHiddenLocked
                          ? '隐藏奖杯'
                          : meta.label}
                      </span>
                    </div>

                    <p className="mt-0.5 text-xs text-[#bfa586] leading-relaxed">
                      {isHiddenLocked
                        ? ach.hiddenHint ?? '隐藏成就 · 完成特殊挑战后揭晓'
                        : ach.description}
                    </p>

                    {/* Progress bar */}
                    <div className="mt-2 flex items-center gap-2">
                      <div className="flex-1 h-1.5 bg-[#120b08] rounded-xs overflow-hidden border border-[#3d291c]">
                        <div
                          className="h-full transition-[width] duration-200"
                          style={{
                            width: `${pct}%`,
                            backgroundColor: isUnlocked ? meta.accent : '#9e743c',
                          }}
                        />
                      </div>
                      <span className="font-mono-num text-[11px] text-[#cbb291] shrink-0">
                        {progress}/{ach.target}
                      </span>
                    </div>

                    {/* Reward line */}
                    <div className="mt-1.5 text-[11px] font-mono-num font-bold text-[#ffd94a]/90">
                      奖励：{isHiddenLocked ? '？？？' : ach.reward.label}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
