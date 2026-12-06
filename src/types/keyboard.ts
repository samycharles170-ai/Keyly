export type KeyboardFontPreset = 'sans-math' | 'standard';

export interface KeyboardStyleConfig {
  boardRadius: number; // 0 to 32 px
  keyRadius: number; // 0 to 22 px
  keyHeight: number; // 34 to 52 px
  keyGap: number; // 2 to 10 px
  keyOpacity: number; // 35 to 100 %
  keyBorder: boolean;
  fontWeight: 400 | 500 | 700;
  fontSize: number; // 16 to 24 px
  fontPreset: KeyboardFontPreset;
  showKeyPopup: boolean;
  showSuggestions: boolean;
  doubleSpacePeriod: boolean;
  accentColor: string;
}

export const DEFAULT_KEYBOARD_STYLE: KeyboardStyleConfig = {
  boardRadius: 18,
  keyRadius: 6,
  keyHeight: 42,
  keyGap: 6,
  keyOpacity: 100,
  keyBorder: false,
  fontWeight: 400,
  fontSize: 21,
  fontPreset: 'sans-math',
  showKeyPopup: true,
  showSuggestions: false,
  doubleSpacePeriod: true,
  accentColor: '#007AFF',
};

export const ACCENT_PRESETS: { name: string; color: string }[] = [
  { name: 'Bleu Apple', color: '#007AFF' },
  { name: 'Noir Pur', color: '#111111' },
  { name: 'Rose', color: '#FF2D55' },
  { name: 'Violet', color: '#AF52DE' },
  { name: 'Vert', color: '#34C759' },
  { name: 'Orange', color: '#FF9500' },
];
