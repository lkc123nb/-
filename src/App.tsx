import React, { useEffect, useRef, useState } from 'react';
import { ArenaOverlays, GameSideRail, GameTopBar } from './components/GameHud';
import { GameModals } from './components/GameModals';
import { PowerUpSvg } from './components/Icons';
import { TitleScreen } from './components/TitleScreen';
import { TouchControls } from './components/TouchControls';
import {
  loadHighScoreData,
  POWERUP_LABELS,
  PrairieKingEngine,
} from './game/engine';
import { HudSnapshot } from './game/types';

const INITIAL_SAVE = loadHighScoreData();

const INITIAL_HUD: HudSnapshot = {
  phase: 'TITLE_MENU',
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
};

export default function App() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const engineRef = useRef<PrairieKingEngine | null>(null);

  const [hud, setHud] = useState<HudSnapshot>(INITIAL_HUD);
  const [muted, setMuted] = useState(INITIAL_SAVE.muted);
  const [bgmEnabled, setBgmEnabled] = useState(INITIAL_SAVE.bgmEnabled);
  const [isTouchDevice, setIsTouchDevice] = useState(false);

  // Detect coarse pointer for optional mobile touch controls
  useEffect(() => {
    const mq = window.matchMedia('(pointer: coarse)');
    setIsTouchDevice(mq.matches);
    const listener = (e: MediaQueryListEvent) => setIsTouchDevice(e.matches);
    mq.addEventListener('change', listener);
    return () => mq.removeEventListener('change', listener);
  }, []);

  // Mount isolated 60fps Canvas Game Engine once
  useEffect(() => {
    if (!canvasRef.current) return;
    const engine = new PrairieKingEngine(canvasRef.current, (snapshot) => {
      setHud(snapshot);
    });
    engineRef.current = engine;
    const prefs = engine.getAudioPrefs();
    setMuted(prefs.muted);
    setBgmEnabled(prefs.bgmEnabled);

    return () => {
      engine.destroy();
      engineRef.current = null;
    };
  }, []);

  // Enter/Space shortcut on Title Screen & End Screens
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (
        hud.phase === 'TITLE_MENU' &&
        (e.code === 'Enter' || e.code === 'Space')
      ) {
        e.preventDefault();
        engineRef.current?.startNewGame();
      } else if (hud.phase === 'GAME_OVER' && e.code === 'Enter') {
        e.preventDefault();
        engineRef.current?.startNewGame();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [hud.phase]);

  const handleStart = () => engineRef.current?.startNewGame();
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

  const isTitle = hud.phase === 'TITLE_MENU';

  return (
    <main className="relative w-screen h-screen overflow-hidden bg-[#18110d] text-[#f5ead6] flex flex-col">
      {/* Full-Viewport Title Screen Overlay */}
      {isTitle && (
        <div className="absolute inset-0 z-30">
          <TitleScreen
            highScore={hud.highScore}
            bestStageCode={hud.bestStageCode}
            muted={muted}
            onStart={handleStart}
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
            onPause={handlePause}
            onToggleMute={handleToggleMute}
            onToggleBgm={handleToggleBgm}
          />
        </div>

        {/* Center Playfield + Side Info Rail */}
        <div className="flex-1 w-full max-w-[920px] mx-auto px-3 sm:px-5 py-2 sm:py-3 flex items-center justify-center gap-5 min-h-0">
          <GameSideRail hud={hud} onUseHeldItem={handleUseHeldItem} />

          {/* Aspect-locked Crisp 1:1 Pixel Arena Container */}
          <div className="relative h-full max-h-[min(calc(100vh-116px),720px)] aspect-square max-w-full flex items-center justify-center rounded-lg border-4 border-[#523724] bg-[#291b12] shadow-[0_14px_40px_rgba(0,0,0,0.65)] overflow-hidden">
            <canvas
              ref={canvasRef}
              className="pixel-canvas w-full h-full block cursor-crosshair"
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
        onReturnTitle={handleReturnTitle}
      />
    </main>
  );
}
