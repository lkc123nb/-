import React from 'react';
import { Maximize2, Minimize2, Music, Pause, Volume2, VolumeX } from 'lucide-react';
import { POWERUP_LABELS } from '../game/engine';
import { HudSnapshot } from '../game/types';
import { CoinIcon, HeartIcon, PowerUpSvg, UpgradeSvg } from './Icons';

export function GameTopBar({
  hud,
  muted,
  bgmEnabled,
  isFullscreen,
  onPause,
  onToggleMute,
  onToggleBgm,
  onToggleFullscreen,
}: {
  hud: HudSnapshot;
  muted: boolean;
  bgmEnabled: boolean;
  isFullscreen: boolean;
  onPause: () => void;
  onToggleMute: () => void;
  onToggleBgm: () => void;
  onToggleFullscreen: () => void;
}) {
  return (
    <header className="w-full max-w-[920px] mx-auto px-2.5 sm:px-5 py-1.5 sm:py-2 flex items-center justify-between gap-2 sm:gap-3">
      {/* Left Cluster: Stage & Lives */}
      <div className="flex items-center gap-2.5 sm:gap-4 min-w-0">
        <div className="flex flex-col min-w-0">
          <div className="flex items-center gap-1.5 sm:gap-2 text-xs sm:text-base font-bold text-[#f7e7c6] whitespace-nowrap">
            <span className="font-mono-num text-[#f5c542]">{hud.stageCode}</span>
            <span className="truncate max-w-[78px] sm:max-w-none">{hud.stageName}</span>
          </div>
          <div className="mt-1 w-20 sm:w-36 h-1.5 bg-[#362419] rounded-xs overflow-hidden border border-[#5c3e2a]">
            <div
              className="h-full bg-[#e6a639] transition-[width] duration-150"
              style={{ width: `${Math.round(hud.stageProgress * 100)}%` }}
            />
          </div>
        </div>

        <div
          className="flex items-center gap-0.5 sm:gap-1"
          aria-label={`生命值 ${hud.lives}/${hud.maxLives}`}
        >
          {Array.from({ length: Math.max(3, hud.lives) }).map((_, i) => (
            <HeartIcon key={i} filled={i < hud.lives} className="w-4 h-4 sm:w-5 sm:h-5 shrink-0" />
          ))}
        </div>
      </div>

      {/* Right Cluster: Coins, Score & Audio/Pause Controls */}
      <div className="flex items-center gap-2.5 sm:gap-5 shrink-0">
        <div className="flex items-center gap-1" aria-label={`金币 ${hud.coins}`}>
          <CoinIcon className="w-4 h-4 sm:w-5 sm:h-5 shrink-0" />
          <span className="font-mono-num text-sm sm:text-lg font-bold text-[#ffd94a]">
            {hud.coins}
          </span>
        </div>

        <div className="flex flex-col items-end leading-tight">
          <span className="font-mono-num text-sm sm:text-lg font-bold text-[#faf0dc]">
            {hud.score.toLocaleString()}
          </span>
          <span className="text-[10px] sm:text-[11px] text-[#c7a983] font-mono-num">
            {hud.combo >= 3
              ? `${hud.combo} 连击`
              : `最高 ${hud.highScore.toLocaleString()}`}
          </span>
        </div>

        <div className="flex items-center gap-1 sm:gap-1.5">
          <button
            type="button"
            onClick={onToggleBgm}
            title={bgmEnabled ? '关闭背景音乐' : '开启背景音乐'}
            aria-label={bgmEnabled ? '关闭背景音乐' : '开启背景音乐'}
            className={`hidden sm:inline-flex w-10 h-10 items-center justify-center rounded-md border transition-colors cursor-pointer ${
              bgmEnabled && !muted
                ? 'bg-[#2e1e15] border-[#785336] text-[#f5c542] hover:bg-[#3d281c]'
                : 'bg-[#1f150f] border-[#453022] text-[#8a7058] hover:text-[#d1b492]'
            }`}
          >
            <Music className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={onToggleMute}
            title={muted ? '开启声音' : '静音'}
            aria-label={muted ? '开启声音' : '静音'}
            className="w-9 h-9 sm:w-10 sm:h-10 inline-flex items-center justify-center rounded-md bg-[#2e1e15] hover:bg-[#3d281c] border border-[#785336] text-[#f5e6ca] transition-colors cursor-pointer"
          >
            {muted ? (
              <VolumeX className="w-4 h-4 text-[#b38b67]" />
            ) : (
              <Volume2 className="w-4 h-4 text-[#f5c542]" />
            )}
          </button>

          <button
            type="button"
            onClick={onToggleFullscreen}
            title={isFullscreen ? '退出全屏' : '全屏游玩'}
            aria-label={isFullscreen ? '退出全屏' : '全屏游玩'}
            className="hidden sm:inline-flex w-10 h-10 items-center justify-center rounded-md bg-[#2e1e15] hover:bg-[#3d281c] border border-[#785336] text-[#f5e6ca] transition-colors cursor-pointer"
          >
            {isFullscreen ? (
              <Minimize2 className="w-4 h-4 text-[#f5c542]" />
            ) : (
              <Maximize2 className="w-4 h-4 text-[#f5e6ca]" />
            )}
          </button>

          <button
            type="button"
            onClick={onPause}
            title="暂停 (Esc)"
            aria-label="暂停游戏"
            className="w-9 h-9 sm:w-10 sm:h-10 inline-flex items-center justify-center rounded-md bg-[#2e1e15] hover:bg-[#3d281c] border border-[#785336] text-[#f5e6ca] transition-colors cursor-pointer"
          >
            <Pause className="w-4 h-4" />
          </button>
        </div>
      </div>
    </header>
  );
}

