import React, { useState } from 'react';
import { ArrowLeftRight, Check, Loader2, Send, X } from 'lucide-react';
import {
  TRANSLATE_LANGUAGES,
  translateText,
} from '../services/translateService';
import type { KeyboardThemePreset } from './InteractiveKeyboard';

export interface ActiveReplyContext {
  originalText: string;
  translatedIncoming: string;
  replyTargetLang: string;
}

interface KeyboardTranslateBarProps {
  theme: KeyboardThemePreset;
  accentColor: string;
  sourceLang: string;
  targetLang: string;
  currentText: string;
  replyContext: ActiveReplyContext | null;
  onChangeSourceLang: (lang: string) => void;
  onChangeTargetLang: (lang: string) => void;
  onApplyTranslation: (translated: string) => void;
  onSendTranslation: (translated: string) => void;
  onClearReplyContext: () => void;
  onClose: () => void;
}

/**
 * Compact live translation strip rendered directly above the keyboard keys so the user can
 * choose languages, read a long-pressed message translation, and type a reply at the same time.
 */
export const KeyboardTranslateBar: React.FC<KeyboardTranslateBarProps> = ({
  theme,
  accentColor,
  sourceLang,
  targetLang,
  currentText,
  replyContext,
  onChangeSourceLang,
  onChangeTargetLang,
  onApplyTranslation,
  onSendTranslation,
  onClearReplyContext,
  onClose,
}) => {
  const [pickingSide, setPickingSide] = useState<'source' | 'target' | null>(null);
  const [isTranslating, setIsTranslating] = useState(false);
  const [translatedPreview, setTranslatedPreview] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const isDark = theme.isDark || theme.variant === 'dark-oled';
  const surfaceBg = isDark ? 'rgba(28,28,30,0.92)' : 'rgba(255,255,255,0.94)';
  const textColor = isDark ? '#F2F2F7' : '#111111';
  const mutedColor = isDark ? '#A1A1AA' : '#636366';
  const borderColor = isDark ? 'rgba(255,255,255,0.14)' : 'rgba(0,0,0,0.08)';

  const sourceLabel =
    TRANSLATE_LANGUAGES.find((l) => l.code === sourceLang)?.label ?? sourceLang;
  const targetLabel =
    TRANSLATE_LANGUAGES.find((l) => l.code === targetLang)?.label ?? targetLang;

  const handleSwap = () => {
    if (sourceLang === 'auto') {
      onChangeSourceLang(targetLang);
      onChangeTargetLang('Français');
      return;
    }
    const prevSource = sourceLang;
    onChangeSourceLang(targetLang);
    onChangeTargetLang(prevSource);
  };

  const runTranslate = async (mode: 'preview' | 'insert' | 'send') => {
    const clean = currentText.trim();
    if (!clean) {
      setErrorMsg('Tapez un message avec le clavier ci-dessous.');
      return;
    }
    setIsTranslating(true);
    setErrorMsg(null);
    try {
      const res = await translateText({
        text: clean,
        sourceLang,
        targetLang,
      });
      setTranslatedPreview(res.translatedText);
      if (mode === 'insert') {
        onApplyTranslation(res.translatedText);
      } else if (mode === 'send') {
        onSendTranslation(res.translatedText);
        setTranslatedPreview('');
      }
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Erreur de traduction.');
    } finally {
      setIsTranslating(false);
    }
  };

  return (
    <div
      className="mb-2 rounded-[14px] border p-2 space-y-1.5"
      style={{
        backgroundColor: surfaceBg,
        borderColor,
        color: textColor,
      }}
    >
      {/* Top Language Selector Bar */}
      <div className="flex items-center justify-between gap-1.5">
        <div className="flex items-center gap-1 flex-1 min-w-0">
          <button
            type="button"
            onClick={() =>
              setPickingSide((prev) => (prev === 'source' ? null : 'source'))
            }
            className="flex-1 min-w-0 h-8 px-2.5 rounded-lg text-xs font-semibold truncate cursor-pointer border"
            style={{
              backgroundColor:
                pickingSide === 'source'
                  ? accentColor
                  : isDark
                  ? '#2C2C2E'
                  : '#F2F2F7',
              color: pickingSide === 'source' ? '#FFFFFF' : textColor,
              borderColor: 'transparent',
            }}
          >
            {sourceLabel}
          </button>

          <button
            type="button"
            onClick={handleSwap}
            aria-label="Inverser les langues"
            className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0 cursor-pointer hover:opacity-80"
            style={{
              backgroundColor: isDark ? '#2C2C2E' : '#F2F2F7',
              color: textColor,
            }}
          >
            <ArrowLeftRight className="w-3.5 h-3.5" />
          </button>

          <button
            type="button"
            onClick={() =>
              setPickingSide((prev) => (prev === 'target' ? null : 'target'))
            }
            className="flex-1 min-w-0 h-8 px-2.5 rounded-lg text-xs font-semibold truncate cursor-pointer border"
            style={{
              backgroundColor:
                pickingSide === 'target'
                  ? accentColor
                  : isDark
                  ? '#2C2C2E'
                  : '#F2F2F7',
              color: pickingSide === 'target' ? '#FFFFFF' : textColor,
              borderColor: 'transparent',
            }}
          >
            {targetLabel}
          </button>
        </div>

        <button
          type="button"
          onClick={() => runTranslate('preview')}
          disabled={isTranslating || !currentText.trim()}
          className="h-8 px-3 rounded-lg text-xs font-semibold text-white flex items-center gap-1 cursor-pointer disabled:opacity-40 shrink-0"
          style={{ backgroundColor: accentColor }}
        >
          {isTranslating ? (
            <Loader2 className="w-3.5 h-3.5 animate-spin" />
          ) : (
            <span>Traduire</span>
          )}
        </button>

        <button
          type="button"
          onClick={onClose}
          aria-label="Fermer la traduction"
          className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0 cursor-pointer"
          style={{ color: mutedColor }}
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Expandable Language Selection Grid */}
      {pickingSide && (
        <div className="grid grid-cols-3 sm:grid-cols-4 gap-1 pt-1 max-h-[120px] overflow-y-auto">
          {TRANSLATE_LANGUAGES.filter(
            (lang) => pickingSide === 'source' || lang.code !== 'auto'
          ).map((lang) => {
            const active =
              pickingSide === 'source'
                ? sourceLang === lang.code
                : targetLang === lang.code;
            return (
              <button
                key={lang.code}
                type="button"
                onClick={() => {
                  if (pickingSide === 'source') {
                    onChangeSourceLang(lang.code);
                  } else {
                    onChangeTargetLang(lang.code);
                  }
                  setPickingSide(null);
                }}
                className="h-8 px-2 rounded-lg text-[11px] font-medium truncate flex items-center justify-between gap-1 cursor-pointer"
                style={{
                  backgroundColor: active
                    ? accentColor
                    : isDark
                    ? '#2C2C2E'
                    : '#F2F2F7',
                  color: active ? '#FFFFFF' : textColor,
                }}
              >
                <span className="truncate">{lang.label}</span>
                {active && <Check className="w-3 h-3 shrink-0" />}
              </button>
            );
          })}
        </div>
      )}

      {/* Long-pressed message translation context while replying */}
      {replyContext && !pickingSide && (
        <div
          className="rounded-xl px-2.5 py-1.5 text-[12px] flex items-start justify-between gap-2"
          style={{
            backgroundColor: isDark ? '#2C2C2E' : '#F2F2F7',
          }}
        >
          <div className="min-w-0 flex-1">
            <span className="font-semibold" style={{ color: accentColor }}>
              Traduction :{' '}
            </span>
            <span className="break-words">{replyContext.translatedIncoming}</span>
          </div>
          <button
            type="button"
            onClick={onClearReplyContext}
            aria-label="Effacer le contexte"
            className="shrink-0 opacity-60 hover:opacity-100 cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Translation output + Insert / Send reply actions */}
      {translatedPreview && !pickingSide && (
        <div
          className="rounded-xl px-2.5 py-1.5 flex items-center justify-between gap-2 border"
          style={{
            backgroundColor: isDark ? '#1D1D1F' : '#FAFAFC',
            borderColor,
          }}
        >
          <p className="text-[12px] font-medium break-words flex-1 min-w-0">
            {translatedPreview}
          </p>
          <div className="flex items-center gap-1 shrink-0">
            <button
              type="button"
              onClick={() => {
                onApplyTranslation(translatedPreview);
                setTranslatedPreview('');
              }}
              className="h-7 px-2 rounded-md text-[11px] font-semibold cursor-pointer"
              style={{
                backgroundColor: isDark ? '#3A3A3D' : '#E5E5EA',
                color: textColor,
              }}
            >
              Insérer
            </button>
            <button
              type="button"
              onClick={() => {
                onSendTranslation(translatedPreview);
                setTranslatedPreview('');
              }}
              className="h-7 px-2.5 rounded-md text-[11px] font-semibold text-white flex items-center gap-1 cursor-pointer"
              style={{ backgroundColor: accentColor }}
            >
              <Send className="w-3 h-3" />
              <span>Envoyer</span>
            </button>
          </div>
        </div>
      )}

      {errorMsg && (
        <p className="text-[11px] text-[#FF3B30] px-1">{errorMsg}</p>
      )}
    </div>
  );
};
