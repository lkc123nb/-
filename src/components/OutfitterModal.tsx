import React, { useEffect, useRef, useState } from 'react';
import { RotateCcw, Shuffle, X } from 'lucide-react';
import {
  BANDANA_COLORS,
  BandanaColorId,
  DEFAULT_APPEARANCE,
  getRandomHeroAppearance,
  HAT_COLORS,
  HAT_STYLES,
  HatColorId,
  HeroAppearance,
  OUTFIT_COLORS,
  OUTFIT_PRESETS,
  OutfitColorId,
  SKIN_TONES,
  SkinToneId,
  TRAIL_COLORS,
  TrailColorId,
} from '../game/appearance';
import { buildHeroSprites } from '../game/sprites';

interface OutfitterModalProps {
  open: boolean;
  appearance: HeroAppearance;
  onChange: (next: HeroAppearance) => void;
  onClose: () => void;
}

type PreviewPose = 'run' | 'dash' | 'idle';

export function OutfitterModal({
  open,
  appearance,
  onChange,
  onClose,
}: OutfitterModalProps) {
  const previewCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const [pose, setPose] = useState<PreviewPose>('run');

  // Live animated pixel preview canvas
  useEffect(() => {
    if (!open || !previewCanvasRef.current) return;
    const canvas = previewCanvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const sprites = buildHeroSprites(appearance, 5); // 80x80 razor-sharp pixel sprite
    const trail = TRAIL_COLORS[appearance.trailColor];
    let rafId = 0;
    let start = performance.now();

    const draw = (now: number) => {
      const t = (now - start) / 1000;
      ctx.imageSmoothingEnabled = false;

      // Sunlit prairie stage backdrop
      ctx.fillStyle = '#c8924f';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Subtle horizon sky band
      ctx.fillStyle = '#733e32';
      ctx.fillRect(0, 0, canvas.width, 32);
      ctx.fillStyle = '#a8653c';
      ctx.fillRect(0, 32, canvas.width, 14);

      // Ground texture dots
      ctx.fillStyle = '#b57e3f';
      for (let i = 0; i < 8; i++) {
        const px = ((i * 29 - (pose !== 'idle' ? Math.floor(t * 48) : 0)) % 144 + 144) % 144;
        const py = 62 + (i % 4) * 20;
        ctx.fillRect(px, py, 6, 4);
      }

      // Shadow ellipse
      ctx.fillStyle = 'rgba(24, 14, 8, 0.34)';
      ctx.beginPath();
      ctx.ellipse(72, 118, 28, 10, 0, 0, Math.PI * 2);
      ctx.fill();

      // Dash ghost trail preview
      if (pose === 'dash') {
        ctx.globalAlpha = 0.25;
        ctx.drawImage(sprites.dash.flash, 12, 34);
        ctx.globalAlpha = 0.45;
        ctx.drawImage(sprites.dash.flash, 24, 34);
        ctx.globalAlpha = 1;

        // Animated trail particles
        ctx.fillStyle = trail.dust;
        for (let k = 0; k < 5; k++) {
          const offset = ((t * 110 + k * 24) % 54);
          ctx.fillRect(Math.round(52 - offset), 96 + (k % 3) * 8, 6, 6);
        }
      }

      // Choose active sprite
      let activeSprite = sprites.idle.normal;
      let bobY = 0;
      if (pose === 'run') {
        activeSprite =
          Math.floor(t * 6.5) % 2 === 0
            ? sprites.walk1.normal
            : sprites.walk2.normal;
        bobY = Math.floor(t * 6.5) % 2 === 0 ? -2 : 0;
      } else if (pose === 'dash') {
        activeSprite = sprites.dash.normal;
        bobY = -2;
      }

      ctx.drawImage(activeSprite, 32, 34 + bobY);

      rafId = requestAnimationFrame(draw);
    };

    rafId = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(rafId);
  }, [open, appearance, pose]);

  if (!open) return null;

  const update = <K extends keyof HeroAppearance>(
    key: K,
    value: HeroAppearance[K]
  ) => {
    onChange({ ...appearance, [key]: value });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#120b08]/84 px-4 py-5"
      role="dialog"
      aria-modal="true"
      aria-label="西部衣橱 · 角色装扮"
    >
      <div className="w-full max-w-2xl max-h-[90vh] flex flex-col rounded-xl bg-[#241811] border-2 border-[#b58441] shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-[#4a3222] shrink-0">
          <div>
            <h2 className="text-lg font-black text-[#ffebb8] tracking-wide">
              西部衣橱 · 角色装扮
            </h2>
            <p className="text-xs text-[#c7ae8d] mt-0.5">
              自由搭配帽型、围巾、装束与冲刺残影，随时生效并自动保存
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="关闭角色装扮"
            className="w-9 h-9 inline-flex items-center justify-center rounded-md bg-[#332217] hover:bg-[#452e20] text-[#f2dfc0] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Main Body: Left Live Preview + Right Customizer */}
        <div className="flex-1 overflow-y-auto p-5 grid grid-cols-1 sm:grid-cols-[190px_1fr] gap-5">
          {/* Left Preview Column */}
          <div className="flex flex-col items-center gap-3">
            <div className="w-40 h-40 rounded-xl border-2 border-[#8c6137] bg-[#2a1b12] overflow-hidden shadow-inner">
              <canvas
                ref={previewCanvasRef}
                width={144}
                height={144}
                className="pixel-canvas w-full h-full block"
              />
            </div>

            {/* Pose switcher */}
            <div className="w-full grid grid-cols-3 gap-1 p-1 rounded-lg bg-[#170f0a] border border-[#473122]">
              {(
                [
                  { id: 'run', label: '奔跑' },
                  { id: 'dash', label: '冲刺' },
                  { id: 'idle', label: '站立' },
                ] as const
              ).map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => setPose(p.id)}
                  className={`py-1 rounded text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${
                    pose === p.id
                      ? 'bg-[#d98c2b] text-[#1a0f08]'
                      : 'text-[#cbb291] hover:text-white'
                  }`}
                >
                  {p.label}
                </button>
              ))}
            </div>

            {/* Randomize & Reset */}
            <div className="w-full flex items-center gap-2">
              <button
                type="button"
                onClick={() => onChange(getRandomHeroAppearance())}
                className="flex-1 h-9 px-2.5 inline-flex items-center justify-center gap-1.5 rounded-lg bg-[#362418] hover:bg-[#472f1f] border border-[#8f6438] text-xs font-bold text-[#ffebb8] cursor-pointer whitespace-nowrap"
              >
                <Shuffle className="w-3.5 h-3.5 text-[#f5c542]" />
                <span>随机搭配</span>
              </button>
              <button
                type="button"
                onClick={() => onChange({ ...DEFAULT_APPEARANCE })}
                title="恢复默认装扮"
                aria-label="恢复默认装扮"
                className="w-9 h-9 inline-flex items-center justify-center rounded-lg bg-[#291b12] hover:bg-[#3b271a] border border-[#5c3e2a] text-[#cbb291] cursor-pointer shrink-0"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Right Customization Controls */}
          <div className="space-y-4 min-w-0">
            {/* 1. One-Click Presets */}
            <section>
              <h3 className="text-xs font-bold text-[#d4aa6a] mb-2">
                精选一键套装
              </h3>
              <div className="grid grid-cols-3 gap-1.5">
                {OUTFIT_PRESETS.map((preset) => {
                  const isMatch =
                    preset.appearance.hatStyle === appearance.hatStyle &&
                    preset.appearance.hatColor === appearance.hatColor &&
                    preset.appearance.bandanaColor === appearance.bandanaColor &&
                    preset.appearance.outfitColor === appearance.outfitColor;
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => onChange({ ...preset.appearance })}
                      className={`h-9 px-2 rounded-lg border text-xs font-bold transition-colors cursor-pointer truncate ${
                        isMatch
                          ? 'bg-[#3d2919] border-[#f5c542] text-[#ffebb8]'
                          : 'bg-[#1c120c] hover:bg-[#2c1d14] border-[#453021] text-[#d6be9c]'
                      }`}
                    >
                      {preset.name}
                    </button>
                  );
                })}
              </div>
            </section>

            {/* 2. Hat Style */}
            <section>
              <h3 className="text-xs font-bold text-[#d4aa6a] mb-2">
                帽型与头饰
              </h3>
              <div className="grid grid-cols-3 gap-1.5">
                {HAT_STYLES.map((h) => {
                  const active = appearance.hatStyle === h.id;
                  return (
                    <button
                      key={h.id}
                      type="button"
                      onClick={() => update('hatStyle', h.id)}
                      className={`h-9 px-2 rounded-lg border text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${
                        active
                          ? 'bg-[#d98c2b] border-[#ffe294] text-[#1a0f08]'
                          : 'bg-[#1c120c] hover:bg-[#2c1d14] border-[#453021] text-[#e3cda9]'
                      }`}
                    >
                      {h.label}
                    </button>
                  );
                })}
              </div>
            </section>

            {/* 3. Swatch Rows: Hat Color & Bandana Color */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <section>
                <div className="flex items-center justify-between text-xs mb-2">
                  <span className="font-bold text-[#d4aa6a]">帽子配色</span>
                  <span className="text-[#bfa586]">
                    {HAT_COLORS[appearance.hatColor].label}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  {(Object.keys(HAT_COLORS) as HatColorId[]).map((id) => {
                    const c = HAT_COLORS[id];
                    const active = appearance.hatColor === id;
                    return (
                      <button
                        key={id}
                        type="button"
                        onClick={() => update('hatColor', id)}
                        title={c.label}
                        aria-label={`帽子配色 ${c.label}`}
                        className={`w-7 h-7 rounded-full border-2 cursor-pointer transition-transform ${
                          active
                            ? 'border-[#ffe294] scale-110'
                            : 'border-[#4a3323] hover:scale-105'
                        }`}
                        style={{ backgroundColor: c.main }}
                      />
                    );
                  })}
                </div>
              </section>

              <section>
                <div className="flex items-center justify-between text-xs mb-2">
                  <span className="font-bold text-[#d4aa6a]">围巾配色</span>
                  <span className="text-[#bfa586]">
                    {BANDANA_COLORS[appearance.bandanaColor].label}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  {(Object.keys(BANDANA_COLORS) as BandanaColorId[]).map((id) => {
                    const c = BANDANA_COLORS[id];
                    const active = appearance.bandanaColor === id;
                    return (
                      <button
                        key={id}
                        type="button"
                        onClick={() => update('bandanaColor', id)}
                        title={c.label}
                        aria-label={`围巾配色 ${c.label}`}
                        className={`w-7 h-7 rounded-full border-2 cursor-pointer transition-transform ${
                          active
                            ? 'border-[#ffe294] scale-110'
                            : 'border-[#4a3323] hover:scale-105'
                        }`}
                        style={{ backgroundColor: c.main }}
                      />
                    );
                  })}
                </div>
              </section>
            </div>

            {/* 4. Outfit Style */}
            <section>
              <div className="flex items-center justify-between text-xs mb-2">
                <span className="font-bold text-[#d4aa6a]">服装与马甲</span>
                <span className="text-[#bfa586]">
                  {OUTFIT_COLORS[appearance.outfitColor].label}
                </span>
              </div>
              <div className="grid grid-cols-3 gap-1.5">
                {(Object.keys(OUTFIT_COLORS) as OutfitColorId[]).map((id) => {
                  const o = OUTFIT_COLORS[id];
                  const active = appearance.outfitColor === id;
                  return (
                    <button
                      key={id}
                      type="button"
                      onClick={() => update('outfitColor', id)}
                      className={`h-9 px-2.5 rounded-lg border flex items-center gap-2 text-xs font-bold transition-colors cursor-pointer ${
                        active
                          ? 'bg-[#3d2919] border-[#f5c542] text-[#ffebb8]'
                          : 'bg-[#1c120c] hover:bg-[#2c1d14] border-[#453021] text-[#d6be9c]'
                      }`}
                    >
                      <span
                        className="w-3.5 h-3.5 rounded-full border border-black/40 shrink-0"
                        style={{ backgroundColor: o.vest }}
                      />
                      <span className="truncate">{o.label}</span>
                    </button>
                  );
                })}
              </div>
            </section>

            {/* 5. Skin Tone & Dash Trail */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <section>
                <div className="flex items-center justify-between text-xs mb-2">
                  <span className="font-bold text-[#d4aa6a]">肤色</span>
                  <span className="text-[#bfa586]">
                    {SKIN_TONES[appearance.skinTone].label}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  {(Object.keys(SKIN_TONES) as SkinToneId[]).map((id) => {
                    const s = SKIN_TONES[id];
                    const active = appearance.skinTone === id;
                    return (
                      <button
                        key={id}
                        type="button"
                        onClick={() => update('skinTone', id)}
                        title={s.label}
                        aria-label={`肤色 ${s.label}`}
                        className={`w-7 h-7 rounded-full border-2 cursor-pointer transition-transform ${
                          active
                            ? 'border-[#ffe294] scale-110'
                            : 'border-[#4a3323] hover:scale-105'
                        }`}
                        style={{ backgroundColor: s.color }}
                      />
                    );
                  })}
                </div>
              </section>

              <section>
                <div className="flex items-center justify-between text-xs mb-2">
                  <span className="font-bold text-[#d4aa6a]">冲刺残影</span>
                  <span className="text-[#bfa586]">
                    {TRAIL_COLORS[appearance.trailColor].label}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  {(Object.keys(TRAIL_COLORS) as TrailColorId[]).map((id) => {
                    const tr = TRAIL_COLORS[id];
                    const active = appearance.trailColor === id;
                    return (
                      <button
                        key={id}
                        type="button"
                        onClick={() => {
                          update('trailColor', id);
                          setPose('dash');
                        }}
                        title={tr.label}
                        aria-label={`冲刺残影 ${tr.label}`}
                        className={`w-7 h-7 rounded-full border-2 cursor-pointer transition-transform ${
                          active
                            ? 'border-[#ffe294] scale-110'
                            : 'border-[#4a3323] hover:scale-105'
                        }`}
                        style={{ backgroundColor: tr.ghost }}
                      />
                    );
                  })}
                </div>
              </section>
            </div>
          </div>
        </div>

        {/* Bottom Confirm Bar */}
        <div className="px-5 py-3 bg-[#1d130d] border-t border-[#4a3222] flex items-center justify-end shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="h-10 px-6 rounded-lg bg-[#d98c2b] hover:bg-[#eb9d38] text-[#1a0f08] font-black text-sm tracking-wide cursor-pointer whitespace-nowrap"
          >
            换装完成
          </button>
        </div>
      </div>
    </div>
  );
}
