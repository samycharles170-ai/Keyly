import React, { memo, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Apple,
  ArrowUp,
  Car,
  Cat,
  Clock,
  CornerDownLeft,
  Delete,
  Heart,
  Smile,
  Sparkles,
  Trophy,
} from 'lucide-react';
import {
  DEFAULT_KEYBOARD_STYLE,
  type KeyboardFontPreset,
  type KeyboardStyleConfig,
} from '../types/keyboard';
import {
  convertCharToFont,
  normalizeToPlainAscii,
} from '../utils/keyboardFonts';
import {
  FLEX_SYMBOLS,
  FlexSolidIcon,
  type FlexSymbolId,
} from './FlexSolidIcons';
import {
  KeyboardClipboardView,
  type ClipboardItem,
} from './KeyboardClipboardView';
import { KeyboardBrailleView } from './KeyboardBrailleView';
import { KeyboardKaomojiView } from './KeyboardKaomojiView';
import type { KeyboardLayoutId } from './KeyboardSheets';
import {
  KeyboardTranslateBar,
  type ActiveReplyContext,
} from './KeyboardTranslateBar';

export type KeyboardThemeId =
  | 'classique-clair'
  | 'samsung-noir'
  | 'noir-mat'
  | 'brume-bleue'
  | 'craie-chaude'
  | 'contraste-pur';

export interface KeyboardThemePreset {
  id: KeyboardThemeId;
  name: string;
  subtitle: string;
  trayBg: string;
  trayBorder: string;
  keyBg: string;
  keyText: string;
  keyLip: string;
  actionKeyBg: string;
  actionKeyText: string;
  toolbarIconColor: string;
  spacebarText: string;
  isDark?: boolean;
  variant?: 'apple' | 'dark-oled';
}

export const KEYBOARD_THEMES: KeyboardThemePreset[] = [
  {
    id: 'classique-clair',
    name: 'Apple Clair',
    subtitle: 'Gris clair iOS & touches blanches',
    trayBg: '#D1D3D9',
    trayBorder: '#C7C9D0',
    keyBg: '#FFFFFF',
    keyText: '#000000',
    keyLip: '0 1px 0 #898A8D',
    actionKeyBg: '#ADB3BC',
    actionKeyText: '#000000',
    toolbarIconColor: '#1C1C1E',
    spacebarText: '#55585F',
    variant: 'apple',
  },
  {
    id: 'samsung-noir',
    name: 'Noir OLED (Modèle 2)',
    subtitle: 'Fond noir pur, rangée 1-0 & boutons ronds',
    trayBg: '#000000',
    trayBorder: '#1C1C1E',
    keyBg: '#2C2C2E',
    keyText: '#FFFFFF',
    keyLip: 'none',
    actionKeyBg: '#19191B',
    actionKeyText: '#FFFFFF',
    toolbarIconColor: '#FFFFFF',
    spacebarText: '#FFFFFF',
    isDark: true,
    variant: 'dark-oled',
  },
  {
    id: 'noir-mat',
    name: 'Apple Sombre',
    subtitle: 'Gris carbone iOS & touches mates',
    trayBg: '#1C1C1E',
    trayBorder: '#2C2C2E',
    keyBg: '#48484A',
    keyText: '#FFFFFF',
    keyLip: '0 1px 0 #141416',
    actionKeyBg: '#2C2C2E',
    actionKeyText: '#FFFFFF',
    toolbarIconColor: '#F2F2F7',
    spacebarText: '#AEAEB2',
    isDark: true,
  },
  {
    id: 'brume-bleue',
    name: 'Glacier iOS',
    subtitle: 'Bleu ardoise pâle & touches blanches',
    trayBg: '#D6DFEA',
    trayBorder: '#C6D2E0',
    keyBg: '#FFFFFF',
    keyText: '#0F172A',
    keyLip: '0 1px 0 #94A3B8',
    actionKeyBg: '#B8C5D6',
    actionKeyText: '#0F172A',
    toolbarIconColor: '#0F172A',
    spacebarText: '#475569',
  },
  {
    id: 'craie-chaude',
    name: 'Pierre Douce',
    subtitle: 'Gris chaud naturel & lisibilité nette',
    trayBg: '#E3E1DC',
    trayBorder: '#D5D2CB',
    keyBg: '#FFFFFF',
    keyText: '#1C1917',
    keyLip: '0 1px 0 #A8A29E',
    actionKeyBg: '#C6C2BA',
    actionKeyText: '#1C1917',
    toolbarIconColor: '#1C1917',
    spacebarText: '#57534E',
  },
  {
    id: 'contraste-pur',
    name: 'Blanc Studio',
    subtitle: 'Fond neige & touches minimalistes',
    trayBg: '#F2F2F7',
    trayBorder: '#E5E5EA',
    keyBg: '#FFFFFF',
    keyText: '#000000',
    keyLip: '0 1px 0 #C7C7CC',
    actionKeyBg: '#E5E5EA',
    actionKeyText: '#000000',
    toolbarIconColor: '#000000',
    spacebarText: '#636366',
  },
];

const ACCENT_MAP: Record<string, string[]> = {
  e: ['e', 'é', 'è', 'ê', 'ë', '€'],
  a: ['a', 'à', 'â', 'ä', 'æ', 'á', 'ã', 'å'],
  i: ['i', 'î', 'ï', 'ì', 'í'],
  o: ['o', 'ô', 'ö', 'œ', 'ò', 'ó', 'õ'],
  u: ['u', 'ù', 'û', 'ü', 'ú'],
  c: ['c', 'ç', 'ć', 'č'],
  y: ['y', 'ÿ', 'ý'],
  n: ['n', 'ñ', 'ń'],
  s: ['s', 'ß', 'ś', 'š'],
  z: ['z', 'ž', 'ź', 'ż'],
};

const FRENCH_DICTIONARY = [
  'bonjour',
  'bonsoir',
  'bonne',
  'bien',
  'merci',
  'salut',
  'super',
  'parfait',
  'aujourd’hui',
  'demain',
  'maintenant',
  'toujours',
  'beaucoup',
  'd’accord',
  'avec',
  'pour',
  'comment',
  'pourquoi',
  'quand',
  'ensemble',
  'vraiment',
  'message',
  'clavier',
  'photo',
  'capture',
  'rendez-vous',
  'bientôt',
  'bisous',
  'génial',
  'oui',
  'non',
  'je',
  'tu',
  'nous',
  'vous',
];

