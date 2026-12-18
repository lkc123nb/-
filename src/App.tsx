import React, { useEffect, useRef, useState } from 'react';
import { AchievementsModal } from './components/AchievementsModal';
import { AchievementToast } from './components/AchievementToast';
import { FieldGuideModal } from './components/FieldGuideModal';
import { ArenaOverlays, GameSideRail, GameTopBar } from './components/GameHud';
import { GameModals } from './components/GameModals';
import { PowerUpSvg } from './components/Icons';
import { TitleScreen } from './components/TitleScreen';
import { TouchControls } from './components/TouchControls';
import {
  ACHIEVEMENTS,
  AchievementSaveState,
  AchievementToastItem,
  loadAchievementSave,
} from './game/achievements';
import {
  loadHighScoreData,
  POWERUP_LABELS,
  PrairieKingEngine,
} from './game/engine';
import { DifficultyId, HudSnapshot } from './game/types';

const INITIAL_SAVE = loadHighScoreData();
const INITIAL_ACHIEVEMENTS = loadAchievementSave();

const INITIAL_HUD: HudSnapshot = {
  phase: 'TITLE_MENU',
  difficulty: 'normal',
  score: 0,
  highScore: INITIAL_SAVE.highScore,
  bestStageCode: INITIAL_SAVE.bestStageCode,
  coins: 0,
  lives: 3,
  maxLives: 5,
  kills: 0,
  combo: 0,
  stageIndex: 0,
  stageCode: '1-1',
  stageName: '烈日草原',
  biome: 'prairie',
  stageProgress: 0,
  stageBannerText: null,
  heldItem: null,
  activeBuffs: [],
  dashReadyRatio: 1,
  upgrades: { boots: 0, gun: 0, ammo: 0 },
  merchantOffers: [],
  bossActive: false,
  bossName: '黑帽杰克 · 荒野大盗首领',
  bossHp: 125,
  bossMaxHp: 125,
  isNewHighScore: false,
  isEndless: false,
  unlockedAchievementsCount: Object.keys(INITIAL_ACHIEVEMENTS.unlocked).length,
  totalAchievements: ACHIEVEMENTS.length,
};

