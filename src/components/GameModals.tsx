import React, { useEffect, useState } from 'react';
import { CAMPAIGN_STAGES } from '../game/stages';
import { HudSnapshot } from '../game/types';

interface GameModalsProps {
  hud: HudSnapshot;
  onResume: () => void;
  onRestartAtStage: (stageIndex: number) => void;
  onContinueEndless: () => void;
  onOpenGuide: () => void;
  onOpenTrophies: () => void;
  onOpenOutfitter: () => void;
  onReturnTitle: () => void;
}

export function GameModals({
  hud,
  onResume,
  onRestartAtStage,
  onContinueEndless,
  onOpenGuide,
  onOpenTrophies,
  onOpenOutfitter,
  onReturnTitle,
}: GameModalsProps) {
  const defaultRetryStage = Math.min(
    hud.maxUnlockedStageIndex,
    Math.min(CAMPAIGN_STAGES.length - 1, hud.stageIndex)
  );
  const [retryStage, setRetryStage] = useState(defaultRetryStage);

  useEffect(() => {
    if (hud.phase === 'GAME_OVER') {
      setRetryStage(
        Math.min(
          hud.maxUnlockedStageIndex,
          Math.min(CAMPAIGN_STAGES.length - 1, hud.stageIndex)
        )
      );
    }
  }, [hud.phase, hud.stageIndex, hud.maxUnlockedStageIndex]);

  if (
    hud.phase !== 'PAUSED' &&
    hud.phase !== 'GAME_OVER' &&
    hud.phase !== 'VICTORY'
  ) {
    return null;
  }

  const unlockedStages = CAMPAIGN_STAGES.filter(
    (s) => s.index <= hud.maxUnlockedStageIndex
  );
  const chosenRetry = CAMPAIGN_STAGES[retryStage] ?? CAMPAIGN_STAGES[0];

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-[#120b08]/80 px-4">
      <div className="w-full max-w-md rounded-xl bg-[#241811] border-2 border-[#b58441] p-6 shadow-2xl">
        {hud.phase === 'PAUSED' && (
          <>
            <h2 className="text-2xl font-black text-[#ffebb8] tracking-wide">
              游戏暂停
            </h2>
            <p className="mt-1.5 text-sm text-[#c9b08e]">
              当前关卡 {hud.stageCode} · {hud.stageName}
              {hud.startedFromStageOne && (
                <span className="ml-2 text-xs text-[#ffd94a]">· 全程挑战中</span>
              )}
            </p>

            <div className="mt-5 grid grid-cols-2 gap-3 text-sm border-y border-[#4a3222] py-4">
              <div>
                <div className="text-xs text-[#a88d6d]">当前得分</div>
                <div className="font-mono-num text-lg font-bold text-[#f7e8ca]">
                  {hud.score.toLocaleString()}
                </div>
              </div>
              <div>
                <div className="text-xs text-[#a88d6d]">击败怪物</div>
                <div className="font-mono-num text-lg font-bold text-[#f7e8ca]">
                  {hud.kills}
                </div>
              </div>
            </div>

            <div className="mt-5 text-xs text-[#b89d7c] leading-relaxed">
              WASD 移动 · 方向键或鼠标左键射击 · Space 冲刺闪避 · E 或右键使用储备道具
            </div>

            <div className="mt-6 flex flex-wrap gap-2.5">
              <button
                type="button"
                onClick={onResume}
                className="flex-1 h-11 px-4 rounded-lg bg-[#d98c2b] hover:bg-[#eb9d38] text-[#1a0f08] font-bold text-sm cursor-pointer whitespace-nowrap"
              >
                继续战斗
              </button>
              <button
                type="button"
                onClick={onOpenOutfitter}
                className="h-11 px-4 rounded-lg bg-[#382519] hover:bg-[#4a3222] border border-[#b88642] text-[#ffebb8] font-semibold text-sm cursor-pointer whitespace-nowrap"
              >
                角色装扮
              </button>
              <button
                type="button"
                onClick={onOpenTrophies}
                className="h-11 px-4 rounded-lg bg-[#382519] hover:bg-[#4a3222] border border-[#b88642] text-[#ffd94a] font-semibold text-sm cursor-pointer whitespace-nowrap"
              >
                奖杯 ({hud.unlockedAchievementsCount}/{hud.totalAchievements})
              </button>
              <button
                type="button"
                onClick={onOpenGuide}
                className="h-11 px-4 rounded-lg bg-[#382519] hover:bg-[#4a3222] border border-[#755135] text-[#ffebb8] font-semibold text-sm cursor-pointer whitespace-nowrap"
              >
                查看图鉴
              </button>
              <button
                type="button"
                onClick={() => onRestartAtStage(0)}
                className="h-11 px-4 rounded-lg bg-[#382519] hover:bg-[#4a3222] border border-[#755135] text-[#f5e5c7] font-semibold text-sm cursor-pointer whitespace-nowrap"
              >
                重开 1-1
              </button>
              <button
                type="button"
                onClick={onReturnTitle}
                className="h-11 px-4 rounded-lg bg-transparent hover:bg-[#301f15] border border-[#543927] text-[#cfb693] font-medium text-sm cursor-pointer whitespace-nowrap"
              >
                返回标题
              </button>
            </div>
          </>
        )}

        {hud.phase === 'GAME_OVER' && (
          <>
            <div className="flex items-baseline justify-between gap-2">
              <h2 className="text-2xl font-black text-[#ff7369] tracking-wide">
                冒险终止
              </h2>
              {hud.isNewHighScore && (
                <span className="text-xs font-bold text-[#ffd94a]">新纪录</span>
              )}
            </div>
            <p className="mt-1 text-sm text-[#c9b08e]">
              倒在了 {hud.stageCode} {hud.stageName}
            </p>

            <div className="mt-4 grid grid-cols-3 gap-3 border-y border-[#4a3222] py-3.5">
              <div>
                <div className="text-xs text-[#a88d6d]">最终得分</div>
                <div className="font-mono-num text-xl font-bold text-[#ffd94a]">
                  {hud.score.toLocaleString()}
                </div>
              </div>
              <div>
                <div className="text-xs text-[#a88d6d]">击败怪物</div>
                <div className="font-mono-num text-xl font-bold text-[#f7e8ca]">
                  {hud.kills}
                </div>
              </div>
              <div>
                <div className="text-xs text-[#a88d6d]">历史最高</div>
                <div className="font-mono-num text-xl font-bold text-[#e6cfab]">
                  {hud.highScore.toLocaleString()}
                </div>
              </div>
            </div>

            {/* Unlocked Stage Checkpoint Picker */}
            {unlockedStages.length > 1 && (
              <div className="mt-4">
                <div className="flex items-center justify-between text-xs mb-2">
                  <span className="font-bold text-[#e6cfa8]">选择重新出发的关卡</span>
                  <span className="text-[#bfa586]">
                    {retryStage === 0
                      ? '可解锁全程隐藏成就'
                      : '自动配备对应关卡补给'}
                  </span>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {unlockedStages.map((st) => {
                    const active = retryStage === st.index;
                    return (
                      <button
                        key={st.code}
                        type="button"
                        onClick={() => setRetryStage(st.index)}
                        className={`h-8 px-2.5 rounded-md border text-xs font-bold transition-colors cursor-pointer whitespace-nowrap font-mono-num ${
                          active
                            ? 'bg-[#e3a33a] border-[#ffe294] text-[#1a0f08]'
                            : 'bg-[#1c120c] hover:bg-[#2d1e15] border-[#523724] text-[#e3cda9]'
                        }`}
                        title={`${st.code} ${st.name}`}
                      >
                        {st.code} {st.name}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            <div className="mt-5 flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={() => onRestartAtStage(retryStage)}
                className="flex-1 h-11 px-5 rounded-lg bg-[#d98c2b] hover:bg-[#eb9d38] text-[#1a0f08] font-black text-sm tracking-wide cursor-pointer whitespace-nowrap"
              >
                {retryStage > 0
                  ? `从 ${chosenRetry.code} 重新开始`
                  : '再来一局'}
              </button>
              <button
                type="button"
                onClick={onOpenTrophies}
                className="h-11 px-4 rounded-lg bg-[#382519] hover:bg-[#4a3222] border border-[#b88642] text-[#ffd94a] font-semibold text-sm cursor-pointer whitespace-nowrap"
              >
                荣誉奖杯
              </button>
              <button
                type="button"
                onClick={onReturnTitle}
                className="h-11 px-4 rounded-lg bg-[#332218] hover:bg-[#422c1f] border border-[#6e4b31] text-[#f0dec0] font-semibold text-sm cursor-pointer whitespace-nowrap"
              >
                返回标题
              </button>
            </div>
          </>
        )}

        {hud.phase === 'VICTORY' && (
          <>
            <div className="flex items-baseline justify-between gap-2">
              <h2 className="text-2xl font-black text-[#ffd94a] tracking-wide">
                草原之王诞生!
              </h2>
              {hud.isNewHighScore && (
                <span className="text-xs font-bold text-[#95e88b]">历史新高</span>
              )}
            </div>
            <p className="mt-1.5 text-sm text-[#e0caa6]">
              你击败了荒野大盗首领「黑帽杰克」，守护了整片西部草原！
            </p>
            <p className="mt-1 text-xs font-medium text-[#ffd94a]">
              {hud.startedFromStageOne
                ? '已达成从 1-1 一气呵成全程通关，解锁隐藏传奇奖杯「完整征途 · 不屈传奇」！'
                : '提示：从第一关 1-1 出发不跳关通关，还可解锁专属隐藏传奇奖杯！'}
            </p>

            <div className="mt-4 grid grid-cols-3 gap-3 border-y border-[#4a3222] py-4">
              <div>
                <div className="text-xs text-[#a88d6d]">总得分</div>
                <div className="font-mono-num text-xl font-bold text-[#ffd94a]">
                  {hud.score.toLocaleString()}
                </div>
              </div>
              <div>
                <div className="text-xs text-[#a88d6d]">击败怪物</div>
                <div className="font-mono-num text-xl font-bold text-[#f7e8ca]">
                  {hud.kills}
                </div>
              </div>
              <div>
                <div className="text-xs text-[#a88d6d]">剩余生命</div>
                <div className="font-mono-num text-xl font-bold text-[#ff7b89]">
                  {hud.lives}
                </div>
              </div>
            </div>

            <div className="mt-6 flex flex-wrap gap-2.5">
              <button
                type="button"
                onClick={onContinueEndless}
                className="flex-1 h-11 px-4 rounded-lg bg-[#d98c2b] hover:bg-[#eb9d38] text-[#1a0f08] font-black text-sm tracking-wide cursor-pointer whitespace-nowrap"
              >
                挑战无尽模式
              </button>
              <button
                type="button"
                onClick={onOpenTrophies}
                className="h-11 px-4 rounded-lg bg-[#382519] hover:bg-[#4a3222] border border-[#b88642] text-[#ffd94a] font-semibold text-sm cursor-pointer whitespace-nowrap"
              >
                荣誉奖杯
              </button>
              <button
                type="button"
                onClick={() => onRestartAtStage(0)}
                className="h-11 px-4 rounded-lg bg-[#382519] hover:bg-[#4a3222] border border-[#755135] text-[#f5e5c7] font-semibold text-sm cursor-pointer whitespace-nowrap"
              >
                从 1-1 重开
              </button>
              <button
                type="button"
                onClick={onReturnTitle}
                className="h-11 px-4 rounded-lg bg-transparent hover:bg-[#301f15] border border-[#543927] text-[#cfb693] font-medium text-sm cursor-pointer whitespace-nowrap"
              >
                返回标题
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