function hexToRgba(hex: string, alpha: number): string {
  const clean = hex.replace('#', '');
  if (clean.length !== 6) return hex;
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

interface EmojiSession {
  id: string;
  label: string;
  emojis: string[];
}

const EMOJI_SESSIONS: EmojiSession[] = [
  {
    id: 'smileys',
    label: 'Émoticônes',
    emojis: [
      '😀', '😃', '😄', '😁', '😆', '😅', '😂', '🤣',
      '😊', '😇', '🙂', '🙃', '😉', '😌', '😍', '🥰',
      '😘', '😗', '😙', '😚', '😋', '😛', '😝', '😜',
      '🤪', '🤨', '🧐', '🤓', '😎', '🤩', '🥳', '😏',
      '😒', '😞', '😔', '😟', '😕', '🙁', '😣', '😖',
      '😫', '😩', '🥺', '😢', '😭', '😤', '😠', '😡',
      '🤯', '😳', '🥵', '🥶', '😱', '😨', '🤗', '🤔',
    ],
  },
  {
    id: 'animals',
    label: 'Animaux & Nature',
    emojis: [
      '🐶', '🐱', '🐭', '🐹', '🐰', '🦊', '🐻', '🐼',
      '🐨', '🐯', '🦁', '🐮', '🐷', '🐸', '🐵', '🐔',
      '🐧', '🐦', '🐤', '🦆', '🦅', '🦉', '🐺', '🐴',
      '🦄', '🐝', '🦋', '🐢', '🐙', '🐬', '🐳', '🦈',
      '🌸', '🌹', '🌻', '🌷', '🌱', '🌲', '🌴', '🍀',
    ],
  },
  {
    id: 'food',
    label: 'Nourriture',
    emojis: [
      '🍏', '🍎', '🍐', '🍊', '🍋', '🍌', '🍉', '🍇',
      '🍓', '🍒', '🍑', '🥭', '🍍', '🥥', '🥝', '🥑',
      '🥐', '🍞', '🥖', '🧀', '🥚', '🍳', '🥞', '🥓',
      '🍔', '🍟', '🍕', '🌮', '🌯', '🥗', '🍝', '🍜',
      '🍣', '🍦', '🍩', '🍪', '🎂', '🍰', '☕', '🧋',
    ],
  },
  {
    id: 'activities',
    label: 'Activités',
    emojis: [
      '⚽', '🏀', '🏈', '⚾', '🎾', '🏐', '🏉', '🎱',
      '🏓', '🏸', '🥊', '⛳', '🛹', '🎯', '🎳', '🎮',
      '🕹️', '🎲', '🧩', '🎨', '🎭', '🎬', '🎤', '🎧',
      '🎼', '🎹', '🥁', '🎸', '🏆', '🥇', '🥈', '🏅',
    ],
  },
  {
    id: 'travel',
    label: 'Voyage & Objets',
    emojis: [
      '🚗', '🚕', '🚙', '🚌', '🏎️', '🚓', '🚑', '🚲',
      '🛵', '✈️', '🚀', '🛸', '⛵', '🚢', '🏖️', '🏔️',
      '📱', '💻', '⌨️', '📷', '🎥', '⏰', '💡', '💸',
      '💳', '💎', '🔑', '🔒', '🎁', '🎈', '🎉', '🎊',
    ],
  },
  {
    id: 'hearts',
    label: 'Cœurs',
    emojis: [
      '❤️', '🩷', '🧡', '💛', '💚', '💙', '🩵', '💜',
      '🤎', '🖤', '🩶', '🤍', '💔', '❤️‍🔥', '❤️‍🩹', '❣️',
      '💕', '💞', '💓', '💗', '💖', '💘', '💝', '💟',
      '🫶', '♥️', '😻', '🥰', '😘', '😍', '💑', '💐',
    ],
  },
  {
    id: 'symbols',
    label: 'Symboles',
    emojis: [
      'ᐢ..ᐢ', '₍ ᐢ..ᐢ ₎', 'ᘒ', '∞', '⌗', '≀', '⁺', '˒',
      '७', '٫', 'ᨒ', 'જ', '◞', 'っ', '٫٫', '›',
      '‹', 'ᘏ', '،', '‹𝟹', '%', '՚', '谷', 'ζ',
      '゜', '✿', '。', '𖥧', '𓂃', '୫', '૪', '໒',
      '𐂴', 'ৎ', 'ຊ', '∿', 'ꔵ', '仌', '𓄼', '⨾',
      '⩇', '𖥻', '⋆', '.˖', 'ᨳ᭬', '⩇⩇:⩇⩇', '୫꒷', '𖠵',
      '﹪', '⊹', '୨', 'ഒ', 'ﾉ', '༝', '⑅', 'ʚ',
      'ɞ', '⸝', '੭', 'ᨓ', '᭝', 'ᱺ', '᳃', '◯',
      '◦', '◡', '◠', 'ꜝꜝ', '⌕', '☘︎', '𐑺', '࿁',
      '𐄂', '𐋉', '𐋃', '𐙝', '⩀', '﹕', '﹐', '﹔',
      '﹆', '⟲', '⟳', '⟡', '⟄', '⟃', '➜', 'ꗃ',
      'ᨵ', '୧', '▬', '▭', 'ᯅ', 'ǝ', '⁃', 'ᕱ',
      'ヾ', '✦', '২', '𓂅', '⬪', 'ꕤ', 'ՙ', '╰╮',
      '♡̶', '৲', '⊹⟆', '﹏', '！', '𝅓', '𓂃𓈒', '𖣯',
      '｡', 'ꞝ', 'ᰍ', '໑', 'ﾞ', 'ઉ', 'ᨦ', 'ദ',
      '꒷꒦', '꣹', '𔓐', '𒀭', '♡︎', '♥︎', '𖡩', 'ˀ',
      'ᵎ', '𔒌', 'ʾ', '▸', '𖥔', '𓄹', '𓍢', '𐇵',
      '𓎆', '⏉', '꒳', '❤︎', '𖦹', 'ଘ', '⤹', '꩜',
      '៹', 'ᨳ', '𖧵', '⩩', '𖤣', 'ꕀ', '𝅦', 'ꔪ',
      '𖡎', '𖦆', '𖤛', '𔓕', '𓆠', 'ꔛ', '𝄰', '⁛',
      '˳', '𓈈', '✧', '𖠇', '⋕', '𓆦', '✶', '⭓',
      '⭔', '﹫', '𖠣', '𝅏', '٠', 'ꐑ', '𖣠', '⿻',
      '𓆤', '𐀔', '𝆞', '𝅘', '꒰', '꒱', '⁝', '↷',
      '⋯', '𑊩', '𝆺𝅥', '𐫱', '𔖲', '𓁹', '𖤐', '𐇲',
      '𔕱', '𔒱', '𓐩', '𓆝', '❛', '❜', '❟', '𖠲',
      '꒷', '꒥', 'ꉂ', '❩', '๑', 'Ꮺ', '٬', '𔗫',
      'ᥐ', '֛', '៵', '◗', '𓇬', 'ꜝ', 'ꜞ', '◖',
      '┼', '▀', '▄', '▚', '𔗨', '𓍲', '𓊿', '‣',
      'প', 'ャ', '▹', '𖡼', '𖥨', '𖠌', '⌇', 'ᐢ',
      '◂', 'ა', 'এ', 'ঌ', '໒.', 'ᘛ', 'ᘚ', '. .⃗ .',
      '⁽', '⁾', '౿', 'ᘡ', '९', '᥀', 'ᖗ', 'ଓ',
      '৩', '↯', 'ᤩ', '८', '१', 'ഽ', '˘', 'ˇ',
      'ও', '୭', 'ꜜ', '೨', 'ৡ', 'ᘘ', '﹢', 'ᖘ',
      '﹙', '﹚', '₍', '₎', 'ণ', 'ر', 'み', '١',
      'ﻬ', '৬', 'ᝰ', '⌒', 'ᔉ', '۵', '५', '✷',
      '༄', '˓', '𖥸', '𓄻', '𓏧', '⌁', 'ꈍ.', '爱',
      '᠈', '⬫', '𓍯', 'ʾʾ', '⤛', '⤜', '命', '𖠿',
      'ᥫ᭡', '𝅄', '˓˓', '⌯', '𓍼', '⸼', '☓', 'ー',
      '⋄', '⍈', '⎙', 'ふ', '─', '· · ·', 'ᘝ', '坦',
      'ᘜ', '◃',
      // Symboles & combos sélectionnés depuis emojidb.org
      '☆', '★', '✪', '✫', '✬', '✭', '✮', '✯',
      '✰', '⍟', '⍣', '⚝', '☄︎', '⋆｡°✩', '✮⋆˙', '✧･ﾟ:*✧･ﾟ:*',
      '˗ˏˋ ★ ˎˊ˗', 'ੈ✩‧₊˚', '⋆⁺₊⋆ ☾ ⋆⁺₊⋆', '𖦹⋆｡˚', '˚₊‧꒰ა ☆ ໒꒱ ‧₊˚',
      '♡', '♥', '❥', '❦', '𐙚', 'ღ', '୨୧', '꒰১ ♡ ໒꒱',
      '𓆩♡𓆪', '𐐪𐑂', 'ᶻ 𐰁', '𝜗𝜚', '⋆𐙚₊˚⊹♡', '˗ˋˏ♡ˎˊ˗',
      '───୨ৎ───', '｡ﾟ•┈୨♡୧┈•ﾟ｡', '❀', '❁', '✾', '❃', '❂', '❄',
      '❅', '❆', '❇', '❈', '❉', '❊', '❋', '𖤣𖥧𖡼⊱✿⊰𖡼𖥧𖤣',
      '˚ ༘♡ ⋆｡˚ ❀', '-ˋˏ ༻❁༺ ˎˊ-', '╰┈➤', '➶', '➴', '➵', '❝', '❞',
      '┌── ⋆⋅☆⋅⋆ ──┐', '└── ⋆⋅☆⋅⋆ ──┘', '╭── ⋅ ⋅ ── ✩ ── ⋅ ⋅ ──╮', '╰── ⋅ ⋅ ── ✩ ── ⋅ ⋅ ──╯',
      '‿︵‿︵୨˚̣̣̣͙୧ - ♡ - ୨˚̣̣̣͙୧‿︵‿︵', '꒰ ˶ᵔ ᵕ ᵔ˶ ꒱', '(◍˃̶ᗜ˂̶◍)ﾉ”', '(๑>◡<๑)',
    ],
  },
];

interface InteractiveKeyboardProps {
  theme: KeyboardThemePreset;
  layout: KeyboardLayoutId;
  topSymbols: FlexSymbolId[];
  showNumberRow: boolean;
  soundEnabled: boolean;
  autoCaps: boolean;
  spacebarLabel: string;
  clipboardItems: ClipboardItem[];
  backgroundImage?: string | null;
  keyImage?: string | null;
  styleConfig?: KeyboardStyleConfig;
  currentText?: string;
  translateOpen?: boolean;
  translateSourceLang?: string;
  translateTargetLang?: string;
  replyContext?: ActiveReplyContext | null;
  onToggleTranslate?: (open?: boolean) => void;
  onChangeTranslateSourceLang?: (lang: string) => void;
  onChangeTranslateTargetLang?: (lang: string) => void;
  onClearReplyContext?: () => void;
  onApplyTranslation?: (translated: string) => void;
  onSendTranslation?: (translated: string) => void;
  onTranslateClipboardText?: (text: string) => void;
  onSendBraille?: (art: string) => void;
  onCopyBraille?: (art: string) => void;
  onInputChar: (char: string) => void;
  onReplaceLastWord?: (replacement: string) => void;
  onBackspace: () => void;
  onDoubleSpacePeriod?: () => void;
  onSend: () => void;
  onSwitchLayout: () => void;
  onReorderSymbols?: (newOrder: FlexSymbolId[]) => void;
  onPasteClipboardItem: (item: ClipboardItem) => void;
  onTogglePinClipboardItems: (ids: string[]) => void;
  onDeleteClipboardItems: (ids: string[]) => void;
  onCaptureScreenshot: () => void;
  onPasteFromSystem: () => void;
}

const NUMBER_ROW = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '0'];