export function GameSideRail({
  hud,
  onUseHeldItem,
}: {
  hud: HudSnapshot;
  onUseHeldItem: () => void;
}) {
  return (
    <aside className="hidden lg:flex flex-col gap-3 w-44 shrink-0 self-start pt-1">
      {/* Classic Held Power-Up Slot */}
      <button
        type="button"
        onClick={onUseHeldItem}
        disabled={!hud.heldItem}
        className={`w-full p-3 rounded-lg border text-left transition-colors ${
          hud.heldItem
            ? 'bg-[#2c1d14] hover:bg-[#3b271b] border-[#d9a648] cursor-pointer'
            : 'bg-[#211610] border-[#473122] cursor-default'
        }`}
      >
        <div className="flex items-center justify-between text-xs text-[#bfa584] mb-2">
          <span>储备道具</span>
          <span className="font-mono-num text-[#f5c542]">[E]</span>
        </div>
        <div className="h-12 rounded bg-[#160e0a] border border-[#523927] flex items-center justify-center gap-2 px-2">
          {hud.heldItem ? (
            <>
              <PowerUpSvg type={hud.heldItem} className="w-7 h-7 shrink-0" />
              <span className="text-xs font-bold text-[#ffebb8] truncate">
                {POWERUP_LABELS[hud.heldItem]}
              </span>
            </>
          ) : (
            <span className="text-xs text-[#6e5642]">空槽位</span>
          )}
        </div>
      </button>

      {/* Dash Charge */}
      <div className="w-full p-3 rounded-lg bg-[#211610] border border-[#473122]">
        <div className="flex items-center justify-between text-xs text-[#bfa584] mb-1.5">
          <span>闪避冲刺</span>
          <span className="font-mono-num text-[#e6cfab]">
            {hud.dashReadyRatio >= 0.99
              ? '就绪'
              : `${Math.round(hud.dashReadyRatio * 100)}%`}
          </span>
        </div>
        <div className="w-full h-2 bg-[#140d09] rounded-xs overflow-hidden border border-[#4f3726]">
          <div
            className={`h-full transition-[width] duration-75 ${
              hud.dashReadyRatio >= 0.99 ? 'bg-[#63c76a]' : 'bg-[#d99f38]'
            }`}
            style={{ width: `${Math.round(hud.dashReadyRatio * 100)}%` }}
          />
        </div>
        <p className="mt-1.5 text-[11px] text-[#9c8266]">Space / Shift 无敌位移</p>
      </div>

      {/* Permanent Upgrades */}
      <div className="w-full p-3 rounded-lg bg-[#211610] border border-[#473122] flex flex-col gap-2">
        <span className="text-xs text-[#bfa584]">装备等级</span>
        {(
          [
            { key: 'boots', label: '马靴', lv: hud.upgrades.boots },
            { key: 'gun', label: '左轮', lv: hud.upgrades.gun },
            { key: 'ammo', label: '弹药', lv: hud.upgrades.ammo },
          ] as const
        ).map((u) => (
          <div key={u.key} className="flex items-center justify-between text-xs">
            <div className="flex items-center gap-1.5 text-[#ebd8b7]">
              <UpgradeSvg type={u.key} className="w-4 h-4 shrink-0" />
              <span>{u.label}</span>
            </div>
            <span className="font-mono-num text-[#f5c542]">Lv.{u.lv}/3</span>
          </div>
        ))}
      </div>

      {/* Active Timed Buffs */}
      {hud.activeBuffs.length > 0 && (
        <div className="w-full p-3 rounded-lg bg-[#281b12] border border-[#a87b39] flex flex-col gap-2">
          <span className="text-xs text-[#ffe08a] font-bold">生效中增益</span>
          {hud.activeBuffs.map((b) => (
            <div key={b.type} className="flex flex-col gap-1">
              <div className="flex items-center justify-between text-xs">
                <span className="text-[#f7e7c8]">{b.label}</span>
                <span className="font-mono-num text-[#ffd94a]">
                  {b.remaining.toFixed(1)}s
                </span>
              </div>
              <div className="w-full h-1.5 bg-[#160e0a] rounded-xs overflow-hidden">
                <div
                  className="h-full bg-[#f5c542]"
                  style={{
                    width: `${Math.max(0, Math.min(100, (b.remaining / b.duration) * 100))}%`,
                  }}
                />
              </div>
            </div>
          ))}
        </div>
      )}
    </aside>
  );
}

