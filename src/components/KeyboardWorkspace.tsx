import React, { memo, useCallback, useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowUp,
  Camera,
  Check,
  ChevronDown,
  Copy,
  ImagePlus,
  Languages,
  Palette,
  Reply,
  RotateCcw,
  SlidersHorizontal,
  Trash2,
} from 'lucide-react';
import {
  ACCENT_PRESETS,
  DEFAULT_KEYBOARD_STYLE,
  type KeyboardStyleConfig,
} from '../types/keyboard';
import { registerAndroidAppListeners } from '../native/capacitorAndroid';
import {
  loadSavedKeyboardConfig,
  syncNativeKeyboardConfig,
} from '../native/systemKeyboardBridge';
import { translateText } from '../services/translateService';
import { isBrailleArt } from '../utils/brailleArt';
import { convertTextToFont, popLastGrapheme } from '../utils/keyboardFonts';
import {
  DEFAULT_TOP_SYMBOLS,
  FLEX_SYMBOLS,
  FlexSolidIcon,
  type FlexSymbolId,
} from './FlexSolidIcons';
import {
  InteractiveKeyboard,
  KEYBOARD_THEMES,
  type KeyboardThemeId,
  type KeyboardThemePreset,
} from './InteractiveKeyboard';
import type { ClipboardItem } from './KeyboardClipboardView';
import type { KeyboardLayoutId } from './KeyboardSheets';
import type { ActiveReplyContext } from './KeyboardTranslateBar';
import { PWAInstallButton } from './PWAInstallButton';

interface KeyboardWorkspaceProps {
  layout: KeyboardLayoutId;
  soundEnabled: boolean;
  onChangeLayout: (layout: KeyboardLayoutId) => void;
  onChangeSound: (enabled: boolean) => void;
  onBackToSetup: () => void;
}

interface ChatMessage {
  id: string;
  sender: 'them' | 'me';
  text: string;
  translated?: string;
  translating?: boolean;
}

type WorkspaceTab = 'theme' | 'configure';
type CustomizerSubTab = 'images' | 'borders' | 'style';

function formatNow(): string {
  const now = new Date();
  return now.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
}

function createScreenshotDataUrl(textPreview: string): string {
  const canvas = document.createElement('canvas');
  canvas.width = 440;
  canvas.height = 240;
  const ctx = canvas.getContext('2d');
  if (!ctx) return '';

  ctx.fillStyle = '#F2F2F7';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, canvas.width, 52);
  ctx.fillStyle = '#111111';
  ctx.font = '600 17px -apple-system, BlinkMacSystemFont, sans-serif';
  ctx.fillText('Messages', 24, 33);

  const display = (textPreview.trim() || 'Capture d’écran Keyly').slice(0, 34);
  ctx.fillStyle = '#007AFF';
  ctx.beginPath();
  ctx.roundRect(100, 88, 310, 56, 20);
  ctx.fill();

  ctx.fillStyle = '#FFFFFF';
  ctx.font = '500 16px -apple-system, BlinkMacSystemFont, sans-serif';
  ctx.fillText(display, 120, 122);

  ctx.fillStyle = '#8E8E93';
  ctx.font = '400 12px -apple-system, BlinkMacSystemFont, sans-serif';
  ctx.fillText(`Capture · ${formatNow()}`, 24, 212);

  return canvas.toDataURL('image/png');
}

function resizeImportedImage(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const objectUrl = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      const maxDim = 860;
      const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
      const width = Math.max(1, Math.round(img.width * scale));
      const height = Math.max(1, Math.round(img.height * scale));
      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.drawImage(img, 0, 0, width, height);
        const dataUrl = canvas.toDataURL('image/jpeg', 0.82);
        URL.revokeObjectURL(objectUrl);
        resolve(dataUrl);
      } else {
        URL.revokeObjectURL(objectUrl);
        reject(new Error('Canvas unavailable'));
      }
    };
    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error('Image load error'));
    };
    img.src = objectUrl;
  });
}