const AZERTY_ROWS = [
  ['A', 'Z', 'E', 'R', 'T', 'Y', 'U', 'I', 'O', 'P'],
  ['Q', 'S', 'D', 'F', 'G', 'H', 'J', 'K', 'L', 'M'],
  ['W', 'X', 'C', 'V', 'B', 'N'],
];

const QWERTY_ROWS = [
  ['Q', 'W', 'E', 'R', 'T', 'Y', 'U', 'I', 'O', 'P'],
  ['A', 'S', 'D', 'F', 'G', 'H', 'J', 'K', 'L'],
  ['Z', 'X', 'C', 'V', 'B', 'N', 'M'],
];

const SYMBOL_ROWS = [
  ['1', '2', '3', '4', '5', '6', '7', '8', '9', '0'],
  ['-', '/', ':', ';', '(', ')', '€', '&', '@', '"'],
  ['.', ',', '?', '!', "'"],
];

let sharedAudioCtx: AudioContext | null = null;
let audioResumedOnce = false;

function playKeyTick(enabled: boolean) {
  if (!enabled) return;
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioCtx) return;
    if (!sharedAudioCtx) {
      sharedAudioCtx = new AudioCtx();
    }
    if (!audioResumedOnce && sharedAudioCtx.state === 'suspended') {
      audioResumedOnce = true;
      sharedAudioCtx.resume().catch(() => {});
    }
    if (sharedAudioCtx.state !== 'running') return;
    const now = sharedAudioCtx.currentTime;
    const osc = sharedAudioCtx.createOscillator();
    const gain = sharedAudioCtx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(520, now);
    osc.frequency.exponentialRampToValueAtTime(160, now + 0.018);
    gain.gain.setValueAtTime(0.045, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.02);
    osc.connect(gain);
    gain.connect(sharedAudioCtx.destination);
    osc.start(now);
    osc.stop(now + 0.021);
  } catch {
    // Ignore audio restrictions
  }
}

type PanelMode = 'keys' | 'emoji' | 'clipboard' | 'kaomoji' | 'braille';

interface LocalAccentBarState {
  options: string[];
  selectedIdx: number;
  startX: number;
  align: 'left' | 'center' | 'right';
}

interface LetterKeyButtonProps {
  rawChar: string;
  colIdx: number;
  rowLength: number;
  isSymMode: boolean;
  isUpper: boolean;
  fontPreset: KeyboardFontPreset;
  showKeyPopup: boolean;
  accentColor: string;
  isDarkTheme: boolean;
  hasKeyImage: boolean;
  accentDotColor: string;
  keyStyle: React.CSSProperties;
  soundEnabled: boolean;
  onCommit: (char: string) => void;
}