export function ArenaOverlays({
  hud,
  onBuyOffer,
  onProceedNextStage,
}: {
  hud: HudSnapshot;
  onBuyOffer: (id: string) => void;
  onProceedNextStage: () => void;
}) {
  return (
    <>
      {/* Boss HP Bar */}
      {hud.bossActive && (
        <div className="pointer-events-none absolute top-2.5 left-1/2 -translate-x-1/2 z-20 w-[min(90%,380px)] px-3 py-2 rounded-md bg-[#1f120d]/92 border border-[#b54533]">
          <div className="flex items-center justify-between text-xs font-bold text-[#ffe2c2] mb-1">
            <span>{hud.bossName}</span>
            <span className="font-mono-num">
              {hud.bossHp}/{hud.bossMaxHp}
            </span>
          </div>
          <div className="w-full h-2.5 bg-[#3b1c17] rounded-xs overflow-hidden border border-[#78291e]">
            <div
              className="h-full bg-[#e03e36] transition-[width] duration-100"
              style={{
                width: `${Math.max(0, Math.round((hud.bossHp / Math.max(1, hud.bossMaxHp)) * 100))}%`,
              }}
            />
          </div>
        </div>
      )}

      {/* Compact Active Buff readout on mobile/tablet (< lg) */}
      {hud.activeBuffs.length > 0 && (
        <div className="lg:hidden pointer-events-none absolute top-2 right-2 z-20 flex flex-col items-end gap-1">
          {hud.activeBuffs.map((b) => (
            <div
              key={b.type}
              className="px-2 py-0.5 rounded bg-[#1d120c]/90 border border-[#b58747] text-[11px] font-bold text-[#ffe38a] font-mono-num whitespace-nowrap"
            >
              {b.label} {b.remaining.toFixed(1)}s
            </div>
          ))}
        </div>
      )}

      {/* Stage Banner */}
      {hud.stageBannerText && !hud.bossActive && (
        <div className="pointer-events-none absolute top-3.5 left-1/2 -translate-x-1/2 z-20 px-4 py-1.5 rounded bg-[#1d120c]/92 border border-[#c79546] text-xs sm:text-sm font-bold text-[#ffebb8] tracking-wide whitespace-nowrap">
          {hud.stageBannerText}
        </div>
      )}

      {/* Merchant Dock */}
      {hud.phase === 'MERCHANT' && (
        <div className="absolute bottom-2.5 left-1/2 -translate-x-1/2 z-20 w-[min(96%,490px)] bg-[#21150f]/95 border border-[#b88642] rounded-lg p-2.5 shadow-xl">
          <div className="flex items-center justify-between mb-2 px-0.5">
            <span className="text-xs font-bold text-[#ffe29e]">
              荒野旅商 · 走向物品或点击购买
            </span>
            <button
              type="button"
              onClick={onProceedNextStage}
              className="h-8 px-3 rounded bg-[#d98c2b] hover:bg-[#eb9d38] text-[#1a0f08] text-xs font-black tracking-wide cursor-pointer whitespace-nowrap shrink-0"
            >
              继续下一关 (Enter)
            </button>
          </div>

          <div className="grid grid-cols-3 gap-2">
            {hud.merchantOffers.map((offer) => {
              const canAfford = hud.coins >= offer.cost && !offer.purchased;
              return (
                <button
                  key={offer.id}
                  type="button"
                  disabled={!canAfford}
                  onClick={() => onBuyOffer(offer.id)}
                  className={`flex flex-col items-start p-2 rounded border text-left transition-colors ${
                    offer.purchased
                      ? 'bg-[#1a120d] border-[#3d2a1d] opacity-55 cursor-default'
                      : canAfford
                      ? 'bg-[#301f15] hover:bg-[#402a1d] border-[#c49245] cursor-pointer'
                      : 'bg-[#221711] border-[#4a3425] opacity-70 cursor-not-allowed'
                  }`}
                >
                  <div className="w-full flex items-center justify-between gap-1">
                    <UpgradeSvg type={offer.type} className="w-5 h-5 shrink-0" />
                    <span
                      className={`font-mono-num text-xs font-bold ${
                        offer.purchased
                          ? 'text-[#9e8970]'
                          : canAfford
                          ? 'text-[#ffd94a]'
                          : 'text-[#e06a6a]'
                      }`}
                    >
                      {offer.purchased ? '已购' : `${offer.cost}G`}
                    </span>
                  </div>
                  <span className="mt-1 text-xs font-bold text-[#f7e8cc] truncate w-full">
                    {offer.label}
                  </span>
                  <span className="text-[10px] text-[#bfa586] leading-tight line-clamp-1">
                    {offer.description}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </>
  );
}
