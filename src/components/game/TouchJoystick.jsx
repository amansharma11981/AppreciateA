import { useRef, useState } from 'react';

export default function TouchJoystick({ onChange }) {
  const baseRef = useRef(null);
  const [knob, setKnob] = useState({ x: 0, y: 0 });
  const activePointerRef = useRef(null);
  const maxRadius = 36;

  const updateFromEvent = (clientX, clientY) => {
    const base = baseRef.current;
    if (!base) return;
    const rect = base.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;

    let dx = clientX - cx;
    let dy = clientY - cy;
    const dist = Math.hypot(dx, dy);
    if (dist > maxRadius) {
      dx = (dx / dist) * maxRadius;
      dy = (dy / dist) * maxRadius;
    }

    setKnob({ x: dx, y: dy });
    onChange({ x: dx / maxRadius, y: dy / maxRadius });
  };

  const reset = () => {
    activePointerRef.current = null;
    setKnob({ x: 0, y: 0 });
    onChange({ x: 0, y: 0 });
  };

  return (
    <div
      ref={baseRef}
      onPointerDown={(e) => {
        e.stopPropagation();
        activePointerRef.current = e.pointerId;
        e.currentTarget.setPointerCapture(e.pointerId);
        updateFromEvent(e.clientX, e.clientY);
      }}
      onPointerMove={(e) => {
        if (activePointerRef.current !== e.pointerId) return;
        e.stopPropagation();
        updateFromEvent(e.clientX, e.clientY);
      }}
      onPointerUp={(e) => {
        if (activePointerRef.current !== e.pointerId) return;
        e.stopPropagation();
        reset();
      }}
      onPointerCancel={reset}
      className="relative w-24 h-24 rounded-full bg-[#F8FCFF]/35 backdrop-blur-md border border-white/70 shadow-lg touch-none select-none flex items-center justify-center"
      aria-label="Movement joystick"
    >
      <div
        className="w-10 h-10 rounded-full bg-[#F8FCFF]/95 border border-[#A9D8F5] shadow-md transition-transform duration-75"
        style={{ transform: `translate(${knob.x}px, ${knob.y}px)` }}
      />
    </div>
  );
}
