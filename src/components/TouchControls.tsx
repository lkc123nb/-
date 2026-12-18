import React, { useEffect, useRef, useState } from 'react';
import { Crosshair } from 'lucide-react';
import { PowerUpType } from '../game/types';
import { PowerUpSvg } from './Icons';

interface TouchControlsProps {
  heldItem: PowerUpType | null;
  dashReady: boolean;
  autoAim: boolean;
  onMove: (x: number, y: number) => void;
  onAim: (x: number, y: number, active: boolean) => void;
  onDash: () => void;
  onUseItem: () => void;
  onToggleAutoAim: () => void;
}

interface StickVisual {
  x: number;
  y: number;
  active: boolean;
}

function computeStickVector(
  el: HTMLDivElement | null,
  clientX: number,
  clientY: number
): { x: number; y: number } {
  if (!el) return { x: 0, y: 0 };
  const r = el.getBoundingClientRect();
  const cx = r.left + r.width / 2;
  const cy = r.top + r.height / 2;
  const maxR = Math.max(24, r.width * 0.4);
  const dx = (clientX - cx) / maxR;
  const dy = (clientY - cy) / maxR;
  const len = Math.hypot(dx, dy);
  if (len > 1) return { x: dx / len, y: dy / len };
  return { x: dx, y: dy };
}