const LetterKeyButton = memo<LetterKeyButtonProps>(
  ({
    rawChar,
    colIdx,
    rowLength,
    isSymMode,
    isUpper,
    fontPreset,
    showKeyPopup,
    accentColor,
    isDarkTheme,
    hasKeyImage,
    accentDotColor,
    keyStyle,
    soundEnabled,
    onCommit,
  }) => {
    const [showLocalPopup, setShowLocalPopup] = useState(false);
    const [accentPopup, setAccentPopup] = useState<LocalAccentBarState | null>(
      null
    );
    const holdTimerRef = useRef<number | null>(null);
    const committedOnDownRef = useRef(false);

    const baseChar = isSymMode
      ? rawChar
      : isUpper
      ? rawChar.toUpperCase()
      : rawChar.toLowerCase();

    const displayChar = convertCharToFont(baseChar, fontPreset);

    const rawAccents = !isSymMode ? ACCENT_MAP[rawChar.toLowerCase()] : undefined;
    const hasAccents = Boolean(rawAccents);

    const clearTimer = () => {
      if (holdTimerRef.current !== null) {
        window.clearTimeout(holdTimerRef.current);
        holdTimerRef.current = null;
      }
    };

    const handlePointerDown = (e: React.PointerEvent<HTMLButtonElement>) => {
      e.preventDefault();
      clearTimer();
      committedOnDownRef.current = false;

      if (showKeyPopup) {
        setShowLocalPopup(true);
      }

      if (!rawAccents) {
        committedOnDownRef.current = true;
        onCommit(displayChar);
        return;
      }

      try {
        e.currentTarget.setPointerCapture(e.pointerId);
      } catch {
        // Ignore pointer capture restriction
      }

      const options = rawAccents.map((ch, idx) => {
        const cased = isUpper && ch !== '€' && ch !== 'ß' ? ch.toUpperCase() : ch;
        return idx === 0 ? convertCharToFont(cased, fontPreset) : cased;
      });
      const startX = e.clientX;
      const align: 'left' | 'center' | 'right' =
        colIdx <= 1 ? 'left' : colIdx >= rowLength - 2 ? 'right' : 'center';

      holdTimerRef.current = window.setTimeout(() => {
        playKeyTick(soundEnabled);
        setShowLocalPopup(false);
        setAccentPopup({
          options,
          selectedIdx: 0,
          startX,
          align,
        });
      }, 220);
    };

    const handlePointerMove = (e: React.PointerEvent<HTMLButtonElement>) => {
      if (!accentPopup) return;
      const deltaX = e.clientX - accentPopup.startX;
      const offset = Math.round(deltaX / 30);
      const nextIdx = Math.max(
        0,
        Math.min(accentPopup.options.length - 1, offset)
      );
      if (nextIdx !== accentPopup.selectedIdx) {
        setAccentPopup((prev) =>
          prev ? { ...prev, selectedIdx: nextIdx } : null
        );
      }
    };

    const handlePointerUp = () => {
      clearTimer();
      setShowLocalPopup(false);

      if (accentPopup) {
        const chosen =
          accentPopup.options[accentPopup.selectedIdx] ??
          accentPopup.options[0];
        setAccentPopup(null);
        onCommit(chosen);
        return;
      }

      if (!committedOnDownRef.current) {
        onCommit(displayChar);
      }
      committedOnDownRef.current = false;
    };

    const handlePointerCancel = () => {
      clearTimer();
      setShowLocalPopup(false);
      setAccentPopup(null);
      committedOnDownRef.current = false;
    };

    return (
      <div className="relative flex-1">
        {showKeyPopup && showLocalPopup && !accentPopup && (
          <div
            className="animate-key-pop keyly-keyboard-font pointer-events-none absolute -top-[48px] left-1/2 -translate-x-1/2 z-30 min-w-[40px] h-[44px] px-2 rounded-[10px] flex items-center justify-center text-[24px] font-medium shadow-[0_4px_14px_rgba(0,0,0,0.18)] border"
            style={{
              backgroundColor: isDarkTheme ? '#3A3A3C' : '#FFFFFF',
              color: isDarkTheme ? '#FFFFFF' : '#000000',
              borderColor: isDarkTheme ? '#48484A' : '#D1D5DB',
            }}
          >
            {displayChar}
          </div>
        )}

        {accentPopup && (
          <div
            className={`animate-key-pop keyly-keyboard-font absolute -top-[52px] z-40 flex items-center gap-0.5 p-1 rounded-[12px] shadow-[0_8px_24px_rgba(0,0,0,0.24)] border ${
              accentPopup.align === 'left'
                ? 'left-0'
                : accentPopup.align === 'right'
                ? 'right-0'
                : 'left-1/2 -translate-x-1/2'
            }`}
            style={{
              backgroundColor: isDarkTheme ? '#2C2C2E' : '#FFFFFF',
              borderColor: isDarkTheme ? '#48484A' : '#D1D5DB',
            }}
          >
            {accentPopup.options.map((opt, optIdx) => {
              const selected = optIdx === accentPopup.selectedIdx;
              return (
                <span
                  key={opt}
                  className="w-8 h-9 rounded-[8px] flex items-center justify-center text-[19px] font-medium"
                  style={{
                    backgroundColor: selected ? accentColor : 'transparent',
                    color: selected
                      ? '#FFFFFF'
                      : isDarkTheme
                      ? '#FFFFFF'
                      : '#111111',
                  }}
                >
                  {opt}
                </span>
              );
            })}
          </div>
        )}

        <button
          type="button"
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerCancel}
          className={`keyly-key-btn keyly-keyboard-font relative w-full tracking-tight flex items-center justify-center cursor-pointer ${
            hasKeyImage ? 'keyly-key-image' : ''
          }`}
          style={keyStyle}
        >
          <span>{displayChar}</span>
          {hasAccents && (
            <span
              className="absolute top-1 right-1 w-1 h-1 rounded-full opacity-35"
              style={{ backgroundColor: accentDotColor }}
              aria-hidden="true"
            />
          )}
        </button>
      </div>
    );
  }
);

LetterKeyButton.displayName = 'LetterKeyButton';

