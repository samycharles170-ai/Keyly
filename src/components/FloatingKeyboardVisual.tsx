import React, { useState } from 'react';

interface FloatingKeyboardVisualProps {
  isEnabled: boolean;
  isSelected: boolean;
  onKeyTap?: () => void;
}

function playTactileClick() {
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(520, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(160, ctx.currentTime + 0.032);
    gain.gain.setValueAtTime(0.08, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.035);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.04);
    setTimeout(() => {
      ctx.close().catch(() => {});
    }, 80);
  } catch {
    // Ignore audio context restrictions
  }
}

export const FloatingKeyboardVisual: React.FC<FloatingKeyboardVisualProps> = ({
  isEnabled,
  isSelected,
  onKeyTap,
}) => {
  const [pressedKey, setPressedKey] = useState<string | null>(null);

  const triggerKey = (keyId: string) => {
    setPressedKey(keyId);
    playTactileClick();
    onKeyTap?.();
    setTimeout(() => {
      setPressedKey((prev) => (prev === keyId ? null : prev));
    }, 120);
  };

  // Clean static Apple-inspired white keyboard visual on pure white canvas, zero dark backdrop or animation
  return (
    <div className="relative flex flex-col items-center justify-center select-none">
      <div
        onClick={() => triggerKey('chassis')}
        role="button"
        tabIndex={0}
        aria-label="Aperçu du clavier Keyly"
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            triggerKey('chassis');
          }
        }}
        className="cursor-pointer"
      >
        <svg
          width="268"
          height="168"
          viewBox="0 0 268 168"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="w-[244px] h-[154px] sm:w-[268px] sm:h-[168px]"
        >
          {/* Clean flat Apple-like light tray */}
          <rect
            x="4"
            y="6"
            width="260"
            height="156"
            rx="22"
            fill="#E5E7EB"
            stroke="#D1D5DB"
            strokeWidth="1"
          />

          {/* Top subtle toolbar bar */}
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <circle
              key={`dot-${i}`}
              cx={32 + i * 40.8}
              cy="24"
              r="4.2"
              fill={i === 0 && isSelected ? '#111111' : '#9CA3AF'}
            />
          ))}

          {/* Row 1: 10 white Apple keycaps */}
          {Array.from({ length: 10 }).map((_, idx) => {
            const x = 12 + idx * 24.6;
            const isDown = pressedKey === `r1-${idx}`;
            return (
              <g
                key={`r1-${idx}`}
                onClick={(e) => {
                  e.stopPropagation();
                  triggerKey(`r1-${idx}`);
                }}
              >
                <rect
                  x={x}
                  y={isDown ? 40 : 39}
                  width="20.6"
                  height="26"
                  rx="5"
                  fill="#B4B8C2"
                />
                <rect
                  x={x}
                  y={isDown ? 40 : 38}
                  width="20.6"
                  height="25"
                  rx="5"
                  fill={isDown ? '#F3F4F6' : '#FFFFFF'}
                />
              </g>
            );
          })}

          {/* Row 2: 9 centered white Apple keycaps */}
          {Array.from({ length: 9 }).map((_, idx) => {
            const x = 24 + idx * 24.6;
            const isDown = pressedKey === `r2-${idx}`;
            return (
              <g
                key={`r2-${idx}`}
                onClick={(e) => {
                  e.stopPropagation();
                  triggerKey(`r2-${idx}`);
                }}
              >
                <rect
                  x={x}
                  y={isDown ? 72 : 71}
                  width="20.6"
                  height="26"
                  rx="5"
                  fill="#B4B8C2"
                />
                <rect
                  x={x}
                  y={isDown ? 72 : 70}
                  width="20.6"
                  height="25"
                  rx="5"
                  fill={isDown ? '#F3F4F6' : '#FFFFFF'}
                />
              </g>
            );
          })}

          {/* Row 3: Shift + 7 keys + Delete */}
          <rect x="12" y="102" width="28" height="25" rx="5" fill="#B4B8C2" />
          {Array.from({ length: 7 }).map((_, idx) => {
            const x = 48.5 + idx * 24.6;
            const isDown = pressedKey === `r3-${idx}`;
            return (
              <g
                key={`r3-${idx}`}
                onClick={(e) => {
                  e.stopPropagation();
                  triggerKey(`r3-${idx}`);
                }}
              >
                <rect
                  x={x}
                  y={isDown ? 104 : 103}
                  width="20.6"
                  height="25"
                  rx="5"
                  fill="#B4B8C2"
                />
                <rect
                  x={x}
                  y={isDown ? 104 : 102}
                  width="20.6"
                  height="24"
                  rx="5"
                  fill={isDown ? '#F3F4F6' : '#FFFFFF'}
                />
              </g>
            );
          })}
          <rect x="228" y="102" width="28" height="25" rx="5" fill="#B4B8C2" />

          {/* Row 4: 123 + Spacebar + Return */}
          <rect x="12" y="132" width="46" height="23" rx="5" fill="#B4B8C2" />
          <g
            onClick={(e) => {
              e.stopPropagation();
              triggerKey('space');
            }}
          >
            <rect
              x="64"
              y={pressedKey === 'space' ? 134 : 133}
              width="140"
              height="23"
              rx="5"
              fill="#B4B8C2"
            />
            <rect
              x="64"
              y={pressedKey === 'space' ? 134 : 132}
              width="140"
              height="22"
              rx="5"
              fill={pressedKey === 'space' ? '#F3F4F6' : '#FFFFFF'}
            />
            {isEnabled && (
              <rect x="119" y="142" width="30" height="2.4" rx="1.2" fill="#111111" />
            )}
          </g>
          <rect x="210" y="132" width="46" height="23" rx="5" fill="#B4B8C2" />
        </svg>
      </div>
    </div>
  );
};