const PRESET_KEY_IMAGES: { id: string; label: string; url: string }[] = [
  {
    id: 'sunset',
    label: 'Crépuscule',
    url: `data:image/svg+xml;utf8,${encodeURIComponent(
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 260"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#FF7E5F"/><stop offset="50%" stop-color="#FEB47B"/><stop offset="100%" stop-color="#6A82FB"/></linearGradient></defs><rect width="400" height="260" fill="url(#g)"/><circle cx="310" cy="70" r="55" fill="#FFF3D6" fill-opacity="0.35"/></svg>`
    )}`,
  },
  {
    id: 'ocean',
    label: 'Océan',
    url: `data:image/svg+xml;utf8,${encodeURIComponent(
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 260"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#0F2027"/><stop offset="50%" stop-color="#203A43"/><stop offset="100%" stop-color="#2C5364"/></linearGradient></defs><rect width="400" height="260" fill="url(#g)"/><path d="M0 170 Q100 130 200 170 T400 170 L400 260 L0 260 Z" fill="#4CA1AF" fill-opacity="0.3"/></svg>`
    )}`,
  },
  {
    id: 'sakura',
    label: 'Fleur',
    url: `data:image/svg+xml;utf8,${encodeURIComponent(
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 260"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#FAD0C4"/><stop offset="100%" stop-color="#FFD1FF"/></linearGradient></defs><rect width="400" height="260" fill="url(#g)"/><circle cx="90" cy="80" r="42" fill="#FFFFFF" fill-opacity="0.4"/><circle cx="290" cy="180" r="64" fill="#FFFFFF" fill-opacity="0.3"/></svg>`
    )}`,
  },
];

interface ThemeModelsGalleryProps {
  selectedThemeId: KeyboardThemeId;
  topSymbols: FlexSymbolId[];
  boardRadius: number;
  keyRadius: number;
  onSelectTheme: (id: KeyboardThemeId) => void;
}

const ThemeModelsGallery = memo<ThemeModelsGalleryProps>(
  ({ selectedThemeId, topSymbols, boardRadius, keyRadius, onSelectTheme }) => (
    <section className="lg:col-span-5">
      <div className="flex items-baseline justify-between mb-3">
        <h2 className="text-sm font-semibold text-[#111111]">Modèles de clavier</h2>
        <span className="text-xs text-[#8E8E93] tabular-nums">
          {KEYBOARD_THEMES.length} styles
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-2.5">
        {KEYBOARD_THEMES.map((theme) => {
          const isActive = theme.id === selectedThemeId;
          return (
            <button
              key={theme.id}
              type="button"
              onClick={() => onSelectTheme(theme.id)}
              className={`w-full text-left rounded-2xl p-3 border cursor-pointer ${
                isActive
                  ? 'border-[#007AFF] bg-white'
                  : 'border-[#E5E5EA] bg-white hover:border-[#C7C7CC]'
              }`}
            >
              <div
                className="w-full overflow-hidden mb-2 border"
                style={{
                  backgroundColor: theme.trayBg,
                  borderColor: theme.trayBorder,
                  borderRadius: `${Math.min(16, Math.max(6, boardRadius))}px`,
                }}
              >
                <div
                  className={`flex items-center justify-between ${
                    theme.variant === 'dark-oled'
                      ? 'bg-[#1D1D1F] px-2 py-1.5 mb-1.5'
                      : 'px-2.5 pt-2 pb-1.5'
                  }`}
                >
                  {topSymbols.slice(0, 6).map((sym) => (
                    <span
                      key={sym}
                      className={
                        theme.variant === 'dark-oled'
                          ? 'w-4 h-4 rounded-full bg-[#3A3A3D] flex items-center justify-center'
                          : ''
                      }
                      style={{ color: theme.toolbarIconColor }}
                    >
                      <FlexSolidIcon id={sym} className="w-2.5 h-2.5" />
                    </span>
                  ))}
                </div>
                <div className="space-y-1 px-2 pb-2">
                  {theme.variant === 'dark-oled' && (
                    <div className="grid grid-cols-10 gap-1">
                      {Array.from({ length: 10 }).map((_, idx) => (
                        <div
                          key={`num-${idx}`}
                          className="h-2.5"
                          style={{
                            backgroundColor: theme.keyBg,
                            borderRadius: `${Math.min(6, keyRadius)}px`,
                          }}
                        />
                      ))}
                    </div>
                  )}
                  <div className="grid grid-cols-10 gap-1">
                    {Array.from({ length: 10 }).map((_, idx) => (
                      <div
                        key={idx}
                        className="h-3"
                        style={{
                          backgroundColor: theme.keyBg,
                          boxShadow: theme.keyLip,
                          borderRadius: `${Math.min(6, keyRadius)}px`,
                        }}
                      />
                    ))}
                  </div>
                  <div className="grid grid-cols-9 gap-1 px-2">
                    {Array.from({ length: 9 }).map((_, idx) => (
                      <div
                        key={idx}
                        className="h-3"
                        style={{
                          backgroundColor: theme.keyBg,
                          boxShadow: theme.keyLip,
                          borderRadius: `${Math.min(6, keyRadius)}px`,
                        }}
                      />
                    ))}
                  </div>
                  <div className="flex items-center gap-1">
                    <div
                      className="h-3 w-6"
                      style={{
                        backgroundColor: theme.actionKeyBg,
                        borderRadius: `${Math.min(6, keyRadius)}px`,
                      }}
                    />
                    <div
                      className="h-3 flex-1"
                      style={{
                        backgroundColor: theme.keyBg,
                        boxShadow: theme.keyLip,
                        borderRadius: `${Math.min(6, keyRadius)}px`,
                      }}
                    />
                    <div
                      className="h-3 w-7"
                      style={{
                        backgroundColor: theme.actionKeyBg,
                        borderRadius: `${Math.min(6, keyRadius)}px`,
                      }}
                    />
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between gap-2 px-0.5">
                <div className="min-w-0">
                  <div className="text-sm font-semibold text-[#111111] truncate">
                    {theme.name}
                  </div>
                  <div className="text-xs text-[#8E8E93] truncate">
                    {theme.subtitle}
                  </div>
                </div>
                {isActive && (
                  <span className="w-6 h-6 rounded-full bg-[#007AFF] text-white flex items-center justify-center shrink-0">
                    <Check className="w-3.5 h-3.5" />
                  </span>
                )}
              </div>
            </button>
          );
        })}
      </div>
    </section>
  )
);
ThemeModelsGallery.displayName = 'ThemeModelsGallery';

interface CustomizerPanelProps {
  styleConfig: KeyboardStyleConfig;
  backgroundImage: string | null;
  keyImage: string | null;
  onUpdateStyle: <K extends keyof KeyboardStyleConfig>(
    key: K,
    value: KeyboardStyleConfig[K]
  ) => void;
  onSetStyleConfig: React.Dispatch<React.SetStateAction<KeyboardStyleConfig>>;
  onSetBackgroundImage: (url: string | null) => void;
  onSetKeyImage: (url: string | null) => void;
  onOpenKeyboard: () => void;
}

const CustomizerPanel = memo<CustomizerPanelProps>(
  ({
    styleConfig,
    backgroundImage,
    keyImage,
    onUpdateStyle,
    onSetStyleConfig,
    onSetBackgroundImage,
    onSetKeyImage,
    onOpenKeyboard,
  }) => {
    const [customizerTab, setCustomizerTab] =
      useState<CustomizerSubTab>('borders');
    const [editingImageSlot, setEditingImageSlot] = useState<
      'background' | 'keys'
    >('background');
    const imageInputRef = useRef<HTMLInputElement>(null);

    const activeSlotImage =
      editingImageSlot === 'background' ? backgroundImage : keyImage;

    const setActiveSlotImage = (url: string | null) => {
      if (editingImageSlot === 'background') {
        onSetBackgroundImage(url);
      } else {
        onSetKeyImage(url);
      }
    };

    const handleImageFileChange = async (
      e: React.ChangeEvent<HTMLInputElement>
    ) => {
      const file = e.target.files?.[0];
      e.target.value = '';
      if (!file) return;
      try {
        const compressed = await resizeImportedImage(file);
        setActiveSlotImage(compressed);
        onOpenKeyboard();
      } catch {
        // Fallback if resize fails
      }
    };

    return (
      <div className="rounded-2xl border border-[#E5E5EA] bg-[#FAFAFC] p-3.5 space-y-3 mt-1">
        <div className="flex items-center justify-between gap-2">
          <div className="grid grid-cols-3 flex-1 gap-1 p-1 bg-[#EAECEF] rounded-xl">
            <button
              type="button"
              onClick={() => setCustomizerTab('borders')}
              className={`min-h-[34px] px-2 rounded-lg text-xs font-semibold cursor-pointer whitespace-nowrap ${
                customizerTab === 'borders'
                  ? 'bg-white text-[#111111]'
                  : 'text-[#636366] hover:text-[#111111]'
              }`}
            >
              Bords & Taille
            </button>
            <button
              type="button"
              onClick={() => setCustomizerTab('images')}
              className={`min-h-[34px] px-2 rounded-lg text-xs font-semibold cursor-pointer whitespace-nowrap ${
                customizerTab === 'images'
                  ? 'bg-white text-[#111111]'
                  : 'text-[#636366] hover:text-[#111111]'
              }`}
            >
              Images
            </button>
            <button
              type="button"
              onClick={() => setCustomizerTab('style')}
              className={`min-h-[34px] px-2 rounded-lg text-xs font-semibold cursor-pointer whitespace-nowrap ${
                customizerTab === 'style'
                  ? 'bg-white text-[#111111]'
                  : 'text-[#636366] hover:text-[#111111]'
              }`}
            >
              Style
            </button>
          </div>

          <button
            type="button"
            onClick={() => onSetStyleConfig(DEFAULT_KEYBOARD_STYLE)}
            title="Réinitialiser le style"
            aria-label="Réinitialiser le style"
            className="min-h-[36px] min-w-[36px] rounded-xl border border-[#E5E5EA] bg-white text-[#636366] hover:text-[#111111] flex items-center justify-center cursor-pointer shrink-0"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
        </div>

        {customizerTab === 'borders' ? (
          <div className="space-y-3 pt-1">
            <div className="grid grid-cols-4 gap-1.5">
              {[
                { label: 'Carré', board: 4, key: 2 },
                { label: 'Apple', board: 18, key: 6 },
                { label: 'Arrondi', board: 24, key: 12 },
                { label: 'Pilule', board: 30, key: 20 },
              ].map((shape) => {
                const active =
                  styleConfig.boardRadius === shape.board &&
                  styleConfig.keyRadius === shape.key;
                return (
                  <button
                    key={shape.label}
                    type="button"
                    onClick={() =>
                      onSetStyleConfig((prev) => ({
                        ...prev,
                        boardRadius: shape.board,
                        keyRadius: shape.key,
                      }))
                    }
                    className={`h-8 rounded-lg border text-xs font-medium cursor-pointer ${
                      active
                        ? 'bg-[#111111] text-white border-[#111111]'
                        : 'bg-white text-[#111111] border-[#E5E5EA]'
                    }`}
                  >
                    {shape.label}
                  </button>
                );
              })}
            </div>

            <div className="space-y-1">
              <div className="flex items-center justify-between text-xs">
                <span className="font-medium text-[#111111]">
                  Arrondi des bords du clavier
                </span>
                <span className="text-[#8E8E93] tabular-nums">
                  {styleConfig.boardRadius} px
                </span>
              </div>
              <input
                type="range"
                min={0}
                max={32}
                value={styleConfig.boardRadius}
                onChange={(e) =>
                  onUpdateStyle('boardRadius', Number(e.target.value))
                }
                className="w-full accent-[#111111] cursor-pointer"
              />
            </div>

            <div className="space-y-1">
              <div className="flex items-center justify-between text-xs">
                <span className="font-medium text-[#111111]">
                  Arrondi des touches
                </span>
                <span className="text-[#8E8E93] tabular-nums">
                  {styleConfig.keyRadius} px
                </span>
              </div>
              <input
                type="range"
                min={0}
                max={22}
                value={styleConfig.keyRadius}
                onChange={(e) =>
                  onUpdateStyle('keyRadius', Number(e.target.value))
                }
                className="w-full accent-[#111111] cursor-pointer"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium text-[#111111]">Hauteur</span>
                  <span className="text-[#8E8E93] tabular-nums">
                    {styleConfig.keyHeight} px
                  </span>
                </div>
                <input
                  type="range"
                  min={34}
                  max={52}
                  value={styleConfig.keyHeight}
                  onChange={(e) =>
                    onUpdateStyle('keyHeight', Number(e.target.value))
                  }
                  className="w-full accent-[#111111] cursor-pointer"
                />
              </div>

              <div className="space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium text-[#111111]">Espacement</span>
                  <span className="text-[#8E8E93] tabular-nums">
                    {styleConfig.keyGap} px
                  </span>
                </div>
                <input
                  type="range"
                  min={2}
                  max={10}
                  value={styleConfig.keyGap}
                  onChange={(e) =>
                    onUpdateStyle('keyGap', Number(e.target.value))
                  }
                  className="w-full accent-[#111111] cursor-pointer"
                />
              </div>
            </div>
          </div>
        ) : customizerTab === 'images' ? (
          <div className="space-y-3 pt-1">
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs text-[#636366]">
                Appliquez une photo en fond et une autre sur les touches
              </p>
              <div className="flex items-center gap-1.5 shrink-0">
                {activeSlotImage && (
                  <button
                    type="button"
                    onClick={() => setActiveSlotImage(null)}
                    aria-label="Retirer cette image"
                    className="min-h-[34px] min-w-[34px] rounded-full border border-[#E5E5EA] bg-white text-[#FF3B30] flex items-center justify-center cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                )}
                <input
                  ref={imageInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleImageFileChange}
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={() => imageInputRef.current?.click()}
                  className="min-h-[34px] px-3 rounded-full bg-[#111111] text-white text-xs font-medium flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                >
                  <ImagePlus className="w-3.5 h-3.5" />
                  <span>Importer</span>
                </button>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2 p-1 bg-[#EAECEF] rounded-xl">
              <button
                type="button"
                onClick={() => setEditingImageSlot('background')}
                className={`min-h-[34px] px-2 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap ${
                  editingImageSlot === 'background'
                    ? 'bg-white text-[#111111]'
                    : 'text-[#636366] hover:text-[#111111]'
                }`}
              >
                <span>Fond du clavier</span>
                {backgroundImage && (
                  <Check className="w-3.5 h-3.5 text-[#007AFF] shrink-0" />
                )}
              </button>
              <button
                type="button"
                onClick={() => setEditingImageSlot('keys')}
                className={`min-h-[34px] px-2 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap ${
                  editingImageSlot === 'keys'
                    ? 'bg-white text-[#111111]'
                    : 'text-[#636366] hover:text-[#111111]'
                }`}
              >
                <span>Sur les touches</span>
                {keyImage && (
                  <Check className="w-3.5 h-3.5 text-[#007AFF] shrink-0" />
                )}
              </button>
            </div>

            <div className="flex items-center gap-2">
              {PRESET_KEY_IMAGES.map((preset) => {
                const selected = activeSlotImage === preset.url;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => {
                      setActiveSlotImage(preset.url);
                      onOpenKeyboard();
                    }}
                    className={`flex-1 h-11 rounded-xl overflow-hidden border relative cursor-pointer ${
                      selected
                        ? 'border-[#007AFF] border-2'
                        : 'border-[#E5E5EA]'
                    }`}
                  >
                    <img
                      src={preset.url}
                      alt={preset.label}
                      className="w-full h-full object-cover"
                    />
                    <span className="absolute inset-0 bg-black/25 flex items-center justify-center text-[11px] font-semibold text-white">
                      {preset.label}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="space-y-1">
              <div className="flex items-center justify-between text-xs">
                <span className="font-medium text-[#111111]">
                  Opacité des touches
                </span>
                <span className="text-[#8E8E93] tabular-nums">
                  {styleConfig.keyOpacity}%
                </span>
              </div>
              <input
                type="range"
                min={35}
                max={100}
                value={styleConfig.keyOpacity}
                onChange={(e) =>
                  onUpdateStyle('keyOpacity', Number(e.target.value))
                }
                className="w-full accent-[#111111] cursor-pointer"
              />
            </div>
          </div>
        ) : (
          <div className="space-y-3 pt-1">
            {/* Font Preset Selector (Default: 𝖠𝖻𝖼 𝟣𝟤𝟥) */}
            <div className="space-y-1.5">
              <span className="text-xs font-medium text-[#111111]">
                Police du clavier
              </span>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => onUpdateStyle('fontPreset', 'sans-math')}
                  className={`keyly-keyboard-font h-9 rounded-xl border text-xs font-medium cursor-pointer ${
                    styleConfig.fontPreset === 'sans-math'
                      ? 'bg-[#111111] text-white border-[#111111]'
                      : 'bg-white text-[#111111] border-[#E5E5EA]'
                  }`}
                >
                  𝖠𝖻𝖼 · 𝟣𝟤𝟥 (Normale)
                </button>
                <button
                  type="button"
                  onClick={() => onUpdateStyle('fontPreset', 'standard')}
                  className={`h-9 rounded-xl border text-xs font-medium cursor-pointer ${
                    styleConfig.fontPreset === 'standard'
                      ? 'bg-[#111111] text-white border-[#111111]'
                      : 'bg-white text-[#111111] border-[#E5E5EA]'
                  }`}
                >
                  Abc · 123 (Classique)
                </button>
              </div>
            </div>

            <div className="space-y-1.5">
              <span className="text-xs font-medium text-[#111111]">
                Couleur d’accentuation
              </span>
              <div className="flex items-center gap-2">
                {ACCENT_PRESETS.map((preset) => {
                  const selected = styleConfig.accentColor === preset.color;
                  return (
                    <button
                      key={preset.color}
                      type="button"
                      title={preset.name}
                      aria-label={preset.name}
                      onClick={() => onUpdateStyle('accentColor', preset.color)}
                      className="w-8 h-8 rounded-full flex items-center justify-center cursor-pointer border-2"
                      style={{
                        backgroundColor: preset.color,
                        borderColor: selected ? '#111111' : 'transparent',
                      }}
                    >
                      {selected && (
                        <Check className="w-3.5 h-3.5 text-white stroke-[3]" />
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium text-[#111111]">
                    Taille texte
                  </span>
                  <span className="text-[#8E8E93] tabular-nums">
                    {styleConfig.fontSize} px
                  </span>
                </div>
                <input
                  type="range"
                  min={16}
                  max={24}
                  value={styleConfig.fontSize}
                  onChange={(e) =>
                    onUpdateStyle('fontSize', Number(e.target.value))
                  }
                  className="w-full accent-[#111111] cursor-pointer"
                />
              </div>

              <div className="space-y-1">
                <span className="text-xs font-medium text-[#111111]">
                  Épaisseur
                </span>
                <div className="grid grid-cols-3 gap-1">
                  {(
                    [
                      { label: 'Fin', val: 400 },
                      { label: 'Moyen', val: 500 },
                      { label: 'Gras', val: 700 },
                    ] as const
                  ).map((w) => (
                    <button
                      key={w.val}
                      type="button"
                      onClick={() => onUpdateStyle('fontWeight', w.val)}
                      className={`h-7 rounded-lg border text-[11px] font-medium cursor-pointer ${
                        styleConfig.fontWeight === w.val
                          ? 'bg-[#111111] text-white border-[#111111]'
                          : 'bg-white text-[#111111] border-[#E5E5EA]'
                      }`}
                    >
                      {w.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() =>
                  onUpdateStyle('keyBorder', !styleConfig.keyBorder)
                }
                className={`min-h-[36px] px-3 rounded-xl border text-xs font-medium flex items-center justify-between cursor-pointer ${
                  styleConfig.keyBorder
                    ? 'bg-[#111111] text-white border-[#111111]'
                    : 'bg-white text-[#111111] border-[#E5E5EA]'
                }`}
              >
                <span>Contour touches</span>
                {styleConfig.keyBorder && <Check className="w-3.5 h-3.5" />}
              </button>

              <button
                type="button"
                onClick={() =>
                  onUpdateStyle('showSuggestions', !styleConfig.showSuggestions)
                }
                className={`min-h-[36px] px-3 rounded-xl border text-xs font-medium flex items-center justify-between cursor-pointer ${
                  styleConfig.showSuggestions
                    ? 'bg-[#111111] text-white border-[#111111]'
                    : 'bg-white text-[#111111] border-[#E5E5EA]'
                }`}
              >
                <span>Suggestions</span>
                {styleConfig.showSuggestions && (
                  <Check className="w-3.5 h-3.5" />
                )}
              </button>
            </div>
          </div>
        )}
      </div>
    );
  }
);
CustomizerPanel.displayName = 'CustomizerPanel';

interface KeyboardTesterPlaygroundProps {
  activeTheme: KeyboardThemePreset;
  layout: KeyboardLayoutId;
  topSymbols: FlexSymbolId[];
  showNumberRow: boolean;
  soundEnabled: boolean;
  autoCaps: boolean;
  spacebarLabel: string;
  backgroundImage: string | null;
  keyImage: string | null;
  styleConfig: KeyboardStyleConfig;
  isKeyboardOpen: boolean;
  onSetKeyboardOpen: (open: boolean) => void;
  onSwitchLayout: () => void;
  onReorderSymbols: (symbols: FlexSymbolId[]) => void;
}

const KeyboardTesterPlayground: React.FC<KeyboardTesterPlaygroundProps> = ({
  activeTheme,
  layout,
  topSymbols,
  showNumberRow,
  soundEnabled,
  autoCaps,
  spacebarLabel,
  backgroundImage,
  keyImage,
  styleConfig,
  isKeyboardOpen,
  onSetKeyboardOpen,
  onSwitchLayout,
  onReorderSymbols,
}) => {
  const [typedText, setTypedText] = useState('');
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'incoming-1',
      sender: 'them',
      text: 'Hey! Are we still meeting tonight around 8pm?',
    },
  ]);
  const [copiedToast, setCopiedToast] = useState<string | null>(null);
  const [activeBubbleMenuId, setActiveBubbleMenuId] = useState<string | null>(
    null
  );
  const [showComposeTranslateBtn, setShowComposeTranslateBtn] = useState(false);

  // Translation state shared with KeyboardTranslateBar so long-press + reply work together
  const [translateOpen, setTranslateOpen] = useState(false);
  const [translateSourceLang, setTranslateSourceLang] = useState('auto');
  const [translateTargetLang, setTranslateTargetLang] = useState('English');
  const [replyContext, setReplyContext] = useState<ActiveReplyContext | null>(
    null
  );

  const testInputRef = useRef<HTMLInputElement>(null);
  const bubbleHoldTimerRef = useRef<number | null>(null);
  const composeHoldTimerRef = useRef<number | null>(null);

  const [clipboardItems, setClipboardItems] = useState<ClipboardItem[]>(() => {
    const initialShot =
      typeof document !== 'undefined'
        ? createScreenshotDataUrl('On se retrouve à 18h ?')
        : '';
    return [
      ...(initialShot
        ? [
            {
              id: 'clip-shot-1',
              kind: 'screenshot' as const,
              content: initialShot,
              label: 'Capture d’écran',
              createdAt: '14:18',
              pinned: false,
            },
          ]
        : []),
      {
        id: 'clip-1',
        kind: 'text',
        content: 'Salut ! Je t’envoie les détails juste après.',
        createdAt: '14:20',
        pinned: false,
      },
      {
        id: 'clip-2',
        kind: 'text',
        content: 'ᐢ..ᐢ ᘒ ∞ ⌗ ✿ ⋆ ⊹ ꩜ ⩇⩇:⩇⩇ ♡̶',
        createdAt: '14:15',
        pinned: false,
      },
    ];
  });

  useEffect(() => {
    const handlePaste = (event: ClipboardEvent) => {
      const items = event.clipboardData?.items;
      if (!items) return;

      for (const item of Array.from(items)) {
        if (item.type.startsWith('image/')) {
          const file = item.getAsFile();
          if (file) {
            const reader = new FileReader();
            reader.onload = () => {
              if (typeof reader.result === 'string') {
                setClipboardItems((prev) => [
                  {
                    id: `clip-${Date.now()}`,
                    kind: 'screenshot',
                    content: reader.result as string,
                    label: 'Capture collée',
                    createdAt: formatNow(),
                    pinned: false,
                  },
                  ...prev,
                ]);
              }
            };
            reader.readAsDataURL(file);
          }
        } else if (item.type === 'text/plain') {
          item.getAsString((text) => {
            if (text.trim()) {
              setClipboardItems((prev) => [
                {
                  id: `clip-${Date.now()}`,
                  kind: 'text',
                  content: text.trim(),
                  createdAt: formatNow(),
                  pinned: false,
                },
                ...prev,
              ]);
            }
          });
        }
      }
    };

    window.addEventListener('paste', handlePaste);
    return () => window.removeEventListener('paste', handlePaste);
  }, []);

  const showToast = useCallback((msg: string) => {
    setCopiedToast(msg);
    setTimeout(() => setCopiedToast(null), 1800);
  }, []);

  const openSelectedKeyboard = useCallback(() => {
    onSetKeyboardOpen(true);
    testInputRef.current?.focus({ preventScroll: true });
  }, [onSetKeyboardOpen]);

  const handleInputChar = useCallback((char: string) => {
    setTypedText((prev) => prev + char);
  }, []);

  const handleReplaceLastWord = useCallback(
    (replacement: string) => {
      const formatted = convertTextToFont(replacement, styleConfig.fontPreset);
      setTypedText((prev) => {
        if (!prev || prev.endsWith(' ')) {
          return `${prev}${formatted} `;
        }
        const lastSpace = prev.lastIndexOf(' ');
        if (lastSpace === -1) {
          return `${formatted} `;
        }
        return `${prev.slice(0, lastSpace + 1)}${formatted} `;
      });
    },
    [styleConfig.fontPreset]
  );

  const handleDoubleSpacePeriod = useCallback(() => {
    setTypedText((prev) => {
      if (prev.endsWith(' ')) {
        return `${prev.slice(0, -1)}. `;
      }
      return `${prev}. `;
    });
  }, []);

  const handleBackspace = useCallback(() => {
    setTypedText((prev) => popLastGrapheme(prev));
  }, []);

  const handleSend = useCallback(() => {
    setTypedText((current) => {
      if (!current.trim()) return current;
      setMessages((prev) => [
        ...prev.slice(-3),
        { id: `msg-${Date.now()}`, sender: 'me', text: current.trim() },
      ]);
      return '';
    });
  }, []);

  const handleTranslateMessageBubble = async (
    msg: ChatMessage,
    openReplyBar: boolean
  ) => {
    setActiveBubbleMenuId(null);
    const targetForBubble = msg.sender === 'them' ? 'Français' : translateTargetLang;

    setMessages((prev) =>
      prev.map((m) => (m.id === msg.id ? { ...m, translating: true } : m))
    );

    try {
      const res = await translateText({
        text: msg.text,
        sourceLang: 'auto',
        targetLang: targetForBubble,
      });

      setMessages((prev) =>
        prev.map((m) =>
          m.id === msg.id
            ? { ...m, translated: res.translatedText, translating: false }
            : m
        )
      );

      if (openReplyBar) {
        const replyLang =
          res.detectedSourceLanguage &&
          res.detectedSourceLanguage.toLowerCase() !== 'français'
            ? res.detectedSourceLanguage
            : 'English';
        setTranslateSourceLang('Français');
        setTranslateTargetLang(replyLang);
        setReplyContext({
          originalText: msg.text,
          translatedIncoming: res.translatedText,
          replyTargetLang: replyLang,
        });
        setTranslateOpen(true);
        openSelectedKeyboard();
      }
    } catch (err) {
      setMessages((prev) =>
        prev.map((m) => (m.id === msg.id ? { ...m, translating: false } : m))
      );
      showToast(err instanceof Error ? err.message : 'Erreur de traduction.');
    }
  };

  const handleCopyText = async (contentToCopy: string) => {
    try {
      await navigator.clipboard?.writeText(contentToCopy);
    } catch {
      // Ignore permission rejection
    }
    setClipboardItems((prev) => [
      {
        id: `clip-${Date.now()}`,
        kind: 'text',
        content: contentToCopy,
        createdAt: formatNow(),
        pinned: false,
      },
      ...prev,
    ]);
    showToast('Copié dans le presse-papier');
  };

  const handleCopyTyped = async () => {
    const contentToCopy =
      typedText.trim() || messages[messages.length - 1]?.text || '';
    if (!contentToCopy) {
      showToast('Écrivez d’abord un message');
      return;
    }
    await handleCopyText(contentToCopy);
  };

  const handleCaptureScreenshot = useCallback(() => {
    const preview =
      typedText.trim() ||
      messages[messages.length - 1]?.text ||
      'Aperçu écran Keyly';
    const dataUrl = createScreenshotDataUrl(preview);
    if (!dataUrl) return;
    setClipboardItems((prev) => [
      {
        id: `shot-${Date.now()}`,
        kind: 'screenshot',
        content: dataUrl,
        label: 'Capture d’écran',
        createdAt: formatNow(),
        pinned: false,
      },
      ...prev,
    ]);
    showToast('Capture ajoutée au presse-papier');
  }, [messages, showToast, typedText]);

  const handlePasteFromSystem = useCallback(async () => {
    try {
      const text = await navigator.clipboard?.readText();
      if (text && text.trim()) {
        setClipboardItems((prev) => [
          {
            id: `clip-${Date.now()}`,
            kind: 'text',
            content: text.trim(),
            createdAt: formatNow(),
            pinned: false,
          },
          ...prev,
        ]);
        showToast('Message récupéré');
      } else {
        showToast('Rien à coller');
      }
    } catch {
      showToast('Utilisez Copier sur le message');
    }
  }, [showToast]);

  const handlePasteClipboardItem = useCallback((item: ClipboardItem) => {
    if (item.kind === 'text') {
      setTypedText((prev) => (prev ? `${prev} ${item.content}` : item.content));
    } else {
      setMessages((prev) => [
        ...prev.slice(-3),
        { id: `msg-${Date.now()}`, sender: 'me', text: '[Capture d’écran]' },
      ]);
    }
  }, []);

  const handleTogglePinItems = useCallback((ids: string[]) => {
    setClipboardItems((prev) => {
      const allPinned = ids.every(
        (id) => prev.find((i) => i.id === id)?.pinned
      );
      return prev.map((item) =>
        ids.includes(item.id) ? { ...item, pinned: !allPinned } : item
      );
    });
  }, []);

  const handleDeleteItems = useCallback((ids: string[]) => {
    setClipboardItems((prev) => prev.filter((item) => !ids.includes(item.id)));
  }, []);

  const handleTranslateClipboardText = useCallback(
    async (text: string) => {
      try {
        const res = await translateText({
          text,
          sourceLang: 'auto',
          targetLang: translateTargetLang,
        });
        setTypedText(res.translatedText);
        showToast('Texte traduit inséré');
      } catch (err) {
        showToast(err instanceof Error ? err.message : 'Erreur de traduction.');
      }
    },
    [showToast, translateTargetLang]
  );

  const clearBubbleHold = () => {
    if (bubbleHoldTimerRef.current !== null) {
      window.clearTimeout(bubbleHoldTimerRef.current);
      bubbleHoldTimerRef.current = null;
    }
  };

  const clearComposeHold = () => {
    if (composeHoldTimerRef.current !== null) {
      window.clearTimeout(composeHoldTimerRef.current);
      composeHoldTimerRef.current = null;
    }
  };

  return (
    <>
      {messages.length > 0 && (
        <div className="flex flex-col gap-2 px-1">
          {messages.map((msg) => {
            const isMenuOpen = activeBubbleMenuId === msg.id;
            const isMe = msg.sender === 'me';

            return (
              <div
                key={msg.id}
                className={`flex flex-col ${isMe ? 'items-end' : 'items-start'}`}
              >
                <div
                  onPointerDown={() => {
                    clearBubbleHold();
                    bubbleHoldTimerRef.current = window.setTimeout(() => {
                      setActiveBubbleMenuId(msg.id);
                    }, 320);
                  }}
                  onPointerUp={clearBubbleHold}
                  onPointerCancel={clearBubbleHold}
                  onContextMenu={(e) => {
                    e.preventDefault();
                    setActiveBubbleMenuId(msg.id);
                  }}
                  onClick={() => {
                    if (isMenuOpen) setActiveBubbleMenuId(null);
                  }}
                  className={`${
                    isBrailleArt(msg.text)
                      ? 'keyly-braille-pre'
                      : 'keyly-keyboard-font'
                  } max-w-[94%] rounded-[18px] px-3.5 py-2 text-[14px] leading-snug select-none cursor-pointer ${
                    isMe ? 'text-white' : 'bg-[#F2F2F7] text-[#111111]'
                  }`}
                  style={
                    isMe ? { backgroundColor: styleConfig.accentColor } : undefined
                  }
                >
                  {isBrailleArt(msg.text) ? (
                    <pre className="keyly-braille-pre text-[7px] sm:text-[9px] leading-[1.06] whitespace-pre overflow-x-auto m-0">
                      {msg.text}
                    </pre>
                  ) : (
                    <p className="break-words">{msg.text}</p>
                  )}
                  {msg.translating && (
                    <p className="text-[11px] opacity-75 mt-1">
                      Traduction en cours…
                    </p>
                  )}
                  {msg.translated && (
                    <div
                      className={`mt-1.5 pt-1.5 border-t text-[13px] ${
                        isMe
                          ? 'border-white/25 text-white/95'
                          : 'border-black/10 text-[#3F3F46]'
                      }`}
                    >
                      {msg.translated}
                    </div>
                  )}
                </div>

                {isMenuOpen && (
                  <div className="mt-1.5 flex items-center gap-1.5 flex-wrap">
                    <button
                      type="button"
                      onClick={() => handleTranslateMessageBubble(msg, false)}
                      className="h-8 px-3 rounded-full bg-[#111111] text-white text-xs font-medium flex items-center gap-1.5 cursor-pointer"
                    >
                      <Languages className="w-3.5 h-3.5" />
                      <span>Traduire</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleTranslateMessageBubble(msg, true)}
                      className="h-8 px-3 rounded-full text-white text-xs font-medium flex items-center gap-1.5 cursor-pointer"
                      style={{ backgroundColor: styleConfig.accentColor }}
                    >
                      <Reply className="w-3.5 h-3.5" />
                      <span>Traduire & Répondre</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        handleCopyText(msg.text);
                        setActiveBubbleMenuId(null);
                      }}
                      className="h-8 px-3 rounded-full border border-[#E5E5EA] bg-white text-[#111111] text-xs font-medium cursor-pointer"
                    >
                      Copier
                    </button>
                  </div>
                )}
              </div>
            );
          })}
          <p className="text-[11px] text-[#8E8E93] px-1">
            Maintenez un message pour le traduire et répondre en même temps
          </p>
        </div>
      )}

      {/* Compose Bar — hold text to translate */}
      <div className="flex items-center gap-2">
        <div
          onClick={openSelectedKeyboard}
          onPointerDown={() => {
            clearComposeHold();
            if (typedText.trim()) {
              composeHoldTimerRef.current = window.setTimeout(() => {
                setShowComposeTranslateBtn(true);
              }, 360);
            }
          }}
          onPointerUp={clearComposeHold}
          onPointerCancel={clearComposeHold}
          className="flex-1 flex items-center gap-2 rounded-full border px-3.5 py-2 cursor-text"
          style={{
            borderColor: isKeyboardOpen ? styleConfig.accentColor : '#D1D1D6',
            backgroundColor: isKeyboardOpen ? '#FFFFFF' : '#F9F9FB',
          }}
        >
          {isBrailleArt(typedText) ? (
            <div className="w-full py-0.5 overflow-x-auto">
              <pre className="keyly-braille-pre text-[6.2px] sm:text-[7.5px] leading-[1.06] text-[#111111] whitespace-pre m-0">
                {typedText}
              </pre>
            </div>
          ) : (
            <input
              ref={testInputRef}
              type="text"
              readOnly
              inputMode="none"
              value={typedText}
              onFocus={(e) => {
                e.preventDefault();
                onSetKeyboardOpen(true);
              }}
              onTouchStart={(e) => {
                e.preventDefault();
                openSelectedKeyboard();
              }}
              onClick={(e) => {
                e.preventDefault();
                openSelectedKeyboard();
              }}
              placeholder="Tester le clavier…"
              aria-label="Zone de test du clavier Keyly"
              className="keyly-keyboard-font w-full bg-transparent text-[15px] text-[#111111] placeholder:text-[#8E8E93] focus:outline-none cursor-text select-none"
            />
          )}

          {typedText.length > 0 && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                handleSend();
              }}
              aria-label="Envoyer le message"
              className="w-7 h-7 rounded-full text-white flex items-center justify-center shrink-0 cursor-pointer"
              style={{ backgroundColor: styleConfig.accentColor }}
            >
              <ArrowUp className="w-4 h-4 stroke-[2.5]" />
            </button>
          )}
        </div>

        <button
          type="button"
          onClick={handleCopyTyped}
          title="Copier dans le presse-papier"
          aria-label="Copier dans le presse-papier"
          className="min-h-[40px] min-w-[40px] rounded-full border border-[#E5E5EA] bg-[#F9F9FB] text-[#111111] flex items-center justify-center hover:bg-[#F2F2F7] cursor-pointer shrink-0"
        >
          <Copy className="w-4 h-4" />
        </button>

        <button
          type="button"
          onClick={handleCaptureScreenshot}
          title="Capture d’écran vers presse-papier"
          aria-label="Capture d’écran vers presse-papier"
          className="min-h-[40px] min-w-[40px] rounded-full border border-[#E5E5EA] bg-[#F9F9FB] text-[#111111] flex items-center justify-center hover:bg-[#F2F2F7] cursor-pointer shrink-0"
        >
          <Camera className="w-4 h-4" />
        </button>

        {isKeyboardOpen && (
          <button
            type="button"
            onClick={() => onSetKeyboardOpen(false)}
            title="Masquer le clavier"
            aria-label="Masquer le clavier"
            className="min-h-[40px] min-w-[40px] rounded-full border border-[#E5E5EA] bg-[#F9F9FB] text-[#8E8E93] flex items-center justify-center hover:text-[#111111] cursor-pointer shrink-0"
          >
            <ChevronDown className="w-4 h-4" />
          </button>
        )}
      </div>

      {showComposeTranslateBtn && typedText.trim() && (
        <div className="flex items-center gap-2 px-1">
          <button
            type="button"
            onClick={() => {
              setShowComposeTranslateBtn(false);
              setTranslateOpen(true);
              openSelectedKeyboard();
            }}
            className="h-8 px-3 rounded-full bg-[#111111] text-white text-xs font-medium flex items-center gap-1.5 cursor-pointer"
          >
            <Languages className="w-3.5 h-3.5" />
            <span>Traduire ce texte</span>
          </button>
          <button
            type="button"
            onClick={() => setShowComposeTranslateBtn(false)}
            className="h-8 px-2.5 rounded-full border border-[#E5E5EA] text-xs text-[#636366] cursor-pointer"
          >
            Fermer
          </button>
        </div>
      )}

      {copiedToast && (
        <p
          className="text-xs font-medium px-2"
          style={{ color: styleConfig.accentColor }}
        >
          {copiedToast}
        </p>
      )}

      {isKeyboardOpen ? (
        <div className="space-y-1.5">
          <InteractiveKeyboard
            theme={activeTheme}
            layout={layout}
            topSymbols={topSymbols}
            showNumberRow={showNumberRow}
            soundEnabled={soundEnabled}
            autoCaps={autoCaps}
            spacebarLabel={spacebarLabel}
            clipboardItems={clipboardItems}
            backgroundImage={backgroundImage}
            keyImage={keyImage}
            styleConfig={styleConfig}
            currentText={
              styleConfig.showSuggestions ||
              styleConfig.doubleSpacePeriod ||
              translateOpen
                ? typedText
                : ''
            }
            translateOpen={translateOpen}
            translateSourceLang={translateSourceLang}
            translateTargetLang={translateTargetLang}
            replyContext={replyContext}
            onToggleTranslate={(open) =>
              setTranslateOpen((prev) => (open !== undefined ? open : !prev))
            }
            onChangeTranslateSourceLang={setTranslateSourceLang}
            onChangeTranslateTargetLang={setTranslateTargetLang}
            onClearReplyContext={() => setReplyContext(null)}
            onApplyTranslation={(translated) => setTypedText(translated)}
            onSendTranslation={(translated) => {
              setMessages((prev) => [
                ...prev.slice(-3),
                { id: `msg-${Date.now()}`, sender: 'me', text: translated },
              ]);
              setTypedText('');
            }}
            onTranslateClipboardText={handleTranslateClipboardText}
            onSendBraille={(art) => {
              setMessages((prev) => [
                ...prev.slice(-3),
                { id: `msg-${Date.now()}`, sender: 'me', text: art },
              ]);
            }}
            onCopyBraille={(art) => {
              handleCopyText(art);
            }}
            onInputChar={handleInputChar}
            onReplaceLastWord={handleReplaceLastWord}
            onDoubleSpacePeriod={handleDoubleSpacePeriod}
            onBackspace={handleBackspace}
            onSend={handleSend}
            onSwitchLayout={onSwitchLayout}
            onReorderSymbols={onReorderSymbols}
            onPasteClipboardItem={handlePasteClipboardItem}
            onTogglePinClipboardItems={handleTogglePinItems}
            onDeleteClipboardItems={handleDeleteItems}
            onCaptureScreenshot={handleCaptureScreenshot}
            onPasteFromSystem={handlePasteFromSystem}
          />
          <p className="text-[11px] text-[#8E8E93] text-center">
            Maintenez une lettre pour les accents · Maintenez une icône pour la déplacer
          </p>
        </div>
      ) : (
        <button
          type="button"
          onClick={openSelectedKeyboard}
          className="w-full py-6 rounded-2xl border border-dashed border-[#D1D1D6] bg-[#FAFAFC] text-sm font-medium cursor-pointer"
          style={{ color: styleConfig.accentColor }}
        >
          Touchez « Tester le clavier… » pour ouvrir votre clavier Keyly
        </button>
      )}
    </>
  );
};

export const KeyboardWorkspace: React.FC<KeyboardWorkspaceProps> = ({
  layout,
  soundEnabled,
  onChangeLayout,
  onChangeSound,
  onBackToSetup,
}) => {
  const saved = useRef(loadSavedKeyboardConfig()).current;

  const [activeTab, setActiveTab] = useState<WorkspaceTab>('theme');
  const [selectedThemeId, setSelectedThemeId] = useState<KeyboardThemeId>(
    saved?.themeId ?? 'classique-clair'
  );
  const [topSymbols, setTopSymbols] = useState<FlexSymbolId[]>(
    saved?.topSymbols ?? DEFAULT_TOP_SYMBOLS
  );
  const [showNumberRow, setShowNumberRow] = useState(
    saved?.showNumberRow ?? false
  );
  const [autoCaps, setAutoCaps] = useState(saved?.autoCaps ?? true);
  const [spacebarMode, setSpacebarMode] = useState<
    'language' | 'brand' | 'empty'
  >(saved?.spacebarMode ?? 'language');
  const [styleConfig, setStyleConfig] = useState<KeyboardStyleConfig>(
    saved?.styleConfig ?? DEFAULT_KEYBOARD_STYLE
  );
  const [backgroundImage, setBackgroundImage] = useState<string | null>(
    saved?.backgroundImage ?? null
  );
  const [keyImage, setKeyImage] = useState<string | null>(
    saved?.keyImage ?? null
  );
  const [isKeyboardOpen, setIsKeyboardOpen] = useState(true);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      syncNativeKeyboardConfig({
        layout,
        themeId: selectedThemeId,
        topSymbols,
        showNumberRow,
        soundEnabled,
        autoCaps,
        spacebarMode,
        styleConfig,
        backgroundImage,
        keyImage,
      });
    }, 250);
    return () => window.clearTimeout(timer);
  }, [
    autoCaps,
    backgroundImage,
    keyImage,
    layout,
    selectedThemeId,
    showNumberRow,
    soundEnabled,
    spacebarMode,
    styleConfig,
    topSymbols,
  ]);

  const activeTheme =
    KEYBOARD_THEMES.find((t) => t.id === selectedThemeId) ??
    KEYBOARD_THEMES[0];

  const spacebarLabel =
    spacebarMode === 'empty'
      ? ''
      : spacebarMode === 'brand'
      ? 'Keyly'
      : layout === 'keyly-qwerty'
      ? 'English'
      : 'Français';

  const updateStyle = useCallback(
    <K extends keyof KeyboardStyleConfig>(
      key: K,
      value: KeyboardStyleConfig[K]
    ) => {
      setStyleConfig((prev) => ({ ...prev, [key]: value }));
    },
    []
  );

  const handleSelectTheme = useCallback((id: KeyboardThemeId) => {
    setSelectedThemeId(id);
    setIsKeyboardOpen(true);
  }, []);

  const handleOpenKeyboard = useCallback(() => {
    setIsKeyboardOpen(true);
  }, []);

  const handleSwitchLayout = useCallback(() => {
    onChangeLayout(layout === 'keyly-azerty' ? 'keyly-qwerty' : 'keyly-azerty');
  }, [layout, onChangeLayout]);

  const handleToggleSymbol = (id: FlexSymbolId) => {
    setTopSymbols((prev) => {
      if (prev.includes(id)) {
        if (prev.length <= 3) return prev;
        return prev.filter((item) => item !== id);
      }
      if (prev.length >= 6) {
        return [...prev.slice(1), id];
      }
      return [...prev, id];
    });
  };

  useEffect(() => {
    return registerAndroidAppListeners({
      onBackButton: () => {
        if (activeTab === 'configure') {
          setActiveTab('theme');
          return true;
        }
        if (isKeyboardOpen) {
          setIsKeyboardOpen(false);
          return true;
        }
        onBackToSetup();
        return true;
      },
    });
  }, [activeTab, isKeyboardOpen, onBackToSetup]);

  return (
    <div className="min-h-[100dvh] w-full bg-white text-[#111111] flex flex-col">
      {/* Clean Apple-style Top Bar */}
      <header className="w-full max-w-4xl mx-auto px-5 sm:px-8 pt-[calc(1rem+env(safe-area-inset-top))] pb-2 flex items-center justify-between gap-4 shrink-0">
        <button
          type="button"
          onClick={onBackToSetup}
          aria-label="Retour à la configuration"
          className="min-h-[44px] min-w-[44px] -ml-2 px-2 flex items-center gap-1 text-sm font-medium text-[#007AFF] hover:opacity-75 cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span className="whitespace-nowrap">Réglages</span>
        </button>

        <h1 className="text-[17px] font-semibold tracking-[-0.01em] text-[#111111] whitespace-nowrap">
          {activeTab === 'theme' ? 'Thème' : 'Configurer'}
        </h1>

        <div className="flex items-center justify-end gap-2 min-w-[44px]">
          <PWAInstallButton variant="compact" />
          <span className="text-xs font-medium text-[#8E8E93] whitespace-nowrap">
            {layout === 'keyly-qwerty' ? 'QWERTY' : 'AZERTY'}
          </span>
        </div>
      </header>

      {/* Main Content */}
      <div className="flex-1 w-full max-w-4xl mx-auto px-4 sm:px-8 pb-28 pt-1">
        {activeTab === 'theme' ? (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <section className="lg:col-span-7 flex flex-col gap-2.5">
              <KeyboardTesterPlayground
                activeTheme={activeTheme}
                layout={layout}
                topSymbols={topSymbols}
                showNumberRow={showNumberRow}
                soundEnabled={soundEnabled}
                autoCaps={autoCaps}
                spacebarLabel={spacebarLabel}
                backgroundImage={backgroundImage}
                keyImage={keyImage}
                styleConfig={styleConfig}
                isKeyboardOpen={isKeyboardOpen}
                onSetKeyboardOpen={setIsKeyboardOpen}
                onSwitchLayout={handleSwitchLayout}
                onReorderSymbols={setTopSymbols}
              />

              <CustomizerPanel
                styleConfig={styleConfig}
                backgroundImage={backgroundImage}
                keyImage={keyImage}
                onUpdateStyle={updateStyle}
                onSetStyleConfig={setStyleConfig}
                onSetBackgroundImage={setBackgroundImage}
                onSetKeyImage={setKeyImage}
                onOpenKeyboard={handleOpenKeyboard}
              />
            </section>

            <ThemeModelsGallery
              selectedThemeId={selectedThemeId}
              topSymbols={topSymbols}
              boardRadius={styleConfig.boardRadius}
              keyRadius={styleConfig.keyRadius}
              onSelectTheme={handleSelectTheme}
            />
          </div>
        ) : (
          <div className="max-w-2xl mx-auto space-y-6">
            {/* Layout & Language */}
            <section className="space-y-2.5">
              <h2 className="text-sm font-semibold text-[#111111]">
                Disposition des touches
              </h2>
              <div className="grid grid-cols-2 gap-2 p-1 bg-[#F2F2F7] rounded-2xl">
                <button
                  type="button"
                  onClick={() => onChangeLayout('keyly-azerty')}
                  className={`min-h-[44px] rounded-xl text-sm font-medium cursor-pointer whitespace-nowrap ${
                    layout === 'keyly-azerty'
                      ? 'bg-white text-[#111111]'
                      : 'text-[#8E8E93] hover:text-[#111111]'
                  }`}
                >
                  Français (AZERTY)
                </button>
                <button
                  type="button"
                  onClick={() => onChangeLayout('keyly-qwerty')}
                  className={`min-h-[44px] rounded-xl text-sm font-medium cursor-pointer whitespace-nowrap ${
                    layout === 'keyly-qwerty'
                      ? 'bg-white text-[#111111]'
                      : 'text-[#8E8E93] hover:text-[#111111]'
                  }`}
                >
                  International (QWERTY)
                </button>
              </div>
            </section>

            {/* Flex Solid Top Bar Symbols Picker */}
            <section className="space-y-3">
              <div className="flex items-baseline justify-between gap-4">
                <div>
                  <h2 className="text-sm font-semibold text-[#111111]">
                    Symboles en haut du clavier
                  </h2>
                  <p className="text-xs text-[#8E8E93] mt-0.5">
                    Choisissez 3 à 6 icônes affichées dans la barre supérieure.
                  </p>
                </div>
                <span className="text-xs font-medium text-[#8E8E93] tabular-nums shrink-0">
                  {topSymbols.length} / 6
                </span>
              </div>

              <div className="grid grid-cols-3 sm:grid-cols-4 gap-2.5">
                {FLEX_SYMBOLS.map((sym) => {
                  const selected = topSymbols.includes(sym.id);
                  return (
                    <button
                      key={sym.id}
                      type="button"
                      onClick={() => handleToggleSymbol(sym.id)}
                      className={`min-h-[68px] p-3 rounded-2xl border flex flex-col items-center justify-center gap-1.5 cursor-pointer ${
                        selected
                          ? 'bg-[#111111] text-white border-[#111111]'
                          : 'bg-[#FAFAFC] text-[#111111] border-[#E5E5EA] hover:bg-[#F2F2F7]'
                      }`}
                    >
                      <FlexSolidIcon id={sym.id} className="w-6 h-6" />
                      <span
                        className={`text-[11px] font-medium truncate max-w-full ${
                          selected ? 'text-white/85' : 'text-[#8E8E93]'
                        }`}
                      >
                        {sym.label}
                      </span>
                    </button>
                  );
                })}
              </div>
            </section>

            {/* Typing Preferences */}
            <section className="space-y-2.5">
              <h2 className="text-sm font-semibold text-[#111111]">
                Fonctionnalités de frappe
              </h2>

              <div className="divide-y divide-[#E5E5EA] border border-[#E5E5EA] rounded-2xl bg-[#FAFAFC] px-4">
                <div className="flex items-center justify-between py-3.5 gap-4">
                  <div>
                    <div className="text-sm font-medium text-[#111111]">
                      Suggestions prédictives
                    </div>
                    <div className="text-xs text-[#8E8E93]">
                      Barre de mots rapides au-dessus des touches
                    </div>
                  </div>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={styleConfig.showSuggestions}
                    onClick={() =>
                      updateStyle('showSuggestions', !styleConfig.showSuggestions)
                    }
                    className={`relative inline-flex h-7 w-12 shrink-0 cursor-pointer items-center rounded-full ${
                      styleConfig.showSuggestions ? 'bg-[#34C759]' : 'bg-[#E5E5EA]'
                    }`}
                  >
                    <span
                      className={`inline-block h-6 w-6 transform rounded-full bg-white transition-transform ${
                        styleConfig.showSuggestions ? 'translate-x-5' : 'translate-x-0.5'
                      }`}
                    />
                  </button>
                </div>

                <div className="flex items-center justify-between py-3.5 gap-4">
                  <div>
                    <div className="text-sm font-medium text-[#111111]">
                      Aperçu des touches (Popup)
                    </div>
                    <div className="text-xs text-[#8E8E93]">
                      Affiche la lettre agrandie à chaque appui façon Apple
                    </div>
                  </div>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={styleConfig.showKeyPopup}
                    onClick={() => updateStyle('showKeyPopup', !styleConfig.showKeyPopup)}
                    className={`relative inline-flex h-7 w-12 shrink-0 cursor-pointer items-center rounded-full ${
                      styleConfig.showKeyPopup ? 'bg-[#34C759]' : 'bg-[#E5E5EA]'
                    }`}
                  >
                    <span
                      className={`inline-block h-6 w-6 transform rounded-full bg-white transition-transform ${
                        styleConfig.showKeyPopup ? 'translate-x-5' : 'translate-x-0.5'
                      }`}
                    />
                  </button>
                </div>

                <div className="flex items-center justify-between py-3.5 gap-4">
                  <div>
                    <div className="text-sm font-medium text-[#111111]">
                      Raccourci « . » (double espace)
                    </div>
                    <div className="text-xs text-[#8E8E93]">
                      Appuyez deux fois sur espace pour insérer un point
                    </div>
                  </div>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={styleConfig.doubleSpacePeriod}
                    onClick={() =>
                      updateStyle('doubleSpacePeriod', !styleConfig.doubleSpacePeriod)
                    }
                    className={`relative inline-flex h-7 w-12 shrink-0 cursor-pointer items-center rounded-full ${
                      styleConfig.doubleSpacePeriod ? 'bg-[#34C759]' : 'bg-[#E5E5EA]'
                    }`}
                  >
                    <span
                      className={`inline-block h-6 w-6 transform rounded-full bg-white transition-transform ${
                        styleConfig.doubleSpacePeriod ? 'translate-x-5' : 'translate-x-0.5'
                      }`}
                    />
                  </button>
                </div>

                <div className="flex items-center justify-between py-3.5 gap-4">
                  <div>
                    <div className="text-sm font-medium text-[#111111]">
                      Rangée de chiffres
                    </div>
                    <div className="text-xs text-[#8E8E93]">
                      Affiche 1 à 0 au-dessus des lettres
                    </div>
                  </div>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={showNumberRow}
                    onClick={() => setShowNumberRow((v) => !v)}
                    className={`relative inline-flex h-7 w-12 shrink-0 cursor-pointer items-center rounded-full ${
                      showNumberRow ? 'bg-[#34C759]' : 'bg-[#E5E5EA]'
                    }`}
                  >
                    <span
                      className={`inline-block h-6 w-6 transform rounded-full bg-white transition-transform ${
                        showNumberRow ? 'translate-x-5' : 'translate-x-0.5'
                      }`}
                    />
                  </button>
                </div>

                <div className="flex items-center justify-between py-3.5 gap-4">
                  <div>
                    <div className="text-sm font-medium text-[#111111]">
                      Majuscule par défaut
                    </div>
                    <div className="text-xs text-[#8E8E93]">
                      Active la majuscule au début de la saisie
                    </div>
                  </div>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={autoCaps}
                    onClick={() => setAutoCaps((v) => !v)}
                    className={`relative inline-flex h-7 w-12 shrink-0 cursor-pointer items-center rounded-full ${
                      autoCaps ? 'bg-[#34C759]' : 'bg-[#E5E5EA]'
                    }`}
                  >
                    <span
                      className={`inline-block h-6 w-6 transform rounded-full bg-white transition-transform ${
                        autoCaps ? 'translate-x-5' : 'translate-x-0.5'
                      }`}
                    />
                  </button>
                </div>

                <div className="flex items-center justify-between py-3.5 gap-4">
                  <div>
                    <div className="text-sm font-medium text-[#111111]">
                      Son des touches
                    </div>
                    <div className="text-xs text-[#8E8E93]">
                      Clic tactile discret à chaque pression
                    </div>
                  </div>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={soundEnabled}
                    onClick={() => onChangeSound(!soundEnabled)}
                    className={`relative inline-flex h-7 w-12 shrink-0 cursor-pointer items-center rounded-full ${
                      soundEnabled ? 'bg-[#34C759]' : 'bg-[#E5E5EA]'
                    }`}
                  >
                    <span
                      className={`inline-block h-6 w-6 transform rounded-full bg-white transition-transform ${
                        soundEnabled ? 'translate-x-5' : 'translate-x-0.5'
                      }`}
                    />
                  </button>
                </div>
              </div>
            </section>

            {/* Spacebar Label */}
            <section className="space-y-2.5">
              <h2 className="text-sm font-semibold text-[#111111]">
                Libellé de la barre d’espace
              </h2>
              <div className="grid grid-cols-3 gap-2 p-1 bg-[#F2F2F7] rounded-2xl">
                {(
                  [
                    { id: 'language', label: 'Langue' },
                    { id: 'brand', label: 'Keyly' },
                    { id: 'empty', label: 'Épuré' },
                  ] as const
                ).map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setSpacebarMode(opt.id)}
                    className={`min-h-[42px] rounded-xl text-sm font-medium cursor-pointer whitespace-nowrap ${
                      spacebarMode === opt.id
                        ? 'bg-white text-[#111111]'
                        : 'text-[#8E8E93] hover:text-[#111111]'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </section>

            <div className="pt-2 space-y-2.5">
              <PWAInstallButton variant="row" />
              <button
                type="button"
                onClick={onBackToSetup}
                className="w-full min-h-[48px] rounded-full border border-[#E5E5EA] text-sm font-medium text-[#111111] hover:bg-[#FAFAFC] cursor-pointer"
              >
                Revenir à l’écran d’activation
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Bottom Tab Bar: Thème & Configurer */}
      <nav
        aria-label="Navigation principale"
        className="fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-[#E5E5EA] px-6 pt-2.5 pb-[calc(0.625rem+env(safe-area-inset-bottom))]"
      >
        <div className="max-w-md mx-auto grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => setActiveTab('theme')}
            className={`min-h-[48px] px-4 rounded-full flex items-center justify-center gap-2 text-sm font-medium cursor-pointer whitespace-nowrap ${
              activeTab === 'theme'
                ? 'bg-[#111111] text-white'
                : 'bg-[#F2F2F7] text-[#636366] hover:text-[#111111]'
            }`}
          >
            <Palette className="w-4 h-4 shrink-0" />
            <span>Thème</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('configure')}
            className={`min-h-[48px] px-4 rounded-full flex items-center justify-center gap-2 text-sm font-medium cursor-pointer whitespace-nowrap ${
              activeTab === 'configure'
                ? 'bg-[#111111] text-white'
                : 'bg-[#F2F2F7] text-[#636366] hover:text-[#111111]'
            }`}
          >
            <SlidersHorizontal className="w-4 h-4 shrink-0" />
            <span>Configurer</span>
          </button>
        </div>
      </nav>
    </div>
  );
};
