import React, { useState } from 'react';
import { Download, Share, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';

export const PWAInstallButton: React.FC<{ variant?: 'compact' | 'row' }> = ({
  variant = 'compact',
}) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);

  if (isInstalled) {
    return null;
  }

  const handlePress = async () => {
    if (isInstallable) {
      await install();
      return;
    }
    setShowGuide(true);
  };

  return (
    <>
      {variant === 'row' ? (
        <button
          type="button"
          onClick={handlePress}
          className="w-full min-h-[48px] px-5 rounded-full border border-[#E5E7EB] bg-white text-[#111111] text-[14px] font-medium flex items-center justify-center gap-2 hover:bg-[#FAFAFB] cursor-pointer"
        >
          <Download className="w-4 h-4 shrink-0" />
          <span>Installer l’application</span>
        </button>
      ) : (
        <button
          type="button"
          onClick={handlePress}
          aria-label="Installer l’application"
          className="min-h-[36px] px-3 rounded-full border border-[#E5E7EB] bg-white text-[#111111] text-xs font-medium flex items-center gap-1.5 hover:bg-[#F5F5F7] cursor-pointer whitespace-nowrap"
        >
          <Download className="w-3.5 h-3.5 shrink-0" />
          <span>Installer</span>
        </button>
      )}

      {showGuide && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/30 p-0 sm:p-4"
          onClick={() => setShowGuide(false)}
          role="dialog"
          aria-modal="true"
          aria-labelledby="pwa-install-title"
        >
          <div
            className="w-full sm:max-w-sm rounded-t-[26px] sm:rounded-[26px] bg-white p-6 shadow-xl border border-[#F0F0F2]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3 mb-3">
              <h3 id="pwa-install-title" className="text-base font-semibold text-[#111111]">
                Installer Keyly sur votre téléphone
              </h3>
              <button
                type="button"
                onClick={() => setShowGuide(false)}
                aria-label="Fermer"
                className="min-h-[36px] min-w-[36px] -mr-1 -mt-1 rounded-full flex items-center justify-center text-[#8E8E93] hover:text-[#111111] hover:bg-[#F5F5F7]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {isIOS ? (
              <ol className="space-y-2 text-sm text-[#52525B] leading-relaxed">
                <li className="flex items-center gap-2">
                  <span className="font-semibold text-[#111111]">1.</span>
                  <span>Appuyez sur</span>
                  <Share className="w-4 h-4 text-[#007AFF] inline shrink-0" />
                  <strong className="text-[#111111]">Partager</strong>
                  <span>dans Safari.</span>
                </li>
                <li>
                  <span className="font-semibold text-[#111111]">2.</span> Sélectionnez{' '}
                  <strong className="text-[#111111]">Sur l’écran d’accueil</strong>.
                </li>
                <li>
                  <span className="font-semibold text-[#111111]">3.</span> Appuyez sur{' '}
                  <strong className="text-[#111111]">Ajouter</strong>.
                </li>
              </ol>
            ) : (
              <p className="text-sm text-[#52525B] leading-relaxed">
                Ouvrez le menu de votre navigateur (⋮) puis choisissez{' '}
                <strong className="text-[#111111]">Installer l’application</strong> ou{' '}
                <strong className="text-[#111111]">Ajouter à l’écran d’accueil</strong>.
              </p>
            )}

            <button
              type="button"
              onClick={() => setShowGuide(false)}
              className="mt-5 w-full min-h-[46px] rounded-full bg-[#111111] text-white text-sm font-medium hover:bg-[#27272A] cursor-pointer"
            >
              Compris
            </button>
          </div>
        </div>
      )}
    </>
  );
};
