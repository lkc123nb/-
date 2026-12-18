import React from 'react';
import { HudSnapshot } from '../game/types';

interface GameModalsProps {
  hud: HudSnapshot;
  onResume: () => void;
  onRestart: () => void;
  onContinueEndless: () => void;
  onOpenGuide: () => void;
  onOpenTrophies: () => void;
  onReturnTitle: () => void;
}

export function GameModals({
  hud,
  onResume,
  onRestart,
  onContinueEndless,
  onOpenGuide,
  onOpenTrophies,
  onReturnTitle,
}: GameModalsProps) {
  if (
    hud.phase !== 'PAUSED' &&
    hud.phase !== 'GAME_OVER' &&
    hud.phase !== 'VICTORY'
  ) {
    return null;
  }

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
                onClick={onRestart}
                className="h-11 px-4 rounded-lg bg-[#382519] hover:bg-[#4a3222] border border-[#755135] text-[#f5e5c7] font-semibold text-sm cursor-pointer whitespace-nowrap"
              >
                重新开始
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

            <div className="mt-5 grid grid-cols-3 gap-3 border-y border-[#4a3222] py-4">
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

            <div className="mt-6 flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={onRestart}
                className="flex-1 h-11 px-5 rounded-lg bg-[#d98c2b] hover:bg-[#eb9d38] text-[#1a0f08] font-black text-sm tracking-wide cursor-pointer whitespace-nowrap"
              >
                再来一局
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

            <div className="mt-5 grid grid-cols-3 gap-3 border-y border-[#4a3222] py-4">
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
                onClick={onRestart}
                className="h-11 px-4 rounded-lg bg-[#382519] hover:bg-[#4a3222] border border-[#755135] text-[#f5e5c7] font-semibold text-sm cursor-pointer whitespace-nowrap"
              >
                重新通关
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
