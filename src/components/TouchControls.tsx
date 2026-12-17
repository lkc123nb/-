import React, { useRef } from 'react';
import { PowerUpType } from '../game/types';
import { PowerUpSvg } from './Icons';

interface TouchControlsProps {
  heldItem: PowerUpType | null;
  dashReady: boolean;
  onMove: (x: number, y: number) => void;
  onAim: (x: number, y: number, active: boolean) => void;
  onDash: () => void;
  onUseItem: () => void;
}

export function TouchControls({
  heldItem,
  dashReady,
  onMove,
  onAim,
  onDash,
  onUseItem,
}: TouchControlsProps) {
  const moveRef = useRef<HTMLDivElement | null>(null);
  const aimRef = useRef<HTMLDivElement | null>(null);

  const computeVec = (
    el: HTMLDivElement | null,
    clientX: number,
    clientY: number
  ) => {
    if (!el) return { x: 0, y: 0 };
    const r = el.getBoundingClientRect();
    const cx = r.left + r.width / 2;
    const cy = r.top + r.height / 2;
    const maxR = r.width / 2;
    const dx = (clientX - cx) / maxR;
    const dy = (clientY - cy) / maxR;
    const len = Math.hypot(dx, dy);
    if (len > 1) return { x: dx / len, y: dy / len };
    return { x: dx, y: dy };
  };

  return (
    <div className="w-full max-w-[540px] mx-auto px-4 pb-3 pt-2 flex items-center justify-between gap-4 lg:hidden select-none touch-none">
      {/* Left Virtual Movement Stick */}
      <div
        ref={moveRef}
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId);
          const v = computeVec(moveRef.current, e.clientX, e.clientY);
          onMove(v.x, v.y);
        }}
        onPointerMove={(e) => {
          if (e.buttons === 0 && e.pressure === 0) return;
          const v = computeVec(moveRef.current, e.clientX, e.clientY);
          onMove(v.x, v.y);
        }}
        onPointerUp={() => onMove(0, 0)}
        onPointerCancel={() => onMove(0, 0)}
        className="w-24 h-24 rounded-full bg-[#2a1b13] border-2 border-[#785336] flex items-center justify-center relative"
        aria-label="移动摇杆"
      >
        <span className="text-[11px] font-bold text-[#c9ab85] pointer-events-none">
          移动
        </span>
      </div>

      {/* Center Action Buttons (Dash & Held Item) */}
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onDash}
          className={`w-14 h-14 rounded-full border-2 font-bold text-xs flex items-center justify-center ${
            dashReady
              ? 'bg-[#3b2919] border-[#f5c542] text-[#ffebb8]'
              : 'bg-[#211610] border-[#523a29] text-[#8c735a]'
          }`}
        >
          冲刺
        </button>

        <button
          type="button"
          onClick={onUseItem}
          disabled={!heldItem}
          className={`w-14 h-14 rounded-full border-2 flex items-center justify-center ${
            heldItem
              ? 'bg-[#362317] border-[#ffd94a]'
              : 'bg-[#211610] border-[#453022] opacity-55'
          }`}
          aria-label="使用道具"
        >
          {heldItem ? (
            <PowerUpSvg type={heldItem} className="w-7 h-7" />
          ) : (
            <span className="text-[11px] text-[#8c735a]">道具</span>
          )}
        </button>
      </div>

      {/* Right Virtual Shoot Stick */}
      <div
        ref={aimRef}
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId);
          const v = computeVec(aimRef.current, e.clientX, e.clientY);
          onAim(v.x, v.y, true);
        }}
        onPointerMove={(e) => {
          if (e.buttons === 0 && e.pressure === 0) return;
          const v = computeVec(aimRef.current, e.clientX, e.clientY);
          onAim(v.x, v.y, true);
        }}
        onPointerUp={() => onAim(0, 0, false)}
        onPointerCancel={() => onAim(0, 0, false)}
        className="w-24 h-24 rounded-full bg-[#2a1b13] border-2 border-[#a85538] flex items-center justify-center relative"
        aria-label="射击摇杆"
      >
        <span className="text-[11px] font-bold text-[#f0b492] pointer-events-none">
          射击
        </span>
      </div>
    </div>
  );
}
