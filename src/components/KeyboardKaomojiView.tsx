import React, { useCallback, useRef, useState } from 'react';
import { Delete } from 'lucide-react';
import type { KeyboardThemePreset } from './InteractiveKeyboard';

interface KaomojiCategory {
  id: string;
  label: string;
  items: string[];
}

const KAOMOJI_CATEGORIES: KaomojiCategory[] = [
  {
    id: 'popular',
    label: 'Classiques',
    items: [
      '( ● - ● )',
      '( •_• )',
      '( ˘ ³˘)♥',
      '(ﾉ◕ヮ◕)ﾉ*:･ﾟ✧',
      '(づ｡◕‿‿◕｡)づ',
      '¯\\_(ツ)_/¯',
      '( •̀ ω •́ )✧',
      '(ง •̀_•́)ง',
      '(☞ﾟヮﾟ)☞',
      '(¬‿¬ )',
      '(☉_☉)',
      '(╥_╥)',
      '(｡•̀ᴗ-)✧',
      '( ˙꒳​˙ )',
      '( ◡‿◡ *)',
      '(っ˘ω˘ς )',
    ],
  },
  {
    id: 'cats',
    label: 'Chats',
    items: [
      '(=^･ω･^=)',
      '(=^-ω-^=)',
      '(^._.^)ﾉ',
      '₍ᐢ..ᐢ₎',
      'ฅ^•ﻌ•^ฅ',
      '(=^･ｪ･^=)',
      '(ﾐዎ ﻌ ዎﾐ)ﾉ',
      '(=`ω´=)',
      'ʕ •ᴥ•ʔ',
      '૮₍ ˶• ༝ •˶ ₎ა',
      '( ⓛ ω ⓛ *)',
      '(=ＴェＴ=)',
    ],
  },
  {
    id: 'love',
    label: 'Amour',
    items: [
      '(´ε｀ )♡',
      '( ˘ ³˘)♥',
      '(♡˙︶˙♡)',
      '(´｡• ᵕ •｡`) ♡',
      '(つ✧ω✧)つ',
      '(っ´▽`)っ',
      '(●♡∀♡)',
      '(♥ω♥*)',
      '( ˶ˆ꒳ˆ˵ )',
      '♡( ◡‿◡ )',
      '(ﾉ´з`)ノ',
      '(๑♡3♡๑)',
    ],
  },
  {
    id: 'moods',
    label: 'Humeur',
    items: [
      '(●´ω｀●)',
      '(っ˘̩╭╮˘̩)っ',
      '( ≧Д≦)',
      '(；一_一)',
      '(・_・;)',
      '(´･ω･`)',
      '(⊙_⊙;)',
      '(╯°□°）╯︵ ┻━┻',
      '┬─┬ノ( º _ ºノ)',
      '(๑˃ᴗ˂)ﻭ',
      '(*^▽^*)',
      '( ´ ▽ ` )ﾉ',
    ],
  },
];

interface KeyboardKaomojiViewProps {
  theme: KeyboardThemePreset;
  onSelectKaomoji: (text: string) => void;
  onBackToKeys: () => void;
  onBackspace: () => void;
}

export const KeyboardKaomojiView: React.FC<KeyboardKaomojiViewProps> = ({
  theme,
  onSelectKaomoji,
  onBackToKeys,
  onBackspace,
}) => {
  const [activeCatId, setActiveCatId] = useState<string>('popular');
  const holdRef = useRef<number | null>(null);
  const repeatRef = useRef<number | null>(null);

  const stopHold = useCallback(() => {
    if (holdRef.current !== null) {
      window.clearTimeout(holdRef.current);
      holdRef.current = null;
    }
    if (repeatRef.current !== null) {
      window.clearInterval(repeatRef.current);
      repeatRef.current = null;
    }
  }, []);

  const startHold = useCallback(
    (e: React.PointerEvent<HTMLButtonElement>) => {
      e.preventDefault();
      stopHold();
      onBackspace();
      holdRef.current = window.setTimeout(() => {
        repeatRef.current = window.setInterval(() => {
          onBackspace();
        }, 42);
      }, 260);
    },
    [onBackspace, stopHold]
  );

  const currentCategory =
    KAOMOJI_CATEGORIES.find((c) => c.id === activeCatId) ?? KAOMOJI_CATEGORIES[0];

  return (
    <div className="flex flex-col">
      {/* Top Category Sessions */}
      <div className="flex items-center gap-1.5 px-1 pb-2 overflow-x-auto">
        {KAOMOJI_CATEGORIES.map((cat) => {
          const active = cat.id === activeCatId;
          return (
            <button
              key={cat.id}
              type="button"
              onClick={() => setActiveCatId(cat.id)}
              className="h-7 px-3 rounded-full text-[12px] font-medium whitespace-nowrap shrink-0 cursor-pointer"
              style={{
                backgroundColor: active
                  ? theme.isDark
                    ? 'rgba(255,255,255,0.18)'
                    : '#FFFFFF'
                  : 'transparent',
                color: active ? theme.keyText : theme.spacebarText,
                boxShadow: active ? theme.keyLip : undefined,
              }}
            >
              {cat.label}
            </button>
          );
        })}
      </div>

      {/* Kaomoji Grid */}
      <div className="h-[192px] overflow-y-auto px-1">
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5">
          {currentCategory.items.map((face) => (
            <button
              key={face}
              type="button"
              onClick={() => onSelectKaomoji(face)}
              className="keyly-keyboard-font h-10 px-2 rounded-[6px] text-[14px] font-medium flex items-center justify-center truncate active:opacity-70 cursor-pointer"
              style={{
                backgroundColor: theme.keyBg,
                color: theme.keyText,
                boxShadow: theme.keyLip,
              }}
            >
              {face}
            </button>
          ))}
        </div>
      </div>

      {/* Bottom Bar: ABC + Delete */}
      <div className="flex items-center justify-between gap-2 pt-2 px-0.5">
        <button
          type="button"
          onClick={onBackToKeys}
          className="h-9 px-4 rounded-[5px] text-[13px] font-semibold flex items-center justify-center cursor-pointer"
          style={{
            backgroundColor: theme.actionKeyBg,
            color: theme.actionKeyText,
            boxShadow: theme.keyLip,
          }}
        >
          ABC
        </button>

        <button
          type="button"
          aria-label="Effacer"
          onPointerDown={startHold}
          onPointerUp={stopHold}
          onPointerCancel={stopHold}
          onLostPointerCapture={stopHold}
          className="h-9 px-4 rounded-[5px] flex items-center justify-center cursor-pointer"
          style={{
            backgroundColor: theme.actionKeyBg,
            color: theme.actionKeyText,
            boxShadow: theme.keyLip,
          }}
        >
          <Delete className="w-[17px] h-[17px]" />
        </button>
      </div>
    </div>
  );
};