export const InteractiveKeyboard: React.FC<InteractiveKeyboardProps> = memo(
  ({
    theme,
    layout,
    topSymbols,
    showNumberRow,
    soundEnabled,
    autoCaps,
    spacebarLabel,
    clipboardItems,
    backgroundImage = null,
    keyImage = null,
    styleConfig = DEFAULT_KEYBOARD_STYLE,
    currentText = '',
    translateOpen = false,
    translateSourceLang = 'auto',
    translateTargetLang = 'English',
    replyContext = null,
    onToggleTranslate,
    onChangeTranslateSourceLang,
    onChangeTranslateTargetLang,
    onClearReplyContext,
    onApplyTranslation,
    onSendTranslation,
    onTranslateClipboardText,
    onSendBraille,
    onCopyBraille,
    onInputChar,
    onReplaceLastWord,
    onBackspace,
    onDoubleSpacePeriod,
    onSend,
    onSwitchLayout,
    onReorderSymbols,
    onPasteClipboardItem,
    onTogglePinClipboardItems,
    onDeleteClipboardItems,
    onCaptureScreenshot,
    onPasteFromSystem,
  }) => {
    const isOledVariant = theme.variant === 'dark-oled';
    const [shiftMode, setShiftMode] = useState<'lower' | 'once' | 'locked'>(() =>
      isOledVariant ? 'lower' : autoCaps ? 'once' : 'lower'
    );
    const isUpper = shiftMode !== 'lower';
    const isCapsLocked = shiftMode === 'locked';
    const [isSymMode, setIsSymMode] = useState(false);
    const [panelMode, setPanelMode] = useState<PanelMode>('keys');
    const [activeSessionId, setActiveSessionId] = useState<string>('smileys');
    const [recentEmojis, setRecentEmojis] = useState<string[]>([
      '😊',
      '❤️',
      '🔥',
      '✨',
      '👍',
      '😂',
      '😺',
      '🎉',
    ]);

    const lastSpaceTapRef = useRef<number>(0);
    const lastShiftTapRef = useRef<number>(0);
    const deleteHoldTimerRef = useRef<number | null>(null);
    const deleteRepeatTimerRef = useRef<number | null>(null);
    const deleteAccelTimerRef = useRef<number | null>(null);

    const [draggingIdx, setDraggingIdx] = useState<number | null>(null);
    const holdTimerRef = useRef<number | null>(null);
    const didDragRef = useRef(false);
    const toolbarRef = useRef<HTMLDivElement>(null);

    const effectiveShowNumbers = isOledVariant ? true : showNumberRow;
    const effectiveSpacebarLabel =
      isOledVariant && spacebarLabel === 'Français'
        ? 'Français (FR)'
        : spacebarLabel || 'espace';

    const hasBackgroundImage = Boolean(backgroundImage);
    const hasKeyImage = Boolean(keyImage);
    const alpha = Math.max(0.3, Math.min(1, styleConfig.keyOpacity / 100));
    const fontPreset = styleConfig.fontPreset ?? 'sans-math';

    const { regularKeyStyle, numberKeyStyle, actionKeyStyle, enterKeyStyle } =
      useMemo(() => {
        const borderStyle = styleConfig.keyBorder
          ? `1px solid ${
              theme.isDark || hasKeyImage
                ? 'rgba(255,255,255,0.22)'
                : 'rgba(0,0,0,0.14)'
            }`
          : undefined;

        const buildStyle = (
          isAction: boolean,
          useAccentFill: boolean,
          customHeight: number,
          customFontSize?: number
        ): React.CSSProperties => {
          if (hasKeyImage && !useAccentFill) {
            const overlayAlpha = isAction
              ? Math.max(0.32, 0.56 - (alpha - 0.5) * 0.25)
              : Math.max(0.15, 0.42 - (alpha - 0.5) * 0.3);
            return {
              '--keyly-key-overlay': `rgba(0,0,0,${overlayAlpha})`,
              color: '#FFFFFF',
              textShadow: '0 1px 2px rgba(0,0,0,0.7)',
              boxShadow: theme.keyLip,
              borderRadius: `${styleConfig.keyRadius}px`,
              border: borderStyle,
              height: `${customHeight}px`,
              ...(customFontSize
                ? {
                    fontSize: `${customFontSize}px`,
                    fontWeight: styleConfig.fontWeight,
                  }
                : {}),
            } as React.CSSProperties;
          }

          if (useAccentFill) {
            return {
              backgroundColor: hexToRgba(styleConfig.accentColor, alpha),
              color: '#FFFFFF',
              boxShadow: theme.keyLip,
              borderRadius: `${styleConfig.keyRadius}px`,
              border: borderStyle,
              height: `${customHeight}px`,
            };
          }

          const baseHex = isAction ? theme.actionKeyBg : theme.keyBg;
          const computedBg =
            alpha < 1 || hasBackgroundImage
              ? hexToRgba(
                  baseHex,
                  hasBackgroundImage ? Math.min(alpha, 0.86) : alpha
                )
              : baseHex;

          return {
            backgroundColor: computedBg,
            color: isAction ? theme.actionKeyText : theme.keyText,
            boxShadow: theme.keyLip,
            borderRadius: `${styleConfig.keyRadius}px`,
            border: borderStyle,
            height: `${customHeight}px`,
            ...(customFontSize
              ? {
                  fontSize: `${customFontSize}px`,
                  fontWeight: styleConfig.fontWeight,
                }
              : {}),
          };
        };

        return {
          regularKeyStyle: buildStyle(
            false,
            false,
            styleConfig.keyHeight,
            styleConfig.fontSize
          ),
          numberKeyStyle: buildStyle(
            false,
            false,
            Math.max(34, styleConfig.keyHeight - 4),
            Math.max(15, styleConfig.fontSize - 3)
          ),
          actionKeyStyle: buildStyle(true, false, styleConfig.keyHeight),
          enterKeyStyle: buildStyle(
            true,
            !hasKeyImage,
            styleConfig.keyHeight
          ),
        };
      }, [
        alpha,
        hasBackgroundImage,
        hasKeyImage,
        styleConfig.accentColor,
        styleConfig.fontSize,
        styleConfig.fontWeight,
        styleConfig.keyBorder,
        styleConfig.keyHeight,
        styleConfig.keyRadius,
        theme,
      ]);

    const suggestions = useMemo(() => {
      if (!styleConfig.showSuggestions) return [];
      const plain = normalizeToPlainAscii(currentText);
      const trimmed = plain.trimEnd();
      const parts = trimmed.split(/\s+/);
      const lastWord = plain.endsWith(' ')
        ? ''
        : (parts[parts.length - 1] ?? '').toLowerCase();
      if (!lastWord) {
        return ['Bonjour', 'Merci', 'Oui'];
      }
      const matches = FRENCH_DICTIONARY.filter(
        (word) => word.startsWith(lastWord) && word !== lastWord
      ).slice(0, 3);
      if (matches.length === 0) {
        return [lastWord, 'merci', 'd’accord'];
      }
      return matches;
    }, [currentText, styleConfig.showSuggestions]);

    const letterRows = isSymMode
      ? SYMBOL_ROWS
      : layout === 'keyly-qwerty'
      ? QWERTY_ROWS
      : AZERTY_ROWS;

    const commitCharacter = useCallback(
      (char: string) => {
        playKeyTick(soundEnabled);
        onInputChar(char);
        setShiftMode((prev) => {
          if (!isSymMode && prev === 'once') {
            return 'lower';
          }
          return prev;
        });
      },
      [isSymMode, onInputChar, soundEnabled]
    );

    const stopBackspaceRepeat = useCallback(() => {
      if (deleteHoldTimerRef.current !== null) {
        window.clearTimeout(deleteHoldTimerRef.current);
        deleteHoldTimerRef.current = null;
      }
      if (deleteRepeatTimerRef.current !== null) {
        window.clearInterval(deleteRepeatTimerRef.current);
        deleteRepeatTimerRef.current = null;
      }
      if (deleteAccelTimerRef.current !== null) {
        window.clearTimeout(deleteAccelTimerRef.current);
        deleteAccelTimerRef.current = null;
      }
    }, []);

    const startBackspaceRepeat = useCallback(
      (e: React.PointerEvent<HTMLButtonElement>) => {
        e.preventDefault();
        stopBackspaceRepeat();
        try {
          e.currentTarget.setPointerCapture(e.pointerId);
        } catch {
          // Ignore capture restriction
        }
        playKeyTick(soundEnabled);
        onBackspace();

        deleteHoldTimerRef.current = window.setTimeout(() => {
          deleteRepeatTimerRef.current = window.setInterval(() => {
            playKeyTick(soundEnabled);
            onBackspace();
          }, 45);

          deleteAccelTimerRef.current = window.setTimeout(() => {
            if (deleteRepeatTimerRef.current !== null) {
              window.clearInterval(deleteRepeatTimerRef.current);
            }
            deleteRepeatTimerRef.current = window.setInterval(() => {
              onBackspace();
            }, 26);
          }, 950);
        }, 260);
      },
      [onBackspace, soundEnabled, stopBackspaceRepeat]
    );

    useEffect(() => {
      return () => {
        stopBackspaceRepeat();
      };
    }, [stopBackspaceRepeat]);

    const prevTextLenRef = useRef<number>(currentText.length);

    useEffect(() => {
      const prevLen = prevTextLenRef.current;
      const nextLen = currentText.length;
      prevTextLenRef.current = nextLen;
      if (autoCaps && !isOledVariant && prevLen > 0 && nextLen === 0) {
        setShiftMode((prev) => (prev === 'lower' ? 'once' : prev));
      } else if (!autoCaps && shiftMode === 'once') {
        setShiftMode('lower');
      }
    }, [autoCaps, currentText.length, isOledVariant, shiftMode]);

    const handleShiftPress = (e: React.PointerEvent<HTMLButtonElement>) => {
      e.preventDefault();
      playKeyTick(soundEnabled);
      const now = Date.now();
      const isDoubleTap = now - lastShiftTapRef.current < 320;
      lastShiftTapRef.current = now;

      setShiftMode((prev) => {
        if (isDoubleTap && prev !== 'locked') {
          return 'locked';
        }
        return prev === 'lower' ? 'once' : 'lower';
      });
    };

    const handleSpacePress = () => {
      const now = Date.now();
      if (
        styleConfig.doubleSpacePeriod &&
        onDoubleSpacePeriod &&
        now - lastSpaceTapRef.current < 290 &&
        currentText.endsWith(' ') &&
        !currentText.endsWith('. ')
      ) {
        lastSpaceTapRef.current = 0;
        playKeyTick(soundEnabled);
        onDoubleSpacePeriod();
        if (autoCaps && !isOledVariant && shiftMode === 'lower') {
          setShiftMode('once');
        }
        return;
      }
      lastSpaceTapRef.current = now;
      commitCharacter(' ');
    };

    const handleSymbolTap = (id: FlexSymbolId) => {
      playKeyTick(soundEnabled);
      const meta = FLEX_SYMBOLS.find((s) => s.id === id);
      if (!meta) return;
      if (meta.type === 'emoji-toggle') {
        setPanelMode((prev) => (prev === 'emoji' ? 'keys' : 'emoji'));
        setIsSymMode(false);
        return;
      }
      if (meta.type === 'kaomoji-toggle') {
        setPanelMode((prev) => (prev === 'kaomoji' ? 'keys' : 'kaomoji'));
        setIsSymMode(false);
        return;
      }
      if (meta.type === 'clipboard-toggle') {
        setPanelMode((prev) => (prev === 'clipboard' ? 'keys' : 'clipboard'));
        setIsSymMode(false);
        return;
      }
      if (meta.type === 'translate-toggle') {
        setPanelMode('keys');
        onToggleTranslate?.(!translateOpen);
        return;
      }
      if (meta.type === 'braille-toggle') {
        setPanelMode((prev) => (prev === 'braille' ? 'keys' : 'braille'));
        setIsSymMode(false);
        return;
      }
      if (meta.type === 'send') {
        onSend();
        return;
      }
      onInputChar(meta.actionText);
    };

    const clearHoldTimer = () => {
      if (holdTimerRef.current !== null) {
        window.clearTimeout(holdTimerRef.current);
        holdTimerRef.current = null;
      }
    };

    const handleIconPointerDown = (
      idx: number,
      e: React.PointerEvent<HTMLButtonElement>
    ) => {
      didDragRef.current = false;
      clearHoldTimer();
      const targetEl = e.currentTarget;
      const pointerId = e.pointerId;

      holdTimerRef.current = window.setTimeout(() => {
        didDragRef.current = true;
        setDraggingIdx(idx);
        playKeyTick(soundEnabled);
        try {
          targetEl.setPointerCapture(pointerId);
        } catch {
          // Ignore capture failure
        }
      }, 230);
    };

    const handleIconPointerMove = (
      e: React.PointerEvent<HTMLButtonElement>
    ) => {
      if (draggingIdx === null || !toolbarRef.current || !onReorderSymbols)
        return;
      const rect = toolbarRef.current.getBoundingClientRect();
      const relX = Math.max(0, Math.min(rect.width - 1, e.clientX - rect.left));
      const slotWidth = rect.width / topSymbols.length;
      const targetIdx = Math.max(
        0,
        Math.min(topSymbols.length - 1, Math.floor(relX / slotWidth))
      );

      if (targetIdx !== draggingIdx) {
        const next = [...topSymbols];
        const [moved] = next.splice(draggingIdx, 1);
        next.splice(targetIdx, 0, moved);
        onReorderSymbols(next);
        setDraggingIdx(targetIdx);
        playKeyTick(soundEnabled);
      }
    };

    const handleIconPointerEnd = () => {
      clearHoldTimer();
      if (draggingIdx !== null) {
        setDraggingIdx(null);
      }
    };

    const handlePickEmoji = (emoji: string) => {
      playKeyTick(soundEnabled);
      onInputChar(emoji);
      setRecentEmojis((prev) =>
        [emoji, ...prev.filter((item) => item !== emoji)].slice(0, 16)
      );
    };

    const sessionTabs = [
      { id: 'recents', label: 'Récents', icon: Clock },
      { id: 'smileys', label: 'Émoticônes', icon: Smile },
      { id: 'animals', label: 'Animaux', icon: Cat },
      { id: 'food', label: 'Nourriture', icon: Apple },
      { id: 'activities', label: 'Activités', icon: Trophy },
      { id: 'travel', label: 'Voyage', icon: Car },
      { id: 'hearts', label: 'Cœurs', icon: Heart },
      { id: 'symbols', label: 'Symboles', icon: Sparkles },
    ];

    const currentSession = useMemo(() => {
      if (activeSessionId === 'recents') {
        return {
          id: 'recents',
          label: 'Récents',
          emojis: recentEmojis,
        };
      }
      return (
        EMOJI_SESSIONS.find((s) => s.id === activeSessionId) ?? EMOJI_SESSIONS[0]
      );
    }, [activeSessionId, recentEmojis]);

    const innerHeaderRadius = Math.max(0, styleConfig.boardRadius - 1);
    const accentDotColor = hasKeyImage ? '#FFFFFF' : theme.keyText;

    return (
      <div
        className={`keyly-keyboard-font w-full border select-none relative overflow-visible ${
          isOledVariant ? '' : 'px-1.5 pt-2 pb-2 sm:px-2.5 sm:pt-2.5 sm:pb-2.5'
        }`}
        style={
          {
            backgroundColor: theme.trayBg,
            borderColor: theme.trayBorder,
            borderRadius: `${styleConfig.boardRadius}px`,
            ...(hasKeyImage && keyImage
              ? { '--keyly-key-url': `url("${keyImage}")` }
              : {}),
            ...(hasBackgroundImage && backgroundImage
              ? {
                  backgroundImage: `linear-gradient(${
                    isOledVariant || theme.isDark
                      ? 'rgba(0,0,0,0.34), rgba(0,0,0,0.34)'
                      : 'rgba(255,255,255,0.18), rgba(255,255,255,0.18)'
                  }), url("${backgroundImage}")`,
                  backgroundSize: 'cover',
                  backgroundPosition: 'center',
                }
              : {}),
          } as React.CSSProperties
        }
      >
        {/* Top Toolbar featuring Flex Solid Icons (hold & drag to reorder) */}
        <div
          ref={toolbarRef}
          className={`flex items-center justify-between touch-none ${
            isOledVariant
              ? hasBackgroundImage
                ? 'bg-black/45 px-3 py-2.5 mb-2'
                : 'bg-[#1D1D1F] px-3 py-2.5 mb-2'
              : 'px-2 pb-2'
          }`}
          style={
            isOledVariant
              ? {
                  borderTopLeftRadius: `${innerHeaderRadius}px`,
                  borderTopRightRadius: `${innerHeaderRadius}px`,
                }
              : undefined
          }
        >
          {topSymbols.map((symId, idx) => {
            const meta = FLEX_SYMBOLS.find((s) => s.id === symId);
            const isEmojiBtnActive =
              meta?.type === 'emoji-toggle' && panelMode === 'emoji';
            const isClipboardBtnActive =
              meta?.type === 'clipboard-toggle' && panelMode === 'clipboard';
            const isKaomojiBtnActive =
              meta?.type === 'kaomoji-toggle' && panelMode === 'kaomoji';
            const isTranslateBtnActive =
              meta?.type === 'translate-toggle' &&
              translateOpen &&
              panelMode === 'keys';
            const isBrailleBtnActive =
              meta?.type === 'braille-toggle' && panelMode === 'braille';
            const isActive =
              isEmojiBtnActive ||
              isClipboardBtnActive ||
              isKaomojiBtnActive ||
              isTranslateBtnActive ||
              isBrailleBtnActive;
            const isBeingDragged = draggingIdx === idx;

            return (
              <button
                key={`${symId}-${idx}`}
                type="button"
                onPointerDown={(e) => handleIconPointerDown(idx, e)}
                onPointerMove={handleIconPointerMove}
                onPointerUp={handleIconPointerEnd}
                onPointerCancel={handleIconPointerEnd}
                onClick={() => {
                  if (didDragRef.current) {
                    didDragRef.current = false;
                    return;
                  }
                  handleSymbolTap(symId);
                }}
                title={`${meta?.label ?? symId} (maintenir pour déplacer)`}
                aria-label={meta?.label ?? symId}
                aria-pressed={isActive || undefined}
                className={`flex items-center justify-center cursor-pointer ${
                  isOledVariant
                    ? 'w-9 h-9 rounded-full'
                    : 'min-w-[38px] min-h-[34px] rounded-lg'
                } ${isBeingDragged ? 'scale-115 z-10' : 'active:scale-90'}`}
                style={{
                  color:
                    hasBackgroundImage && !isOledVariant
                      ? '#FFFFFF'
                      : isOledVariant && isActive
                      ? '#FFFFFF'
                      : theme.toolbarIconColor,
                  boxShadow: isBeingDragged
                    ? `0 0 0 2px ${styleConfig.accentColor}`
                    : undefined,
                  backgroundColor: isBeingDragged
                    ? styleConfig.accentColor
                    : isOledVariant
                    ? isActive
                      ? styleConfig.accentColor
                      : '#3A3A3D'
                    : isActive
                    ? theme.isDark || hasBackgroundImage
                      ? 'rgba(255,255,255,0.22)'
                      : 'rgba(0,0,0,0.09)'
                    : hasBackgroundImage
                    ? 'rgba(0,0,0,0.28)'
                    : 'transparent',
                }}
              >
                <FlexSolidIcon
                  id={symId}
                  className={isOledVariant ? 'w-[18px] h-[18px]' : 'w-[21px] h-[21px]'}
                />
              </button>
            );
          })}
        </div>

        {/* Live Translate Strip (opened by Translate icon or long-pressing a message) */}
        {translateOpen && panelMode === 'keys' && (
          <div className={isOledVariant ? 'px-1.5' : 'px-0.5'}>
            <KeyboardTranslateBar
              theme={theme}
              accentColor={styleConfig.accentColor}
              sourceLang={translateSourceLang}
              targetLang={translateTargetLang}
              currentText={currentText}
              replyContext={replyContext}
              onChangeSourceLang={(lang) => onChangeTranslateSourceLang?.(lang)}
              onChangeTargetLang={(lang) => onChangeTranslateTargetLang?.(lang)}
              onApplyTranslation={(txt) => onApplyTranslation?.(txt)}
              onSendTranslation={(txt) => onSendTranslation?.(txt)}
              onClearReplyContext={() => onClearReplyContext?.()}
              onClose={() => onToggleTranslate?.(false)}
            />
          </div>
        )}

        {/* Optional Predictive Suggestions Strip */}
        {styleConfig.showSuggestions && panelMode === 'keys' && (
          <div
            className={`flex items-center justify-around gap-1 pb-2 ${
              isOledVariant ? 'px-2' : 'px-1'
            }`}
          >
            {suggestions.map((word, idx) => (
              <button
                key={`${word}-${idx}`}
                type="button"
                onPointerDown={(e) => {
                  e.preventDefault();
                  playKeyTick(soundEnabled);
                  if (onReplaceLastWord) {
                    onReplaceLastWord(word);
                  } else {
                    onInputChar(`${word} `);
                  }
                }}
                className="flex-1 h-7 rounded-lg text-[13px] font-medium truncate px-2 active:opacity-65 cursor-pointer"
                style={{
                  color: hasBackgroundImage ? '#FFFFFF' : theme.keyText,
                  backgroundColor: hasBackgroundImage
                    ? 'rgba(0,0,0,0.25)'
                    : theme.isDark
                    ? 'rgba(255,255,255,0.08)'
                    : 'rgba(0,0,0,0.05)',
                }}
              >
                {word}
              </button>
            ))}
          </div>
        )}

        <div className={isOledVariant ? 'px-1.5 pb-2 sm:px-2 sm:pb-2.5' : ''}>
          {panelMode === 'braille' ? (
            <div className="animate-panel-enter">
              <KeyboardBrailleView
                theme={theme}
                accentColor={styleConfig.accentColor}
                onSelectBraille={(art) => {
                  playKeyTick(soundEnabled);
                  onInputChar(art);
                }}
                onSendBraille={(art) => {
                  playKeyTick(soundEnabled);
                  onSendBraille?.(art);
                }}
                onCopyBraille={(art) => {
                  playKeyTick(soundEnabled);
                  onCopyBraille?.(art);
                }}
                onBackToKeys={() => {
                  playKeyTick(soundEnabled);
                  setPanelMode('keys');
                }}
                onBackspace={() => {
                  playKeyTick(soundEnabled);
                  onBackspace();
                }}
              />
            </div>
          ) : panelMode === 'kaomoji' ? (
            <div className="animate-panel-enter">
              <KeyboardKaomojiView
                theme={theme}
                onSelectKaomoji={(face) => {
                  playKeyTick(soundEnabled);
                  onInputChar(face);
                }}
                onBackToKeys={() => {
                  playKeyTick(soundEnabled);
                  setPanelMode('keys');
                }}
                onBackspace={() => {
                  playKeyTick(soundEnabled);
                  onBackspace();
                }}
              />
            </div>
          ) : panelMode === 'clipboard' ? (
            <div className="animate-panel-enter">
              <KeyboardClipboardView
                theme={theme}
                items={clipboardItems}
                onPasteItem={(item) => {
                  playKeyTick(soundEnabled);
                  onPasteClipboardItem(item);
                }}
                onTranslateText={onTranslateClipboardText}
                onTogglePinItems={onTogglePinClipboardItems}
                onDeleteItems={onDeleteClipboardItems}
                onCaptureScreenshot={onCaptureScreenshot}
                onPasteFromSystem={onPasteFromSystem}
                onBackToKeys={() => {
                  playKeyTick(soundEnabled);
                  setPanelMode('keys');
                }}
              />
            </div>
          ) : panelMode === 'emoji' ? (
            <div className="flex flex-col animate-panel-enter">
              <div className="flex items-center justify-between gap-0.5 px-0.5 pb-2">
                {sessionTabs.map((tab) => {
                  const Icon = tab.icon;
                  const active = activeSessionId === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      aria-label={tab.label}
                      title={tab.label}
                      onClick={() => {
                        playKeyTick(soundEnabled);
                        setActiveSessionId(tab.id);
                      }}
                      className="flex-1 h-8 rounded-full flex items-center justify-center cursor-pointer active:scale-90"
                      style={{
                        backgroundColor: active
                          ? theme.isDark
                            ? 'rgba(255,255,255,0.18)'
                            : '#FFFFFF'
                          : 'transparent',
                        color: active ? theme.keyText : theme.spacebarText,
                      }}
                    >
                      <Icon
                        className="w-[16px] h-[16px]"
                        style={
                          tab.id === 'hearts' && active
                            ? { color: '#FF2D55', fill: '#FF2D55' }
                            : undefined
                        }
                      />
                    </button>
                  );
                })}
              </div>

              <div className="px-2 pb-1">
                <span
                  className="text-[11px] font-semibold tracking-tight"
                  style={{ color: theme.spacebarText }}
                >
                  {currentSession.label}
                </span>
              </div>

              <div className="h-[172px] overflow-y-auto px-1">
                {currentSession.id === 'symbols' ? (
                  <div className="flex flex-wrap gap-1.5 pb-1">
                    {currentSession.emojis.map((sym, index) => (
                      <button
                        key={`${sym}-${index}`}
                        type="button"
                        onClick={() => handlePickEmoji(sym)}
                        className={`keyly-key-btn keyly-keyboard-font min-w-[38px] px-2.5 h-9 text-[15px] leading-none flex items-center justify-center cursor-pointer ${
                          hasKeyImage ? 'keyly-key-image' : ''
                        }`}
                        style={{ ...regularKeyStyle, height: '36px' }}
                      >
                        {sym}
                      </button>
                    ))}
                  </div>
                ) : (
                  <div className="grid grid-cols-8 gap-1">
                    {currentSession.emojis.map((emoji, index) => (
                      <button
                        key={`${emoji}-${index}`}
                        type="button"
                        onClick={() => handlePickEmoji(emoji)}
                        className="h-10 rounded-lg text-[24px] leading-none flex items-center justify-center active:scale-90 cursor-pointer"
                      >
                        {emoji}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              <div className="flex items-center justify-between gap-2 pt-2 px-0.5">
                <button
                  type="button"
                  onClick={() => {
                    playKeyTick(soundEnabled);
                    setPanelMode('keys');
                  }}
                  className={`keyly-key-btn h-9 px-4 text-[13px] font-semibold flex items-center justify-center cursor-pointer ${
                    hasKeyImage ? 'keyly-key-image' : ''
                  }`}
                  style={{ ...actionKeyStyle, height: '36px' }}
                >
                  ABC
                </button>

                <button
                  type="button"
                  aria-label="Effacer"
                  onPointerDown={startBackspaceRepeat}
                  onPointerUp={stopBackspaceRepeat}
                  onPointerCancel={stopBackspaceRepeat}
                  onLostPointerCapture={stopBackspaceRepeat}
                  className={`keyly-key-btn h-9 px-4 flex items-center justify-center cursor-pointer ${
                    hasKeyImage ? 'keyly-key-image' : ''
                  }`}
                  style={{ ...actionKeyStyle, height: '36px' }}
                >
                  <Delete className="w-[17px] h-[17px]" />
                </button>
              </div>
            </div>
          ) : (
            <div>
              {effectiveShowNumbers && !isSymMode && (
                <div
                  className="flex items-center justify-center mb-[8px]"
                  style={{ gap: `${Math.max(3, styleConfig.keyGap - 1)}px` }}
                >
                  {NUMBER_ROW.map((num) => {
                    const numGlyph = convertCharToFont(num, fontPreset);
                    return (
                      <button
                        key={num}
                        type="button"
                        onPointerDown={(e) => {
                          e.preventDefault();
                          commitCharacter(numGlyph);
                        }}
                        className={`keyly-key-btn keyly-keyboard-font flex-1 flex items-center justify-center cursor-pointer ${
                          hasKeyImage ? 'keyly-key-image' : ''
                        }`}
                        style={numberKeyStyle}
                      >
                        {numGlyph}
                      </button>
                    );
                  })}
                </div>
              )}

              <div
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  gap: `${styleConfig.keyGap + 2}px`,
                }}
              >
                {letterRows.map((row, rowIndex) => (
                  <div
                    key={rowIndex}
                    className={`flex items-center justify-center ${
                      rowIndex === 1 && row.length === 9 ? 'px-[5%]' : ''
                    }`}
                    style={{ gap: `${styleConfig.keyGap}px` }}
                  >
                    {rowIndex === 2 && (
                      <button
                        type="button"
                        aria-label="Majuscule"
                        aria-pressed={isUpper}
                        onPointerDown={handleShiftPress}
                        className={`keyly-key-btn relative w-[13%] min-w-[42px] flex items-center justify-center cursor-pointer ${
                          hasKeyImage ? 'keyly-key-image' : ''
                        }`}
                        style={
                          isUpper && !isSymMode
                            ? { ...regularKeyStyle, fontSize: undefined }
                            : actionKeyStyle
                        }
                      >
                        <ArrowUp
                          className={`w-[19px] h-[19px] ${
                            isCapsLocked ? 'stroke-[2.8]' : 'stroke-[2.2]'
                          }`}
                        />
                        {isCapsLocked && !isSymMode && (
                          <span
                            className="absolute bottom-1.5 w-3 h-[2px] rounded-full"
                            style={{ backgroundColor: styleConfig.accentColor }}
                            aria-hidden="true"
                          />
                        )}
                      </button>
                    )}

                    {row.map((char, colIdx) => (
                      <LetterKeyButton
                        key={char}
                        rawChar={char}
                        colIdx={colIdx}
                        rowLength={row.length}
                        isSymMode={isSymMode}
                        isUpper={isUpper}
                        fontPreset={fontPreset}
                        showKeyPopup={styleConfig.showKeyPopup}
                        accentColor={styleConfig.accentColor}
                        isDarkTheme={Boolean(theme.isDark)}
                        hasKeyImage={hasKeyImage}
                        accentDotColor={accentDotColor}
                        keyStyle={regularKeyStyle}
                        soundEnabled={soundEnabled}
                        onCommit={commitCharacter}
                      />
                    ))}

                    {rowIndex === 2 && (
                      <button
                        type="button"
                        aria-label="Effacer"
                        onPointerDown={startBackspaceRepeat}
                        onPointerUp={stopBackspaceRepeat}
                        onPointerCancel={stopBackspaceRepeat}
                        onLostPointerCapture={stopBackspaceRepeat}
                        className={`keyly-key-btn w-[13%] min-w-[42px] flex items-center justify-center cursor-pointer ${
                          hasKeyImage ? 'keyly-key-image' : ''
                        }`}
                        style={actionKeyStyle}
                      >
                        <Delete className="w-[19px] h-[19px] stroke-[1.9]" />
                      </button>
                    )}
                  </div>
                ))}

                {/* Bottom Utility Row */}
                <div
                  className="flex items-center"
                  style={{ gap: `${styleConfig.keyGap}px` }}
                >
                  <button
                    type="button"
                    onPointerDown={(e) => {
                      e.preventDefault();
                      playKeyTick(soundEnabled);
                      setIsSymMode((prev) => !prev);
                    }}
                    className={`keyly-key-btn keyly-keyboard-font w-[14%] min-w-[46px] text-[15px] font-medium flex items-center justify-center cursor-pointer ${
                      hasKeyImage ? 'keyly-key-image' : ''
                    }`}
                    style={actionKeyStyle}
                  >
                    {isSymMode
                      ? 'ABC'
                      : isOledVariant
                      ? '!#1'
                      : convertCharToFont('1', fontPreset) +
                        convertCharToFont('2', fontPreset) +
                        convertCharToFont('3', fontPreset)}
                  </button>

                  {isOledVariant ? (
                    <button
                      type="button"
                      onPointerDown={(e) => {
                        e.preventDefault();
                        commitCharacter(',');
                      }}
                      className={`keyly-key-btn w-[10%] min-w-[34px] text-[20px] font-medium flex items-center justify-center cursor-pointer ${
                        hasKeyImage ? 'keyly-key-image' : ''
                      }`}
                      style={actionKeyStyle}
                    >
                      ,
                    </button>
                  ) : (
                    <button
                      type="button"
                      aria-label="Ouvrir les émojis"
                      onPointerDown={(e) => {
                        e.preventDefault();
                        playKeyTick(soundEnabled);
                        setPanelMode('emoji');
                        setIsSymMode(false);
                      }}
                      className={`keyly-key-btn w-[11%] min-w-[36px] flex items-center justify-center cursor-pointer ${
                        hasKeyImage ? 'keyly-key-image' : ''
                      }`}
                      style={actionKeyStyle}
                    >
                      <Smile className="w-[19px] h-[19px] stroke-[1.8]" />
                    </button>
                  )}

                  <button
                    type="button"
                    onPointerDown={(e) => {
                      e.preventDefault();
                      handleSpacePress();
                    }}
                    onDoubleClick={onSwitchLayout}
                    className={`keyly-key-btn flex-1 flex items-center justify-center cursor-pointer truncate px-2 text-[14px] ${
                      hasKeyImage ? 'keyly-key-image' : ''
                    }`}
                    style={{
                      ...regularKeyStyle,
                      fontSize: '14px',
                      ...(hasKeyImage || hasBackgroundImage
                        ? {}
                        : { color: theme.spacebarText }),
                    }}
                  >
                    {effectiveSpacebarLabel}
                  </button>

                  <button
                    type="button"
                    onPointerDown={(e) => {
                      e.preventDefault();
                      commitCharacter('.');
                    }}
                    className={`keyly-key-btn w-[10%] min-w-[34px] text-[19px] font-medium flex items-center justify-center cursor-pointer ${
                      hasKeyImage ? 'keyly-key-image' : ''
                    }`}
                    style={actionKeyStyle}
                  >
                    .
                  </button>

                  <button
                    type="button"
                    aria-label="Retour"
                    onPointerDown={(e) => {
                      e.preventDefault();
                      playKeyTick(soundEnabled);
                      onSend();
                      if (autoCaps && !isOledVariant) {
                        setShiftMode('once');
                      }
                    }}
                    className={`keyly-key-btn w-[16%] min-w-[50px] flex items-center justify-center cursor-pointer ${
                      hasKeyImage ? 'keyly-key-image' : ''
                    }`}
                    style={enterKeyStyle}
                  >
                    <CornerDownLeft className="w-[19px] h-[19px] stroke-[2]" />
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    );
  }
);

InteractiveKeyboard.displayName = 'InteractiveKeyboard';
