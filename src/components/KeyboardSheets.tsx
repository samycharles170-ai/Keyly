import React, { useState } from 'react';
import { Check, ExternalLink, Globe, ShieldCheck, X } from 'lucide-react';
import type {
  PermissionRequestResult,
  SystemKeyboardStatus,
} from '../native/systemKeyboardBridge';
import { PWAInstallButton } from './PWAInstallButton';

export type KeyboardLayoutId = 'system' | 'keyly-azerty' | 'keyly-qwerty';

interface ActivationSheetProps {
  isOpen: boolean;
  systemStatus: SystemKeyboardStatus;
  permissionResult: PermissionRequestResult | null;
  fullAccess: boolean;
  onRequestPermissions: () => Promise<void>;
  onOpenSystemEnable: () => Promise<void>;
  onRefreshStatus: () => Promise<void>;
  onToggleFullAccess: (value: boolean) => void;
  onProceedToSelect: () => void;
  onEnterPreviewMode: () => void;
  onClose: () => void;
}

export const ActivationSheet: React.FC<ActivationSheetProps> = ({
  isOpen,
  systemStatus,
  permissionResult,
  fullAccess,
  onRequestPermissions,
  onOpenSystemEnable,
  onRefreshStatus,
  onToggleFullAccess,
  onProceedToSelect,
  onEnterPreviewMode,
  onClose,
}) => {
  const [busy, setBusy] = useState(false);

  if (!isOpen) return null;

  const isNative = systemStatus.isNativeHost;
  const isSystemEnabled = systemStatus.isEnabledInSystem;

  const handleOpenSettings = async () => {
    setBusy(true);
    try {
      await onRequestPermissions();
      await onOpenSystemEnable();
    } finally {
      setBusy(false);
    }
  };

  const handlePermissionsOnly = async () => {
    setBusy(true);
    try {
      await onRequestPermissions();
      await onRefreshStatus();
    } finally {
      setBusy(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/25 backdrop-blur-[2px] transition-opacity"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="activation-sheet-title"
    >
      <div
        className="w-full sm:max-w-md bg-white rounded-t-[28px] sm:rounded-[28px] px-6 pt-3 pb-8 shadow-[0_-12px_40px_rgba(0,0,0,0.08)] sm:shadow-[0_20px_60px_rgba(0,0,0,0.12)] border border-[#F0F0F2] max-h-[90dvh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="w-10 h-1 bg-[#E5E7EB] rounded-full mx-auto mb-5 sm:hidden" />

        <div className="flex items-start justify-between gap-4 mb-5">
          <div>
            <h2
              id="activation-sheet-title"
              className="text-lg font-semibold tracking-tight text-[#111111]"
            >
              Activer le clavier système
            </h2>
            <p className="text-sm text-[#71717A] mt-1 leading-relaxed">
              {isNative
                ? 'Ouvrez les réglages du téléphone et accordez les autorisations nécessaires.'
                : 'Les navigateurs bloquent l’accès aux claviers système. Demandez les autorisations locales ou installez le build natif.'}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fermer"
            className="min-h-[44px] min-w-[44px] -mr-2 -mt-1 flex items-center justify-center rounded-full text-[#71717A] hover:text-[#111111] hover:bg-[#F5F5F7] transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="divide-y divide-[#F0F0F2] border border-[#EFEFF2] rounded-2xl bg-[#FAFAFB] px-4">
          <div className="flex items-center justify-between py-3.5 gap-3">
            <div>
              <div className="text-sm font-medium text-[#111111]">Statut système</div>
              <div className="text-xs text-[#71717A] mt-0.5">
                {isNative
                  ? isSystemEnabled
                    ? 'Keyly est activé dans les claviers du téléphone'
                    : 'Non activé dans Réglages > Clavier'
                  : 'Navigateur Web (service clavier Android/iOS requis)'}
              </div>
            </div>
            <span className="text-xs font-semibold text-[#111111] shrink-0">
              {isNative ? (isSystemEnabled ? 'Activé' : 'Inactif') : 'Web'}
            </span>
          </div>

          <div className="flex items-center justify-between py-3.5 gap-3">
            <div>
              <div className="text-sm font-medium text-[#111111]">
                Autorisations (Presse-papier & Médias)
              </div>
              <div className="text-xs text-[#71717A] mt-0.5">
                {systemStatus.hasFullAccessOrMedia || permissionResult?.clipboardGranted
                  ? 'Accès autorisé'
                  : 'Demander l’autorisation au système'}
              </div>
            </div>
            <button
              type="button"
              disabled={busy}
              onClick={handlePermissionsOnly}
              className="min-h-[36px] px-3.5 rounded-full bg-[#111111] text-white text-xs font-medium hover:bg-[#27272A] disabled:opacity-50 cursor-pointer shrink-0 flex items-center gap-1.5"
            >
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>Autoriser</span>
            </button>
          </div>

          <div className="flex items-center justify-between py-3.5 gap-4">
            <div>
              <div className="text-sm font-medium text-[#111111]">Retour tactile</div>
              <div className="text-xs text-[#71717A] mt-0.5">
                Sons discrets lors de la frappe
              </div>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={fullAccess}
              aria-label="Activer le retour tactile"
              onClick={() => onToggleFullAccess(!fullAccess)}
              className={`relative inline-flex h-7 w-12 shrink-0 cursor-pointer items-center rounded-full transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#111111] ${
                fullAccess ? 'bg-[#111111]' : 'bg-[#D4D4D8]'
              }`}
            >
              <span
                className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-sm transition-transform duration-200 ${
                  fullAccess ? 'translate-x-6' : 'translate-x-1'
                }`}
              />
            </button>
          </div>
        </div>

        {permissionResult && (
          <p className="mt-3 text-xs text-[#52525B] leading-relaxed px-1">
            {permissionResult.message}
          </p>
        )}

        <div className="mt-5 flex flex-col gap-2.5">
          {isNative ? (
            <>
              <button
                type="button"
                disabled={busy}
                onClick={handleOpenSettings}
                className="w-full min-h-[48px] px-5 rounded-full bg-[#111111] text-white text-sm font-medium hover:bg-[#27272A] flex items-center justify-center gap-2 cursor-pointer"
              >
                <span>Ouvrir les réglages clavier du téléphone</span>
                <ExternalLink className="w-4 h-4" />
              </button>

              {isSystemEnabled && (
                <button
                  type="button"
                  onClick={onProceedToSelect}
                  className="w-full min-h-[46px] rounded-full border border-[#E4E4E7] text-[#111111] text-sm font-medium hover:bg-[#FAFAFB] cursor-pointer"
                >
                  Sélectionner le clavier maintenant
                </button>
              )}
            </>
          ) : (
            <>
              <PWAInstallButton variant="row" />
              <button
                type="button"
                onClick={onEnterPreviewMode}
                className="w-full min-h-[48px] rounded-full bg-[#111111] text-white text-sm font-medium hover:bg-[#27272A] cursor-pointer"
              >
                Configurer & tester dans l’application
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

interface SelectionSheetProps {
  isOpen: boolean;
  systemStatus: SystemKeyboardStatus;
  selectedLayout: KeyboardLayoutId;
  onSelectLayout: (layout: KeyboardLayoutId) => void;
  onOpenSystemSelect: () => Promise<void>;
  onRequestEnable: () => void;
  onClose: () => void;
}

export const SelectionSheet: React.FC<SelectionSheetProps> = ({
  isOpen,
  systemStatus,
  selectedLayout,
  onSelectLayout,
  onOpenSystemSelect,
  onRequestEnable,
  onClose,
}) => {
  const [busy, setBusy] = useState(false);

  if (!isOpen) return null;

  const isNative = systemStatus.isNativeHost;
  const options: { id: KeyboardLayoutId; label: string; sub: string }[] = [
    {
      id: 'keyly-azerty',
      label: 'Keyly · Français',
      sub: 'Disposition AZERTY avec accents et symboles',
    },
    {
      id: 'keyly-qwerty',
      label: 'Keyly · International',
      sub: 'Disposition QWERTY complète',
    },
  ];

  const handleSystemPicker = async () => {
    setBusy(true);
    try {
      await onOpenSystemSelect();
    } finally {
      setBusy(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/25 backdrop-blur-[2px] transition-opacity"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="selection-sheet-title"
    >
      <div
        className="w-full sm:max-w-md bg-white rounded-t-[28px] sm:rounded-[28px] px-5 pt-3 pb-7 shadow-[0_-12px_40px_rgba(0,0,0,0.08)] sm:shadow-[0_20px_60px_rgba(0,0,0,0.12)] border border-[#F0F0F2] max-h-[90dvh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="w-10 h-1 bg-[#E5E7EB] rounded-full mx-auto mb-5 sm:hidden" />

        <div className="flex items-start justify-between gap-4 mb-5 px-1">
          <div>
            <h2
              id="selection-sheet-title"
              className="text-lg font-semibold tracking-tight text-[#111111]"
            >
              Sélectionnez le clavier
            </h2>
            <p className="text-sm text-[#71717A] mt-1">
              {isNative
                ? 'Appelez le sélecteur système du téléphone puis choisissez votre disposition.'
                : 'Choisissez la disposition Keyly à personnaliser et tester.'}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fermer"
            className="min-h-[44px] min-w-[44px] -mr-2 -mt-1 flex items-center justify-center rounded-full text-[#71717A] hover:text-[#111111] hover:bg-[#F5F5F7] transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {isNative && !systemStatus.isEnabledInSystem && (
          <div className="mb-4 px-4 py-3 rounded-2xl bg-[#FAFAFB] border border-[#EFEFF2] flex items-center justify-between gap-3">
            <p className="text-xs text-[#52525B] leading-snug">
              Activez d’abord Keyly dans les réglages système Android/iOS.
            </p>
            <button
              type="button"
              onClick={onRequestEnable}
              className="shrink-0 px-3 py-1.5 rounded-full bg-[#111111] text-white text-xs font-medium hover:bg-[#27272A] cursor-pointer"
            >
              Activer
            </button>
          </div>
        )}

        {isNative && (
          <button
            type="button"
            disabled={busy}
            onClick={handleSystemPicker}
            className="w-full min-h-[50px] mb-3 px-4 rounded-2xl bg-[#111111] text-white text-sm font-medium flex items-center justify-between gap-3 hover:bg-[#27272A] cursor-pointer"
          >
            <span>Ouvrir le sélecteur clavier du téléphone</span>
            <ExternalLink className="w-4 h-4 shrink-0" />
          </button>
        )}

        <div className="space-y-2">
          {options.map((option) => {
            const isSelected = selectedLayout === option.id;

            return (
              <button
                key={option.id}
                type="button"
                onClick={() => {
                  onSelectLayout(option.id);
                  onClose();
                }}
                className={`w-full min-h-[56px] px-4 py-3 rounded-2xl border text-left flex items-center justify-between gap-3 transition-colors cursor-pointer ${
                  isSelected
                    ? 'bg-[#111111] border-[#111111] text-white'
                    : 'bg-white border-[#EAECEF] text-[#111111] hover:bg-[#FAFAFB]'
                }`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <Globe
                    className={`w-4 h-4 shrink-0 ${
                      isSelected ? 'text-white/80' : 'text-[#71717A]'
                    }`}
                  />
                  <div className="min-w-0">
                    <div className="text-sm font-medium truncate">{option.label}</div>
                    <div
                      className={`text-xs truncate ${
                        isSelected ? 'text-white/70' : 'text-[#71717A]'
                      }`}
                    >
                      {option.sub}
                    </div>
                  </div>
                </div>
                {isSelected && <Check className="w-4 h-4 shrink-0 text-white" />}
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={onClose}
          className="w-full min-h-[46px] mt-4 rounded-full border border-[#E4E4E7] text-[#111111] text-sm font-medium hover:bg-[#FAFAFB] transition-colors cursor-pointer"
        >
          Fermer
        </button>
      </div>
    </div>
  );
};
