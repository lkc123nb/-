import React, { useRef, useState } from 'react';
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
  const movePointerId = useRef<number | null>(null);
  const aimPointerId = useRef<number | null>(null);

  const [moveKnob, setMoveKnob] = useState({ x: 0, y: 0, active: false });
  const [aimKnob, setAimKnob] = useState({ x: 0, y: 0, active: false });

  const computeVec = (
    el: HTMLDivElement | null,
    clientX: number,
    clientY: number
  ) => {
    if (!el) return { x: 0, y: 0 };
    const r = el.getBoundingClientRect();
    const cx = r.left + r.width / 2;
    const cy = r.top + r.height / 2;
    const maxR = r.width * 0.42;
    const dx = (clientX - cx) / maxR;
    const dy = (clientY - cy) / maxR;
    const len = Math.hypot(dx, dy);
    if (len > 1) return { x: dx / len, y: dy / len };
    return { x: dx, y: dy };
  };

  return (
    <div className="w-full max-w-[520px] mx-auto px-4 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-1.5 flex items-center justify-between gap-3 lg:hidden select-none touch-none shrink-0">
      {/* Left Virtual Movement Stick */}
      <div
        ref={moveRef}
        onPointerDown={(e) => {
          e.preventDefault();
          movePointerId.current = e.pointerId;
          e.currentTarget.setPointerCapture(e.pointerId);
          const v = computeVec(moveRef.current, e.clientX, e.clientY);
          setMoveKnob({ x: v.x, y: v.y, active: true });
          onMove(v.x, v.y);
        }}
        onPointerMove={(e) => {
          if (movePointerId.current !== e.pointerId) return;
          e.preventDefault();
          const v = computeVec(moveRef.current, e.clientX, e.clientY);
          setMoveKnob({ x: v.x, y: v.y, active: true });
          onMove(v.x, v.y);
        }}
        onPointerUp={(e) => {
          if (movePointerId.current !== e.pointerId) return;
          movePointerId.current = null;
          setMoveKnob({ x: 0, y: 0, active: false });
          onMove(0, 0);
        }}
        onPointerCancel={(e) => {
          if (movePointerId.current !== e.pointerId) return;
          movePointerId.current = null;
          setMoveKnob({ x: 0, y: 0, active: false });
          onMove(0, 0);
        }}
        className={`w-28 h-28 rounded-full border-2 flex items-center justify-center relative transition-colors ${
          moveKnob.active
            ? 'bg-[#362317] border-[#e6a639]'
            : 'bg-[#261911] border-[#6e4c32]'
        }`}
        aria-label="移动摇杆"
      >
        <div
          className="w-11 h-11 rounded-full bg-[#d99b38] border-2 border-[#ffebb3] shadow-md flex items-center justify-center pointer-events-none"
          style={{
            transform: `translate3d(${Math.round(moveKnob.x * 28)}px, ${Math.round(moveKnob.y * 28)}px, 0)`,
          }}
        >
          <span className="text-[11px] font-black text-[#1c1109]">移动</span>
        </div>
      </div>

      {/* Center Action Buttons (Dash & Held Item) */}
      <div className="flex flex-col items-center gap-2.5">
        <button
          type="button"
          onPointerDown={(e) => {
            e.preventDefault();
            onDash();
          }}
          className={`w-14 h-14 rounded-full border-2 font-black text-xs flex items-center justify-center active:scale-95 transition-transform ${
            dashReady
              ? 'bg-[#3b2919] border-[#f5c542] text-[#ffebb8]'
              : 'bg-[#211610] border-[#523a29] text-[#8c735a]'
          }`}
        >
          冲刺
        </button>

        <button
          type="button"
          onPointerDown={(e) => {
            e.preventDefault();
            if (heldItem) onUseItem();
          }}
          disabled={!heldItem}
          className={`w-14 h-14 rounded-full border-2 flex items-center justify-center active:scale-95 transition-transform ${
            heldItem
              ? 'bg-[#362317] border-[#ffd94a]'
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

      {/* Right Virtual Shoot Stick */}
      <div
        ref={aimRef}
        onPointerDown={(e) => {
          e.preventDefault();
          aimPointerId.current = e.pointerId;
          e.currentTarget.setPointerCapture(e.pointerId);
          const v = computeVec(aimRef.current, e.clientX, e.clientY);
          setAimKnob({ x: v.x, y: v.y, active: true });
          onAim(v.x, v.y, true);
        }}
        onPointerMove={(e) => {
          if (aimPointerId.current !== e.pointerId) return;
          e.preventDefault();
          const v = computeVec(aimRef.current, e.clientX, e.clientY);
          setAimKnob({ x: v.x, y: v.y, active: true });
          onAim(v.x, v.y, true);
        }}
        onPointerUp={(e) => {
          if (aimPointerId.current !== e.pointerId) return;
          aimPointerId.current = null;
          setAimKnob({ x: 0, y: 0, active: false });
          onAim(0, 0, false);
        }}
        onPointerCancel={(e) => {
          if (aimPointerId.current !== e.pointerId) return;
          aimPointerId.current = null;
          setAimKnob({ x: 0, y: 0, active: false });
          onAim(0, 0, false);
        }}
        className={`w-28 h-28 rounded-full border-2 flex items-center justify-center relative transition-colors ${
          aimKnob.active
            ? 'bg-[#3b1f18] border-[#e86a42]'
            : 'bg-[#261911] border-[#8c4932]'
        }`}
        aria-label="射击摇杆"
      >
        <div
          className="w-11 h-11 rounded-full bg-[#d95838] border-2 border-[#ffd4b8] shadow-md flex items-center justify-center pointer-events-none"
          style={{
            transform: `translate3d(${Math.round(aimKnob.x * 28)}px, ${Math.round(aimKnob.y * 28)}px, 0)`,
          }}
        >
          <span className="text-[11px] font-black text-[#fff5eb]">射击</span>
        </div>
      </div>
    </div>
  );
}