export default function App() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const engineRef = useRef<PrairieKingEngine | null>(null);

  const [hud, setHud] = useState<HudSnapshot>(INITIAL_HUD);
  const [difficulty, setDifficulty] = useState<DifficultyId>('normal');
  const [guideOpen, setGuideOpen] = useState(false);
  const [trophyOpen, setTrophyOpen] = useState(false);
  const [achievementSave, setAchievementSave] =
    useState<AchievementSaveState>(INITIAL_ACHIEVEMENTS);
  const [toastQueue, setToastQueue] = useState<AchievementToastItem[]>([]);
  const [muted, setMuted] = useState(INITIAL_SAVE.muted);
  const [bgmEnabled, setBgmEnabled] = useState(INITIAL_SAVE.bgmEnabled);
  const [isTouchDevice, setIsTouchDevice] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);

  // Detect coarse pointer for optional mobile touch controls
  useEffect(() => {
    const mq = window.matchMedia('(pointer: coarse)');
    setIsTouchDevice(mq.matches);
    const listener = (e: MediaQueryListEvent) => setIsTouchDevice(e.matches);
    mq.addEventListener('change', listener);
    return () => mq.removeEventListener('change', listener);
  }, []);

  // Track Fullscreen API state cleanly
  useEffect(() => {
    const onFsChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, []);

  // Auto-advance achievement toast queue (3.6s per trophy toast)
  useEffect(() => {
    if (toastQueue.length === 0) return;
    const timer = window.setTimeout(() => {
      setToastQueue((prev) => prev.slice(1));
    }, 3600);
    return () => window.clearTimeout(timer);
  }, [toastQueue]);

  // Mount isolated 60fps Canvas Game Engine once
  useEffect(() => {
    if (!canvasRef.current) return;
    const engine = new PrairieKingEngine(
      canvasRef.current,
      (snapshot) => {
        setHud(snapshot);
      },
      (achievement, updatedSave) => {
        setAchievementSave(updatedSave);
        setToastQueue((prev) => [
          ...prev,
          { key: `${achievement.id}-${Date.now()}`, achievement },
        ]);
      }
    );
    engineRef.current = engine;
    setAchievementSave(engine.getAchievementState());
    const prefs = engine.getAudioPrefs();
    setMuted(prefs.muted);
    setBgmEnabled(prefs.bgmEnabled);

    return () => {
      engine.destroy();
      engineRef.current = null;
    };
  }, []);

  // Enter/Space shortcut on Title Screen & End Screens (disabled while overlays are open)
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (guideOpen || trophyOpen) {
        if (e.code === 'Escape') {
          e.preventDefault();
          setGuideOpen(false);
          setTrophyOpen(false);
        }
        return;
      }
      if (
        hud.phase === 'TITLE_MENU' &&
        (e.code === 'Enter' || e.code === 'Space')
      ) {
        e.preventDefault();
        engineRef.current?.startNewGame(difficulty);
      } else if (hud.phase === 'GAME_OVER' && e.code === 'Enter') {
        e.preventDefault();
        engineRef.current?.startNewGame(difficulty);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [hud.phase, difficulty, guideOpen, trophyOpen]);

  const handleOpenTrophies = () => {
    if (engineRef.current) {
      setAchievementSave(engineRef.current.getAchievementState());
    }
    setGuideOpen(false);
    setTrophyOpen(true);
  };

  const handleStart = () => {
    setGuideOpen(false);
    setTrophyOpen(false);
    engineRef.current?.startNewGame(difficulty);
  };
  const handleContinueEndless = () => engineRef.current?.continueEndless();
  const handleReturnTitle = () => engineRef.current?.returnToTitle();
  const handlePause = () => engineRef.current?.setPaused(true);
  const handleResume = () => engineRef.current?.setPaused(false);
  const handleUseHeldItem = () => engineRef.current?.useHeldItem();
  const handleBuyOffer = (id: string) => engineRef.current?.buyMerchantOffer(id);
  const handleProceedNextStage = () => engineRef.current?.proceedNextStage();

  const handleToggleMute = () => {
    if (!engineRef.current) return;
    const next = engineRef.current.toggleMute();
    setMuted(next);
  };

  const handleToggleBgm = () => {
    if (!engineRef.current) return;
    const next = engineRef.current.toggleBgm();
    setBgmEnabled(next);
  };

  const handleToggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen?.().catch(() => {});
    } else {
      document.exitFullscreen?.().catch(() => {});
    }
  };

  const isTitle = hud.phase === 'TITLE_MENU';

  return (
    <main className="relative w-screen h-dvh overflow-hidden overscroll-none bg-[#18110d] text-[#f5ead6] flex flex-col">
      {/* Full-Viewport Title Screen Overlay */}
      {isTitle && (
        <div className="absolute inset-0 z-30">
          <TitleScreen
            highScore={hud.highScore}
            bestStageCode={hud.bestStageCode}
            difficulty={difficulty}
            unlockedAchievements={hud.unlockedAchievementsCount}
            totalAchievements={hud.totalAchievements}
            muted={muted}
            onSelectDifficulty={setDifficulty}
            onStart={handleStart}
            onOpenGuide={() => setGuideOpen(true)}
            onOpenTrophies={handleOpenTrophies}
            onToggleMute={handleToggleMute}
          />
        </div>
      )}

      {/* Active Game Shell: Top HUD + Centered Pixel Arena + Desktop Side Rail */}
      <div
        className={`w-full h-full flex flex-col items-center justify-between ${
          isTitle ? 'invisible pointer-events-none' : 'visible'
        }`}
      >
        <div className="w-full bg-[#21150f] border-b border-[#4a3221] shrink-0">
          <GameTopBar
            hud={hud}
            muted={muted}
            bgmEnabled={bgmEnabled}
            isFullscreen={isFullscreen}
            onPause={handlePause}
            onToggleMute={handleToggleMute}
            onToggleBgm={handleToggleBgm}
            onToggleFullscreen={handleToggleFullscreen}
          />
        </div>

        {/* Center Playfield + Side Info Rail */}
        <div className="flex-1 w-full max-w-[920px] mx-auto px-2.5 sm:px-5 py-1.5 sm:py-3 flex items-center justify-center gap-5 min-h-0">
          <GameSideRail hud={hud} onUseHeldItem={handleUseHeldItem} />

          {/* Aspect-locked Crisp 1:1 Pixel Arena Container (safe on both portrait phones & landscape desktop) */}
          <div
            className={`relative aspect-square flex items-center justify-center rounded-lg border-4 border-[#523724] bg-[#291b12] shadow-[0_14px_40px_rgba(0,0,0,0.65)] overflow-hidden ${
              isTouchDevice
                ? 'w-[min(calc(100vw-20px),calc(100dvh-215px),560px)]'
                : 'w-[min(calc(100vw-24px),calc(100dvh-116px),700px)]'
            }`}
          >
            <canvas
              ref={canvasRef}
              className="pixel-canvas w-full h-full block cursor-crosshair touch-none"
            />

            {/* Compact Held-Item button on smaller desktop/tablet screens (< lg) */}
            {!isTouchDevice && (
              <div className="lg:hidden pointer-events-none absolute top-2 left-2 z-20 flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleUseHeldItem}
                  disabled={!hud.heldItem}
                  className="pointer-events-auto h-10 px-2.5 rounded bg-[#1d120c]/90 border border-[#b58747] flex items-center gap-1.5 text-xs text-[#ffe8b3] cursor-pointer"
                >
                  {hud.heldItem ? (
                    <>
                      <PowerUpSvg type={hud.heldItem} className="w-5 h-5" />
                      <span>{POWERUP_LABELS[hud.heldItem]} [E]</span>
                    </>
                  ) : (
                    <span className="text-[#997e62]">道具 [E]</span>
                  )}
                </button>
              </div>
            )}

            <ArenaOverlays
              hud={hud}
              onBuyOffer={handleBuyOffer}
              onProceedNextStage={handleProceedNextStage}
            />
          </div>
        </div>

        {/* Bottom Quiet Control Hint Bar (Desktop) or Touch Controls (Mobile) */}
        {isTouchDevice ? (
          <TouchControls
            heldItem={hud.heldItem}
            dashReady={hud.dashReadyRatio >= 0.99}
            onMove={(x, y) => engineRef.current?.setTouchMove(x, y)}
            onAim={(x, y, active) => engineRef.current?.setTouchAim(x, y, active)}
            onDash={() => engineRef.current?.triggerDash()}
            onUseItem={handleUseHeldItem}
          />
        ) : (
          <footer className="w-full py-1.5 px-4 text-center text-xs text-[#a68c6e] shrink-0">
            WASD 移动 · 方向键八方射击 / 鼠标瞄准射击 · Space 冲刺闪避 · E 或右键 使用道具 · Esc 暂停
          </footer>
        )}
      </div>

      {/* Pause / Game Over / Victory Modals */}
      <GameModals
        hud={hud}
        onResume={handleResume}
        onRestart={handleStart}
        onContinueEndless={handleContinueEndless}
        onOpenGuide={() => setGuideOpen(true)}
        onOpenTrophies={handleOpenTrophies}
        onReturnTitle={handleReturnTitle}
      />

      {/* Bestiary & Items Field Guide Modal */}
      <FieldGuideModal open={guideOpen} onClose={() => setGuideOpen(false)} />

      {/* Achievements & Trophy Room Modal */}
      <AchievementsModal
        open={trophyOpen}
        save={achievementSave}
        onClose={() => setTrophyOpen(false)}
      />

      {/* Live Non-Blocking Trophy Unlock Toast */}
      <AchievementToast item={toastQueue[0] ?? null} />
    </main>
  );
}
