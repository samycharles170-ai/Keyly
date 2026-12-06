import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Check,
  Copy,
  Delete,
  ImagePlus,
  Send,
  Sparkles,
} from 'lucide-react';
import {
  BRAILLE_PRESETS,
  imageElementToBraille,
  loadImageFromFile,
  type BrailleRenderMode,
} from '../utils/brailleArt';
import type { KeyboardThemePreset } from './InteractiveKeyboard';

type BrailleTabId = 'all' | 'cute' | 'hearts' | 'nature' | 'studio';

interface KeyboardBrailleViewProps {
  theme: KeyboardThemePreset;
  accentColor: string;
  onSelectBraille: (art: string) => void;
  onSendBraille?: (art: string) => void;
  onCopyBraille?: (art: string) => void;
  onBackToKeys: () => void;
  onBackspace: () => void;
}

export const KeyboardBrailleView: React.FC<KeyboardBrailleViewProps> = ({
  theme,
  accentColor,
  onSelectBraille,
  onSendBraille,
  onCopyBraille,
  onBackToKeys,
  onBackspace,
}) => {
  const [activeTab, setActiveTab] = useState<BrailleTabId>('all');
  const [importedImg, setImportedImg] = useState<HTMLImageElement | null>(null);
  const [importedPreviewUrl, setImportedPreviewUrl] = useState<string | null>(
    null
  );
  const [generatedArt, setGeneratedArt] = useState<string>('');
  const [widthChars, setWidthChars] = useState<number>(34);
  const [invertDots, setInvertDots] = useState<boolean>(false);
  const [renderMode, setRenderMode] = useState<BrailleRenderMode>('atkinson');
  const [autoContrast, setAutoContrast] = useState<boolean>(true);
  const [threshold, setThreshold] = useState<number>(132);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const holdRef = useRef<number | null>(null);
  const repeatRef = useRef<number | null>(null);

  const isDark = theme.isDark || theme.variant === 'dark-oled';

  useEffect(() => {
    if (!importedImg) return;
    const art = imageElementToBraille(importedImg, {
      widthChars,
      invert: invertDots,
      threshold,
      mode: renderMode,
      autoContrast,
    });
    setGeneratedArt(art);
  }, [autoContrast, importedImg, invertDots, renderMode, threshold, widthChars]);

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

  useEffect(() => () => stopHold(), [stopHold]);

  useEffect(() => {
    return () => {
      if (importedPreviewUrl) URL.revokeObjectURL(importedPreviewUrl);
    };
  }, [importedPreviewUrl]);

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

  const handleFilePick = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setErrorMsg(null);
    try {
      const previewUrl = URL.createObjectURL(file);
      const img = await loadImageFromFile(file);
      setImportedPreviewUrl((prev) => {
        if (prev) URL.revokeObjectURL(prev);
        return previewUrl;
      });
      setImportedImg(img);
      setActiveTab('studio');
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : 'Erreur de lecture image.'
      );
    }
  };

  const triggerCopied = (id: string) => {
    setCopiedId(id);
    window.setTimeout(
      () => setCopiedId((curr) => (curr === id ? null : curr)),
      1400
    );
  };

  const filteredPresets =
    activeTab === 'all'
      ? BRAILLE_PRESETS
      : BRAILLE_PRESETS.filter((p) => p.category === activeTab);

  const tabs: { id: BrailleTabId; label: string }[] = [
    { id: 'all', label: 'Tous' },
    { id: 'cute', label: 'Mignons' },
    { id: 'hearts', label: 'Cœurs' },
    { id: 'nature', label: 'Fleurs' },
    { id: 'studio', label: 'Image ➔ Points' },
  ];

  const previewFontSize =
    widthChars >= 42 ? 'text-[5px]' : widthChars >= 32 ? 'text-[6px]' : 'text-[7.2px]';

  return (
    <div className="flex flex-col">
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={handleFilePick}
        className="hidden"
      />

      {/* Top Tabs + Direct Image Import */}
      <div className="flex items-center justify-between gap-1.5 px-1 pb-2">
        <div className="flex items-center gap-1 overflow-x-auto flex-1 min-w-0">
          {tabs.map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className="h-7 px-2.5 rounded-full text-[11px] font-semibold whitespace-nowrap shrink-0 cursor-pointer"
                style={{
                  backgroundColor: active
                    ? isDark
                      ? 'rgba(255,255,255,0.2)'
                      : '#FFFFFF'
                    : 'transparent',
                  color: active ? theme.keyText : theme.spacebarText,
                  boxShadow: active ? theme.keyLip : undefined,
                }}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          className="h-7 px-2.5 rounded-full text-[11px] font-semibold text-white flex items-center gap-1 shrink-0 cursor-pointer"
          style={{ backgroundColor: accentColor }}
          title="Importer une image et la convertir en points"
        >
          <ImagePlus className="w-3.5 h-3.5" />
          <span>Importer</span>
        </button>
      </div>

      {/* Main Content Area */}
      <div className="h-[224px] overflow-y-auto px-1">
        {activeTab === 'studio' ? (
          <div className="space-y-2 pb-1">
            {!importedImg ? (
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="w-full h-[206px] rounded-2xl border border-dashed flex flex-col items-center justify-center gap-2 text-center px-4 cursor-pointer"
                style={{
                  borderColor: isDark
                    ? 'rgba(255,255,255,0.22)'
                    : 'rgba(0,0,0,0.16)',
                  backgroundColor: isDark
                    ? 'rgba(255,255,255,0.05)'
                    : 'rgba(255,255,255,0.75)',
                  color: theme.keyText,
                }}
              >
                <span
                  className="w-10 h-10 rounded-full flex items-center justify-center text-white"
                  style={{ backgroundColor: accentColor }}
                >
                  <ImagePlus className="w-5 h-5" />
                </span>
                <span className="text-xs font-semibold">
                  Importer une photo ou un dessin
                </span>
                <span
                  className="text-[11px] leading-snug max-w-[265px]"
                  style={{ color: theme.spacebarText }}
                >
                  Conversion haute précision en points Braille (Photo, Net ou Contours) avec aperçu exact.
                </span>
              </button>
            ) : (
              <>
                {/* Side-by-side miniature original + exact Braille preview */}
                <div
                  className="rounded-xl p-2 border flex items-center gap-2 overflow-hidden"
                  style={{
                    backgroundColor: theme.keyBg,
                    borderColor: isDark
                      ? 'rgba(255,255,255,0.12)'
                      : 'rgba(0,0,0,0.08)',
                    color: theme.keyText,
                  }}
                >
                  {importedPreviewUrl && (
                    <img
                      src={importedPreviewUrl}
                      alt="Image importée"
                      className="w-14 h-14 rounded-lg object-contain shrink-0 border border-black/10 bg-white"
                    />
                  )}
                  <div className="flex-1 min-w-0 overflow-x-auto flex justify-center">
                    <pre
                      className={`keyly-braille-pre ${previewFontSize} leading-[1.05] whitespace-pre select-all m-0`}
                    >
                      {generatedArt}
                    </pre>
                  </div>
                </div>

                {/* Mode selector: Photo (Atkinson) | Net (Dessin) | Contours */}
                <div className="grid grid-cols-3 gap-1">
                  {(
                    [
                      { id: 'atkinson', label: 'Photo' },
                      { id: 'threshold', label: 'Dessin net' },
                      { id: 'edge', label: 'Contours' },
                    ] as const
                  ).map((m) => (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => setRenderMode(m.id)}
                      className="h-7 rounded-lg text-[11px] font-semibold cursor-pointer"
                      style={{
                        backgroundColor:
                          renderMode === m.id ? accentColor : theme.actionKeyBg,
                        color:
                          renderMode === m.id ? '#FFFFFF' : theme.actionKeyText,
                      }}
                    >
                      {m.label}
                    </button>
                  ))}
                </div>

                {/* Resolution, Invert, Auto-Contrast, Threshold */}
                <div className="flex flex-wrap items-center gap-1">
                  {[
                    { label: 'Compact', val: 26 },
                    { label: 'Précis', val: 34 },
                    { label: 'HD', val: 44 },
                  ].map((sz) => (
                    <button
                      key={sz.val}
                      type="button"
                      onClick={() => setWidthChars(sz.val)}
                      className="h-7 px-2 rounded-lg text-[10.5px] font-semibold cursor-pointer"
                      style={{
                        backgroundColor:
                          widthChars === sz.val
                            ? accentColor
                            : theme.actionKeyBg,
                        color:
                          widthChars === sz.val
                            ? '#FFFFFF'
                            : theme.actionKeyText,
                      }}
                    >
                      {sz.label}
                    </button>
                  ))}

                  <button
                    type="button"
                    onClick={() => setInvertDots((v) => !v)}
                    className="h-7 px-2 rounded-lg text-[10.5px] font-semibold cursor-pointer"
                    style={{
                      backgroundColor: invertDots
                        ? accentColor
                        : theme.actionKeyBg,
                      color: invertDots ? '#FFFFFF' : theme.actionKeyText,
                    }}
                  >
                    Inverser
                  </button>

                  <button
                    type="button"
                    onClick={() => setAutoContrast((v) => !v)}
                    className="h-7 px-2 rounded-lg text-[10.5px] font-semibold cursor-pointer"
                    style={{
                      backgroundColor: autoContrast
                        ? accentColor
                        : theme.actionKeyBg,
                      color: autoContrast ? '#FFFFFF' : theme.actionKeyText,
                    }}
                  >
                    Auto
                  </button>

                  <input
                    type="range"
                    min={55}
                    max={220}
                    value={threshold}
                    onChange={(e) => setThreshold(Number(e.target.value))}
                    aria-label="Seuil des points"
                    className="flex-1 min-w-[65px] accent-[#007AFF] cursor-pointer"
                  />
                </div>

                {/* Actions: Insert, Send, Copy */}
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      onSelectBraille(generatedArt);
                      triggerCopied('studio-insert');
                    }}
                    className="flex-1 h-8 rounded-xl text-xs font-semibold flex items-center justify-center gap-1 cursor-pointer"
                    style={{
                      backgroundColor: theme.keyBg,
                      color: theme.keyText,
                      boxShadow: theme.keyLip,
                    }}
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>
                      {copiedId === 'studio-insert' ? 'Inséré !' : 'Insérer'}
                    </span>
                  </button>

                  {onSendBraille && (
                    <button
                      type="button"
                      onClick={() => onSendBraille(generatedArt)}
                      className="flex-1 h-8 rounded-xl text-xs font-semibold text-white flex items-center justify-center gap-1 cursor-pointer"
                      style={{ backgroundColor: accentColor }}
                    >
                      <Send className="w-3.5 h-3.5" />
                      <span>Envoyer</span>
                    </button>
                  )}

                  {onCopyBraille && (
                    <button
                      type="button"
                      onClick={() => {
                        onCopyBraille(generatedArt);
                        triggerCopied('studio-copy');
                      }}
                      className="h-8 px-3 rounded-xl text-xs font-semibold flex items-center justify-center gap-1 cursor-pointer"
                      style={{
                        backgroundColor: theme.actionKeyBg,
                        color: theme.actionKeyText,
                      }}
                    >
                      {copiedId === 'studio-copy' ? (
                        <Check className="w-3.5 h-3.5" />
                      ) : (
                        <Copy className="w-3.5 h-3.5" />
                      )}
                      <span>Copier</span>
                    </button>
                  )}
                </div>
              </>
            )}

            {errorMsg && (
              <p className="text-[11px] text-[#FF3B30] px-1">{errorMsg}</p>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-2 pb-1">
            {filteredPresets.map((preset) => {
              const isCopied = copiedId === preset.id;
              return (
                <div
                  key={preset.id}
                  onClick={() => {
                    onSelectBraille(preset.art);
                    triggerCopied(preset.id);
                  }}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      onSelectBraille(preset.art);
                      triggerCopied(preset.id);
                    }
                  }}
                  className="rounded-xl p-2 flex flex-col justify-between gap-1.5 cursor-pointer active:scale-[0.98] overflow-hidden"
                  style={{
                    backgroundColor: theme.keyBg,
                    color: theme.keyText,
                    boxShadow: theme.keyLip,
                  }}
                >
                  <div className="overflow-x-auto flex justify-center py-0.5">
                    <pre className="keyly-braille-pre text-[6.8px] sm:text-[7.5px] leading-[1.06] whitespace-pre m-0">
                      {preset.art}
                    </pre>
                  </div>

                  <div className="flex items-center justify-between gap-1 pt-1 border-t border-black/5">
                    <span
                      className="text-[10px] font-medium truncate"
                      style={{ color: theme.spacebarText }}
                    >
                      {isCopied ? 'Inséré !' : preset.title}
                    </span>

                    <div className="flex items-center gap-1 shrink-0">
                      {onCopyBraille && (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onCopyBraille(preset.art);
                            triggerCopied(preset.id);
                          }}
                          aria-label={`Copier ${preset.title}`}
                          className="w-6 h-6 rounded-md flex items-center justify-center cursor-pointer"
                          style={{
                            backgroundColor: isDark
                              ? 'rgba(255,255,255,0.12)'
                              : '#F2F2F7',
                            color: theme.keyText,
                          }}
                        >
                          {isCopied ? (
                            <Check className="w-3 h-3 text-[#34C759]" />
                          ) : (
                            <Copy className="w-3 h-3" />
                          )}
                        </button>
                      )}
                      {onSendBraille && (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onSendBraille(preset.art);
                          }}
                          aria-label={`Envoyer ${preset.title}`}
                          className="w-6 h-6 rounded-md text-white flex items-center justify-center cursor-pointer"
                          style={{ backgroundColor: accentColor }}
                        >
                          <Send className="w-3 h-3" />
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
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