export function TouchControls({
  heldItem,
  dashReady,
  autoAim,
  onMove,
  onAim,
  onDash,
  onUseItem,
  onToggleAutoAim,
}: TouchControlsProps) {
  const moveRef = useRef<HTMLDivElement | null>(null);
  const aimRef = useRef<HTMLDivElement | null>(null);

  // Latest callbacks in refs so native window touch listeners stay fresh without re-binding
  const callbacksRef = useRef({ onMove, onAim });
  callbacksRef.current = { onMove, onAim };

  // Independent multi-touch tracking by touch.identifier (and mouse fallback id)
  const moveTouchId = useRef<number | null>(null);
  const aimTouchId = useRef<number | null>(null);
  const moveMouseActive = useRef(false);
  const aimMouseActive = useRef(false);

  const [moveKnob, setMoveKnob] = useState<StickVisual>({ x: 0, y: 0, active: false });
  const [aimKnob, setAimKnob] = useState<StickVisual>({ x: 0, y: 0, active: false });

  // Bind rock-solid native multi-touch listeners ({ passive: false }) so left & right
  // thumbs can move and aim simultaneously across iOS Safari, WeChat, and Android Chrome.
  useEffect(() => {
    const moveEl = moveRef.current;
    const aimEl = aimRef.current;
    if (!moveEl || !aimEl) return;

    const handleMoveTouchStart = (e: TouchEvent) => {
      e.preventDefault();
      if (moveTouchId.current !== null) return;
      const touch = e.changedTouches[0];
      if (!touch) return;
      moveTouchId.current = touch.identifier;
      const v = computeStickVector(moveEl, touch.clientX, touch.clientY);
      setMoveKnob({ x: v.x, y: v.y, active: true });
      callbacksRef.current.onMove(v.x, v.y);
    };

    const handleAimTouchStart = (e: TouchEvent) => {
      e.preventDefault();
      if (aimTouchId.current !== null) return;
      const touch = e.changedTouches[0];
      if (!touch) return;
      aimTouchId.current = touch.identifier;
      const v = computeStickVector(aimEl, touch.clientX, touch.clientY);
      setAimKnob({ x: v.x, y: v.y, active: true });
      callbacksRef.current.onAim(v.x, v.y, true);
    };

    const handleWindowTouchMove = (e: TouchEvent) => {
      let handled = false;
      for (let i = 0; i < e.changedTouches.length; i++) {
        const t = e.changedTouches[i];
        if (moveTouchId.current !== null && t.identifier === moveTouchId.current) {
          handled = true;
          const v = computeStickVector(moveEl, t.clientX, t.clientY);
          setMoveKnob({ x: v.x, y: v.y, active: true });
          callbacksRef.current.onMove(v.x, v.y);
        } else if (aimTouchId.current !== null && t.identifier === aimTouchId.current) {
          handled = true;
          const v = computeStickVector(aimEl, t.clientX, t.clientY);
          setAimKnob({ x: v.x, y: v.y, active: true });
          callbacksRef.current.onAim(v.x, v.y, true);
        }
      }
      if (handled) {
        e.preventDefault();
      }
    };

    const handleWindowTouchEnd = (e: TouchEvent) => {
      for (let i = 0; i < e.changedTouches.length; i++) {
        const t = e.changedTouches[i];
        if (moveTouchId.current !== null && t.identifier === moveTouchId.current) {
          moveTouchId.current = null;
          setMoveKnob({ x: 0, y: 0, active: false });
          callbacksRef.current.onMove(0, 0);
        } else if (aimTouchId.current !== null && t.identifier === aimTouchId.current) {
          aimTouchId.current = null;
          setAimKnob({ x: 0, y: 0, active: false });
          callbacksRef.current.onAim(0, 0, false);
        }
      }
    };

    const handleWindowMouseMove = (e: MouseEvent) => {
      if (moveMouseActive.current) {
        const v = computeStickVector(moveEl, e.clientX, e.clientY);
        setMoveKnob({ x: v.x, y: v.y, active: true });
        callbacksRef.current.onMove(v.x, v.y);
      }
      if (aimMouseActive.current) {
        const v = computeStickVector(aimEl, e.clientX, e.clientY);
        setAimKnob({ x: v.x, y: v.y, active: true });
        callbacksRef.current.onAim(v.x, v.y, true);
      }
    };

    const handleWindowMouseUp = () => {
      if (moveMouseActive.current) {
        moveMouseActive.current = false;
        setMoveKnob({ x: 0, y: 0, active: false });
        callbacksRef.current.onMove(0, 0);
      }
      if (aimMouseActive.current) {
        aimMouseActive.current = false;
        setAimKnob({ x: 0, y: 0, active: false });
        callbacksRef.current.onAim(0, 0, false);
      }
    };

    moveEl.addEventListener('touchstart', handleMoveTouchStart, { passive: false });
    aimEl.addEventListener('touchstart', handleAimTouchStart, { passive: false });
    window.addEventListener('touchmove', handleWindowTouchMove, { passive: false });
    window.addEventListener('touchend', handleWindowTouchEnd, { passive: false });
    window.addEventListener('touchcancel', handleWindowTouchEnd, { passive: false });
    window.addEventListener('mousemove', handleWindowMouseMove);
    window.addEventListener('mouseup', handleWindowMouseUp);

    return () => {
      moveEl.removeEventListener('touchstart', handleMoveTouchStart);
      aimEl.removeEventListener('touchstart', handleAimTouchStart);
      window.removeEventListener('touchmove', handleWindowTouchMove);
      window.removeEventListener('touchend', handleWindowTouchEnd);
      window.removeEventListener('touchcancel', handleWindowTouchEnd);
      window.removeEventListener('mousemove', handleWindowMouseMove);
      window.removeEventListener('mouseup', handleWindowMouseUp);
      callbacksRef.current.onMove(0, 0);
      callbacksRef.current.onAim(0, 0, false);
    };
  }, []);

  const aimLen = Math.hypot(aimKnob.x, aimKnob.y);
  const aimDeg = aimLen > 0.08 ? (Math.atan2(aimKnob.y, aimKnob.x) * 180) / Math.PI : 0;

  return (
    <div className="w-full max-w-[540px] mx-auto px-3 sm:px-5 pb-[max(0.6rem,env(safe-area-inset-bottom))] pt-1 flex items-center justify-between gap-2 select-none touch-none shrink-0">
      {/* Left Virtual Movement Stick */}
      <div
        ref={moveRef}
        onMouseDown={(e) => {
          e.preventDefault();
          moveMouseActive.current = true;
          const v = computeStickVector(moveRef.current, e.clientX, e.clientY);
          setMoveKnob({ x: v.x, y: v.y, active: true });
          onMove(v.x, v.y);
        }}
        className={`w-[122px] h-[122px] rounded-full border-2 flex items-center justify-center relative touch-none select-none transition-colors ${
          moveKnob.active
            ? 'bg-[#362317] border-[#e6a639] shadow-[0_0_16px_rgba(230,166,57,0.3)]'
            : 'bg-[#241810] border-[#6e4c32]'
        }`}
        aria-label="移动摇杆"
      >
        {/* Subtle 4-way directional ticks */}
        <span className="pointer-events-none absolute top-1.5 text-[9px] text-[#9c7b58]/75">▲</span>
        <span className="pointer-events-none absolute bottom-1.5 text-[9px] text-[#9c7b58]/75">▼</span>
        <span className="pointer-events-none absolute left-2 text-[9px] text-[#9c7b58]/75">◄</span>
        <span className="pointer-events-none absolute right-2 text-[9px] text-[#9c7b58]/75">►</span>

        <div
          className="w-12 h-12 rounded-full bg-[#d99b38] border-2 border-[#ffebb3] shadow-md flex items-center justify-center pointer-events-none"
          style={{
            transform: `translate3d(${Math.round(moveKnob.x * 34)}px, ${Math.round(moveKnob.y * 34)}px, 0)`,
          }}
        >
          <span className="text-[11px] font-black text-[#1c1109]">移动</span>
        </div>
      </div>

      {/* Center Action Buttons (Dash, Held Item, Auto-Aim Toggle) */}
      <div className="flex flex-col items-center gap-1.5">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onTouchStart={(e) => {
              e.preventDefault();
              onDash();
            }}
            onMouseDown={(e) => {
              e.preventDefault();
              onDash();
            }}
            className={`w-[54px] h-[54px] rounded-full border-2 font-black text-xs flex items-center justify-center active:scale-95 transition-transform touch-none select-none ${
              dashReady
                ? 'bg-[#3b2919] border-[#f5c542] text-[#ffebb8] shadow-[0_0_10px_rgba(245,197,66,0.25)]'
                : 'bg-[#211610] border-[#523a29] text-[#8c735a]'
            }`}
          >
            冲刺
          </button>

          <button
            type="button"
            onTouchStart={(e) => {
              e.preventDefault();
              if (heldItem) onUseItem();
            }}
            onMouseDown={(e) => {
              e.preventDefault();
              if (heldItem) onUseItem();
            }}
            disabled={!heldItem}
            className={`w-[54px] h-[54px] rounded-full border-2 flex items-center justify-center active:scale-95 transition-transform touch-none select-none ${
              heldItem
                ? 'bg-[#362317] border-[#ffd94a] shadow-[0_0_10px_rgba(255,217,74,0.3)]'
                : 'bg-[#211610] border-[#453022] opacity-55'
            }`}
            aria-label="使用道具"
          >
            {heldItem ? (
              <PowerUpSvg type={heldItem} className="w-7 h-7" />
            ) : (
              <span className="text-[11px] font-bold text-[#8c735a]">道具</span>
            )}
          </button>
        </div>

        <button
          type="button"
          onTouchStart={(e) => {
            e.preventDefault();
            onToggleAutoAim();
          }}
          onMouseDown={(e) => {
            e.preventDefault();
            onToggleAutoAim();
          }}
          className={`h-8 px-2.5 rounded-full border text-[11px] font-bold flex items-center gap-1 active:scale-95 transition-colors touch-none select-none ${
            autoAim
              ? 'bg-[#452419] border-[#f0764a] text-[#ffdfd0]'
              : 'bg-[#221610] border-[#5e412c] text-[#bfa78a]'
          }`}
          title="开启后轻按射击键自动瞄准最近怪物，拖动右摇杆仍可随时手动转向"
        >
          <Crosshair className="w-3.5 h-3.5" />
          <span>{autoAim ? '锁敌：开' : '自由瞄准'}</span>
        </button>
      </div>

      {/* Right Virtual 360° Shoot & Aim Stick */}
      <div
        ref={aimRef}
        onMouseDown={(e) => {
          e.preventDefault();
          aimMouseActive.current = true;
          const v = computeStickVector(aimRef.current, e.clientX, e.clientY);
          setAimKnob({ x: v.x, y: v.y, active: true });
          onAim(v.x, v.y, true);
        }}
        className={`w-[122px] h-[122px] rounded-full border-2 flex items-center justify-center relative touch-none select-none transition-colors ${
          aimKnob.active
            ? 'bg-[#3b1f18] border-[#f27144] shadow-[0_0_18px_rgba(242,113,68,0.35)]'
            : 'bg-[#241810] border-[#8c4932]'
        }`}
        aria-label="360度射击瞄准摇杆"
      >
        {/* 4-way aim compass markers */}
        <span className="pointer-events-none absolute top-1.5 text-[9px] text-[#e0896b]/80">▲</span>
        <span className="pointer-events-none absolute bottom-1.5 text-[9px] text-[#e0896b]/80">▼</span>
        <span className="pointer-events-none absolute left-2 text-[9px] text-[#e0896b]/80">◄</span>
        <span className="pointer-events-none absolute right-2 text-[9px] text-[#e0896b]/80">►</span>

        {/* Live rotating aim direction arrow on rim when aiming */}
        {aimKnob.active && aimLen > 0.08 && (
          <div
            className="pointer-events-none absolute inset-0 flex items-center justify-end pr-0.5"
            style={{ transform: `rotate(${aimDeg}deg)` }}
          >
            <div className="w-2.5 h-2.5 rounded-full bg-[#ffd94a] shadow-[0_0_8px_#ffd94a]" />
          </div>
        )}

        <div
          className="w-12 h-12 rounded-full bg-[#d95838] border-2 border-[#ffd4b8] shadow-md flex flex-col items-center justify-center pointer-events-none leading-none"
          style={{
            transform: `translate3d(${Math.round(aimKnob.x * 34)}px, ${Math.round(aimKnob.y * 34)}px, 0)`,
          }}
        >
          <span className="text-[11px] font-black text-[#fff5eb]">瞄准</span>
          <span className="text-[9px] font-bold text-[#ffd9c2] mt-0.5">射击</span>
        </div>
      </div>
    </div>
  );
}
