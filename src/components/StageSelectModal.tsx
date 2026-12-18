import React from 'react';
import { Lock, MapPin, Sparkles, X } from 'lucide-react';
import { CAMPAIGN_STAGES } from '../game/stages';

interface StageSelectModalProps {
  open: boolean;
  selectedStageIndex: number;
  maxUnlockedStageIndex: number;
  actionLabel?: string;
  onSelectStage: (index: number) => void;
  onClose: () => void;
}

const STAGE_LOADOUT_HINTS: Record<number, string> = {
  0: '标准起点 · 一气呵成通关可解锁隐藏传奇成就',
  1: '关卡补给：+5 金币',
  2: '关卡补给：马靴 Lv.1 · 左轮 Lv.1 · +6 金币',
  3: '关卡补给：马靴 Lv.1 · 左轮 Lv.1 · 弹药 Lv.1 · +8 金币',
  4: '关卡补给：马靴 Lv.2 · 左轮 Lv.2 · 弹药 Lv.1 · +10 金币',
  5: '关卡补给：马靴 Lv.2 · 左轮 Lv.2 · 弹药 Lv.2 · +12 金币',
  6: '首领决战补给：三项装备 Lv.2 · +15 金币 · 警长徽章',
};

const BIOME_LABELS: Record<string, string> = {
  prairie: '第一幕 · 烈日草原',
  badlands: '第二幕 · 暮色荒原',
  graveyard: '第三幕 · 幽影墓地',
  boss: '终幕 · 首领决战',
};

export function StageSelectModal({
  open,
  selectedStageIndex,
  maxUnlockedStageIndex,
  actionLabel = '选定出发关卡',
  onSelectStage,
  onClose,
}: StageSelectModalProps) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#120b08]/84 px-4 py-6"
      role="dialog"
      aria-modal="true"
      aria-label="选择出发关卡"
    >
      <div className="w-full max-w-xl max-h-[86vh] flex flex-col rounded-xl bg-[#241811] border-2 border-[#b58441] shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="flex items-start justify-between gap-3 px-5 py-4 border-b border-[#4a3222] shrink-0">
          <div>
            <h2 className="text-lg font-black text-[#ffebb8] tracking-wide">
              选择出发关卡
            </h2>
            <p className="mt-0.5 text-xs text-[#cbb291]">
              已解锁 {maxUnlockedStageIndex + 1} / {CAMPAIGN_STAGES.length} 关 · 通过关卡后将永久解锁对应起点并自动配备补给
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="关闭关卡选择"
            className="w-9 h-9 inline-flex items-center justify-center rounded-md bg-[#332217] hover:bg-[#452e20] text-[#f2dfc0] cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Stage List */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-2.5">
          {CAMPAIGN_STAGES.map((stage) => {
            const unlocked = stage.index <= maxUnlockedStageIndex;
            const selected = stage.index === selectedStageIndex;

            return (
              <button
                key={stage.code}
                type="button"
                disabled={!unlocked}
                onClick={() => onSelectStage(stage.index)}
                className={`w-full p-3.5 rounded-xl border text-left transition-colors flex items-center justify-between gap-3 ${
                  !unlocked
                    ? 'bg-[#19110c] border-[#382519] opacity-55 cursor-not-allowed'
                    : selected
                    ? 'bg-[#3b2617] border-[#ffd94a] cursor-pointer'
                    : 'bg-[#1e140e] hover:bg-[#2d1e15] border-[#523826] cursor-pointer'
                }`}
              >
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2 text-sm font-black">
                    <span
                      className={`font-mono-num ${
                        unlocked ? 'text-[#ffd94a]' : 'text-[#876e57]'
                      }`}
                    >
                      {stage.code}
                    </span>
                    <span className={unlocked ? 'text-[#fff1d4]' : 'text-[#9e856c]'}>
                      {stage.name}
                    </span>
                    <span aria-hidden="true" className="text-[#785a3e]">·</span>
                    <span className="text-xs font-medium text-[#bfa586] truncate">
                      {BIOME_LABELS[stage.biome]}
                    </span>
                  </div>

                  <p className="mt-1 text-xs text-[#cbb291] flex items-center gap-1.5">
                    {stage.index === 0 ? (
                      <Sparkles className="w-3.5 h-3.5 text-[#ffd94a] shrink-0" />
                    ) : null}
                    <span>
                      {unlocked
                        ? STAGE_LOADOUT_HINTS[stage.index]
                        : '通过上一关后自动解锁'}
                    </span>
                  </p>
                </div>

                <div className="shrink-0 flex items-center gap-1.5 text-xs font-bold">
                  {!unlocked ? (
                    <span className="inline-flex items-center gap-1 text-[#8c7158]">
                      <Lock className="w-3.5 h-3.5" />
                      <span>未解锁</span>
                    </span>
                  ) : selected ? (
                    <span className="inline-flex items-center gap-1 text-[#ffd94a]">
                      <MapPin className="w-3.5 h-3.5" />
                      <span>已选定</span>
                    </span>
                  ) : (
                    <span className="text-[#d9b88c]">{actionLabel}</span>
                  )}
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
