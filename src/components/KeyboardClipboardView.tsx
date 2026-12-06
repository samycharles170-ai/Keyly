import React, { useState } from 'react';
import {
  Camera,
  Check,
  ChevronLeft,
  ClipboardPaste,
  Pin,
  Trash2,
} from 'lucide-react';
import { isBrailleArt } from '../utils/brailleArt';
import type { KeyboardThemePreset } from './InteractiveKeyboard';

export interface ClipboardItem {
  id: string;
  kind: 'text' | 'screenshot';
  content: string;
  label?: string;
  createdAt: string;
  pinned: boolean;
}

interface KeyboardClipboardViewProps {
  theme: KeyboardThemePreset;
  items: ClipboardItem[];
  onPasteItem: (item: ClipboardItem) => void;
  onTranslateText?: (text: string) => void;
  onTogglePinItems: (ids: string[]) => void;
  onDeleteItems: (ids: string[]) => void;
  onCaptureScreenshot: () => void;
  onPasteFromSystem: () => void;
  onBackToKeys: () => void;
}

type SelectionMode = 'none' | 'pin' | 'delete';

export const KeyboardClipboardView: React.FC<KeyboardClipboardViewProps> = ({
  theme,
  items,
  onPasteItem,
  onTranslateText,
  onTogglePinItems,
  onDeleteItems,
  onCaptureScreenshot,
  onPasteFromSystem,
  onBackToKeys,
}) => {
  const [mode, setMode] = useState<SelectionMode>('none');
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [showAll, setShowAll] = useState(true);
  const [translateTargetItem, setTranslateTargetItem] = useState<ClipboardItem | null>(null);
  const holdTimerRef = React.useRef<number | null>(null);
  const longPressedRef = React.useRef(false);

  const pinnedItems = items.filter((item) => item.pinned);
  const recentItems = items.filter((item) => !item.pinned);
  const displayedRecent = showAll ? recentItems : recentItems.slice(0, 3);

  const isDarkSurface = theme.isDark || theme.variant === 'dark-oled';
  const panelText = isDarkSurface ? '#F2F2F7' : '#111111';
  const mutedText = isDarkSurface ? '#A1A1AA' : '#636366';
  const headerBg = isDarkSurface ? '#242426' : '#E5E7EB';
  const bodyBg = isDarkSurface ? '#141416' : '#D8DAE0';

  const toggleSelect = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handlePinIconClick = () => {
    if (mode === 'pin') {
      if (selectedIds.length > 0) {
        onTogglePinItems(selectedIds);
      }
      setMode('none');
      setSelectedIds([]);
      return;
    }
    setMode('pin');
    setSelectedIds([]);
  };

  const handleTrashIconClick = () => {
    if (mode === 'delete') {
      if (selectedIds.length > 0) {
        onDeleteItems(selectedIds);
      }
      setMode('none');
      setSelectedIds([]);
      return;
    }
    setMode('delete');
    setSelectedIds([]);
  };

  const cancelSelection = () => {
    setMode('none');
    setSelectedIds([]);
  };

  const confirmSelection = () => {
    if (selectedIds.length > 0) {
      if (mode === 'pin') {
        onTogglePinItems(selectedIds);
      } else if (mode === 'delete') {
        onDeleteItems(selectedIds);
      }
    }
    cancelSelection();
  };

  const allSelectedArePinned =
    selectedIds.length > 0 &&
    selectedIds.every((id) => items.find((i) => i.id === id)?.pinned);

  const clearCardHold = () => {
    if (holdTimerRef.current !== null) {
      window.clearTimeout(holdTimerRef.current);
      holdTimerRef.current = null;
    }
  };

  const renderCard = (item: ClipboardItem) => {
    const isSelected = selectedIds.includes(item.id);
    const selectionColor = mode === 'delete' ? '#FF3B30' : '#007AFF';
    const showTranslateAction = translateTargetItem?.id === item.id;

    return (
      <div key={item.id} className="relative mb-2 break-inside-avoid">
        <button
          type="button"
          onPointerDown={() => {
            longPressedRef.current = false;
            clearCardHold();
            if (mode === 'none' && item.kind === 'text' && onTranslateText) {
              holdTimerRef.current = window.setTimeout(() => {
                longPressedRef.current = true;
                setTranslateTargetItem(item);
              }, 340);
            }
          }}
          onPointerUp={clearCardHold}
          onPointerCancel={clearCardHold}
          onContextMenu={(e) => {
            if (mode === 'none' && item.kind === 'text' && onTranslateText) {
              e.preventDefault();
              setTranslateTargetItem(item);
            }
          }}
          onClick={() => {
            if (longPressedRef.current) {
              longPressedRef.current = false;
              return;
            }
            if (showTranslateAction) {
              setTranslateTargetItem(null);
              return;
            }
            if (mode !== 'none') {
              toggleSelect(item.id);
            } else {
              onPasteItem(item);
            }
          }}
          className="relative w-full text-left rounded-[12px] overflow-hidden cursor-pointer block border transition-colors"
          style={{
            backgroundColor: '#FFFFFF',
            borderColor: isSelected ? selectionColor : 'rgba(0,0,0,0.08)',
            borderWidth: isSelected ? '2px' : '1px',
          }}
        >
          {/* Selection or Pin indicator */}
          {(item.pinned || mode !== 'none') && (
            <div className="absolute top-1.5 right-1.5 z-10 flex items-center gap-1">
              {item.pinned && mode === 'none' && (
                <span className="w-5 h-5 rounded-full bg-[#007AFF] text-white flex items-center justify-center">
                  <Pin className="w-3 h-3" />
                </span>
              )}
              {mode !== 'none' && (
                <span
                  className="w-5 h-5 rounded-full border flex items-center justify-center"
                  style={{
                    backgroundColor: isSelected ? selectionColor : 'rgba(255,255,255,0.9)',
                    borderColor: isSelected ? selectionColor : '#9CA3AF',
                  }}
                >
                  {isSelected && <Check className="w-3 h-3 text-white stroke-[3]" />}
                </span>
              )}
            </div>
          )}

          {item.kind === 'screenshot' ? (
            <div className="w-full bg-[#F2F2F7]">
              <img
                src={item.content}
                alt={item.label || 'Capture d’écran'}
                referrerPolicy="no-referrer"
                className="w-full h-auto max-h-[156px] object-cover block"
              />
            </div>
          ) : isBrailleArt(item.content) ? (
            <div className="p-2 overflow-x-auto bg-white">
              <pre className="keyly-braille-pre text-[6px] leading-[1.06] text-[#111111] whitespace-pre m-0">
                {item.content}
              </pre>
            </div>
          ) : (
            <div className="keyly-keyboard-font p-2.5 text-[12px] leading-[1.35] font-medium text-[#1F2328] break-words line-clamp-6">
              {item.content}
            </div>
          )}
        </button>

        {showTranslateAction && onTranslateText && (
          <div className="mt-1 flex items-center gap-1">
            <button
              type="button"
              onClick={() => {
                onTranslateText(item.content);
                setTranslateTargetItem(null);
              }}
              className="flex-1 h-7 px-2 rounded-lg bg-[#111111] text-white text-[11px] font-semibold cursor-pointer"
            >
              Traduire
            </button>
            <button
              type="button"
              onClick={() => setTranslateTargetItem(null)}
              className="h-7 px-2 rounded-lg bg-white text-[#636366] text-[11px] font-medium border border-[#E5E5EA] cursor-pointer"
            >
              ×
            </button>
          </div>
        )}
      </div>
    );
  };

  return (
    <div
      className="flex flex-col rounded-[14px] overflow-hidden"
      style={{ backgroundColor: bodyBg }}
    >
      {/* Top Header matching Screenshot: < Presse-papier   [Pin] [Trash] */}
      <div
        className="flex items-center justify-between px-2.5 py-2.5"
        style={{ backgroundColor: headerBg }}
      >
        <div className="flex items-center gap-1.5 min-w-0">
          <button
            type="button"
            onClick={onBackToKeys}
            aria-label="Retour au clavier"
            className="w-8 h-8 rounded-full flex items-center justify-center cursor-pointer hover:bg-black/10"
            style={{ color: panelText }}
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <span
            className="text-[16px] font-semibold tracking-tight truncate"
            style={{ color: panelText }}
          >
            {mode === 'pin'
              ? selectedIds.length > 0
                ? `${selectedIds.length} sélectionné(s)`
                : 'Sélectionner à épingler'
              : mode === 'delete'
              ? selectedIds.length > 0
                ? `${selectedIds.length} sélectionné(s)`
                : 'Sélectionner à supprimer'
              : 'Presse-papier'}
          </span>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          {mode !== 'none' ? (
            <>
              <button
                type="button"
                onClick={cancelSelection}
                className="h-8 px-2.5 rounded-full text-[12px] font-medium cursor-pointer"
                style={{
                  backgroundColor: isDarkSurface
                    ? 'rgba(255,255,255,0.12)'
                    : 'rgba(0,0,0,0.08)',
                  color: panelText,
                }}
              >
                Annuler
              </button>
              <button
                type="button"
                onClick={confirmSelection}
                disabled={selectedIds.length === 0}
                className="h-8 px-3 rounded-full text-[12px] font-semibold text-white cursor-pointer disabled:opacity-40"
                style={{
                  backgroundColor: mode === 'delete' ? '#FF3B30' : '#007AFF',
                }}
              >
                {mode === 'delete'
                  ? 'Supprimer'
                  : allSelectedArePinned
                  ? 'Désépingler'
                  : 'Épingler'}
              </button>
            </>
          ) : (
            <>
              <button
                type="button"
                onClick={onPasteFromSystem}
                title="Coller du presse-papier"
                aria-label="Coller du presse-papier"
                className="w-8 h-8 rounded-full flex items-center justify-center cursor-pointer hover:bg-black/10"
                style={{ color: mutedText }}
              >
                <ClipboardPaste className="w-[17px] h-[17px]" />
              </button>
              <button
                type="button"
                onClick={onCaptureScreenshot}
                title="Ajouter une capture"
                aria-label="Ajouter une capture"
                className="w-8 h-8 rounded-full flex items-center justify-center cursor-pointer hover:bg-black/10"
                style={{ color: mutedText }}
              >
                <Camera className="w-[17px] h-[17px]" />
              </button>
            </>
          )}

          {/* Pin Icon */}
          <button
            type="button"
            onClick={handlePinIconClick}
            title="Épingler au premier rang"
            aria-label="Épingler au premier rang"
            aria-pressed={mode === 'pin'}
            className="w-8 h-8 rounded-full flex items-center justify-center cursor-pointer"
            style={{
              backgroundColor: mode === 'pin' ? '#007AFF' : 'transparent',
              color: mode === 'pin' ? '#FFFFFF' : panelText,
            }}
          >
            <Pin className="w-[18px] h-[18px]" />
          </button>

          {/* Trash Icon */}
          <button
            type="button"
            onClick={handleTrashIconClick}
            title="Supprimer"
            aria-label="Supprimer"
            aria-pressed={mode === 'delete'}
            className="w-8 h-8 rounded-full flex items-center justify-center cursor-pointer"
            style={{
              backgroundColor: mode === 'delete' ? '#FF3B30' : 'transparent',
              color: mode === 'delete' ? '#FFFFFF' : panelText,
            }}
          >
            <Trash2 className="w-[18px] h-[18px]" />
          </button>
        </div>
      </div>

      {/* Scrollable Masonry Content Area */}
      <div className="h-[234px] overflow-y-auto px-2.5 py-2.5 space-y-3">
        {items.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-center px-4">
            <p className="text-[13px] font-medium" style={{ color: panelText }}>
              Aucun élément copié
            </p>
            <p className="text-[11px] mt-1" style={{ color: mutedText }}>
              Copiez un message ou prenez une capture d’écran pour les voir ici.
            </p>
          </div>
        ) : (
          <>
            {/* Pinned Section (1st rank) */}
            {pinnedItems.length > 0 && (
              <div>
                <div className="flex items-center justify-between mb-2 px-0.5">
                  <span
                    className="text-[13px] font-semibold"
                    style={{ color: panelText }}
                  >
                    Épinglés
                  </span>
                </div>
                <div className="columns-3 gap-2">
                  {pinnedItems.map((item) => renderCard(item))}
                </div>
              </div>
            )}

            {/* Récents Section with Afficher moins / Afficher plus */}
            {recentItems.length > 0 && (
              <div>
                <div className="flex items-center justify-between mb-2 px-0.5">
                  <span
                    className="text-[13px] font-semibold"
                    style={{ color: panelText }}
                  >
                    Récents
                  </span>
                  {recentItems.length > 3 && (
                    <button
                      type="button"
                      onClick={() => setShowAll((v) => !v)}
                      className="text-[12px] font-medium cursor-pointer"
                      style={{ color: panelText }}
                    >
                      {showAll ? 'Afficher moins' : 'Afficher plus'}
                    </button>
                  )}
                </div>

                <div className="columns-3 gap-2">
                  {displayedRecent.map((item) => renderCard(item))}
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};
