import { useCallback, useEffect, useState } from 'react';
import { Check, ChevronRight } from 'lucide-react';
import { FloatingKeyboardVisual } from './components/FloatingKeyboardVisual';
import {
  ActivationSheet,
  SelectionSheet,
  type KeyboardLayoutId,
} from './components/KeyboardSheets';
import { KeyboardWorkspace } from './components/KeyboardWorkspace';
import { PWAInstallButton } from './components/PWAInstallButton';
import {
  initCapacitorAndroid,
  registerAndroidAppListeners,
} from './native/capacitorAndroid';
import {
  detectNativeHost,
  getSystemKeyboardStatus,
  loadSavedKeyboardConfig,
  openSystemEnableKeyboard,
  openSystemSelectKeyboard,
  requestSystemPermissions,
  type PermissionRequestResult,
  type SystemKeyboardStatus,
} from './native/systemKeyboardBridge';

export default function App() {
  const savedConfig = loadSavedKeyboardConfig();
  const initialHost = detectNativeHost();

  const [systemStatus, setSystemStatus] = useState<SystemKeyboardStatus>({
    platform: initialHost.platform,
    isNativeHost: initialHost.isNativeHost,
    isEnabledInSystem: false,
    isSelectedAsDefault: false,
    hasFullAccessOrMedia: false,
    clipboardPermission: 'prompt',
    lastCheckedAt: Date.now(),
  });
  const [permissionResult, setPermissionResult] =
    useState<PermissionRequestResult | null>(null);

  const [fullAccess, setFullAccess] = useState(savedConfig?.soundEnabled ?? true);
  const [selectedLayout, setSelectedLayout] = useState<KeyboardLayoutId>(
    savedConfig?.layout ?? 'keyly-azerty'
  );
  const [activeSheet, setActiveSheet] = useState<'activation' | 'selection' | null>(
    null
  );
  const [enteredWorkspace, setEnteredWorkspace] = useState(false);
  const [tapCount, setTapCount] = useState(0);

  const refreshSystemStatus = useCallback(async () => {
    const next = await getSystemKeyboardStatus();
    setSystemStatus(next);
    if (next.isSelectedAsDefault && next.isNativeHost) {
      setEnteredWorkspace(true);
    }
  }, []);

  useEffect(() => {
    const cleanupAndroid = initCapacitorAndroid();
    refreshSystemStatus();
    const handleResume = () => {
      refreshSystemStatus();
    };
    window.addEventListener('focus', handleResume);
    document.addEventListener('visibilitychange', handleResume);
    return () => {
      cleanupAndroid();
      window.removeEventListener('focus', handleResume);
      document.removeEventListener('visibilitychange', handleResume);
    };
  }, [refreshSystemStatus]);

  useEffect(() => {
    if (enteredWorkspace) return;
    return registerAndroidAppListeners({
      onResume: refreshSystemStatus,
      onBackButton: () => {
        if (activeSheet !== null) {
          setActiveSheet(null);
          return true;
        }
        return false;
      },
    });
  }, [activeSheet, enteredWorkspace, refreshSystemStatus]);

  const handleRequestPermissions = useCallback(async () => {
    const res = await requestSystemPermissions();
    setPermissionResult(res);
    await refreshSystemStatus();
  }, [refreshSystemStatus]);

  const handleClickActivateButton = async () => {
    if (systemStatus.isNativeHost) {
      await handleRequestPermissions();
      await openSystemEnableKeyboard();
    }
    setActiveSheet('activation');
  };

  const handleClickSelectButton = async () => {
    if (systemStatus.isNativeHost) {
      await openSystemSelectKeyboard();
      await refreshSystemStatus();
    }
    setActiveSheet('selection');
  };

  const handleSelectLayout = (layout: KeyboardLayoutId) => {
    setSelectedLayout(layout);
    setActiveSheet(null);
    setEnteredWorkspace(true);
  };

  if (enteredWorkspace) {
    return (
      <KeyboardWorkspace
        layout={selectedLayout}
        soundEnabled={fullAccess}
        onChangeLayout={setSelectedLayout}
        onChangeSound={setFullAccess}
        onBackToSetup={() => setEnteredWorkspace(false)}
      />
    );
  }

  const isNativeEnabled = systemStatus.isNativeHost && systemStatus.isEnabledInSystem;
  const isNativeSelected =
    systemStatus.isNativeHost && systemStatus.isSelectedAsDefault;

  return (
    <main className="min-h-[100dvh] w-full bg-white text-[#111111] flex flex-col justify-between px-6 pt-[calc(2rem+env(safe-area-inset-top))] pb-[calc(2rem+env(safe-area-inset-bottom))] sm:pt-12 sm:pb-12">
      {/* Top bar with centered wordmark and discreet PWA install trigger */}
      <header className="w-full max-w-md mx-auto flex items-center justify-between shrink-0">
        <span className="w-20" aria-hidden="true" />
        <span className="text-[19px] font-bold tracking-[-0.02em] text-[#111111] whitespace-nowrap">
          Keyly
        </span>
        <div className="w-20 flex justify-end">
          <PWAInstallButton variant="compact" />
        </div>
      </header>

      {/* Centered Apple-clean keyboard visual + concise editorial copy */}
      <section className="flex-1 flex flex-col items-center justify-center py-8">
        <div className="mb-10 sm:mb-12">
          <FloatingKeyboardVisual
            isEnabled={isNativeEnabled || permissionResult?.clipboardGranted === true}
            isSelected={isNativeSelected}
            onKeyTap={() => setTapCount((c) => c + 1)}
          />
        </div>

        <div className="flex flex-col items-center text-center max-w-[300px]">
          <span className="text-[13px] font-medium text-[#8E8E93] mb-2">
            @keyly
          </span>

          <p className="text-[15px] leading-[1.45] font-medium text-[#111111] text-balance">
            {systemStatus.isNativeHost
              ? isNativeSelected
                ? 'Clavier système Keyly actif, ouvrez votre espace de personnalisation'
                : isNativeEnabled
                ? 'Clavier activé dans le système, sélectionnez-le ci-dessous'
                : 'Activez et autorisez Keyly dans les réglages du téléphone'
              : 'Installez l’application ou ouvrez le sélecteur pour personnaliser votre clavier'}
          </p>

          <p className="text-[13px] text-[#8E8E93] mt-3 tabular-nums">
            {systemStatus.isNativeHost
              ? isNativeSelected
                ? `Clavier système actif${tapCount > 0 ? ` · ${tapCount} frappes` : ''}`
                : isNativeEnabled
                ? 'Étape 2 sur 2 · Sélection système requise'
                : 'Étape 1 sur 2 · Réglages système'
              : `Mode navigateur${tapCount > 0 ? ` · ${tapCount} frappes` : ''}`}
          </p>
        </div>
      </section>

      {/* Bottom stacked buttons: Activer le clavier, then Sélectionnez le clavier */}
      <footer className="w-full max-w-[340px] mx-auto flex flex-col gap-3 shrink-0">
        <button
          type="button"
          onClick={handleClickActivateButton}
          className={`w-full min-h-[54px] px-6 rounded-full flex items-center justify-between text-[15px] font-medium transition-colors duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#111111] ${
            !isNativeEnabled
              ? 'bg-[#111111] text-white hover:bg-[#27272A]'
              : 'bg-[#F5F5F7] text-[#111111] border border-[#E6E6EA] hover:bg-[#ECECEF]'
          }`}
        >
          <span className="whitespace-nowrap">Activer le clavier</span>
          {isNativeEnabled ? (
            <Check className="w-4 h-4 text-[#111111] shrink-0" aria-hidden="true" />
          ) : (
            <ChevronRight className="w-4 h-4 text-white/75 shrink-0" aria-hidden="true" />
          )}
        </button>

        <button
          type="button"
          onClick={handleClickSelectButton}
          className={`w-full min-h-[54px] px-6 rounded-full flex items-center justify-between text-[15px] font-medium transition-colors duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#111111] ${
            isNativeEnabled && !isNativeSelected
              ? 'bg-[#111111] text-white hover:bg-[#27272A]'
              : 'bg-white text-[#111111] border border-[#E5E7EB] hover:bg-[#FAFAFB]'
          }`}
        >
          <span className="whitespace-nowrap">Sélectionnez le clavier</span>
          {isNativeSelected ? (
            <Check className="w-4 h-4 text-[#111111] shrink-0" aria-hidden="true" />
          ) : (
            <ChevronRight
              className={`w-4 h-4 shrink-0 ${
                isNativeEnabled ? 'text-white/75' : 'text-[#8E8E93]'
              }`}
              aria-hidden="true"
            />
          )}
        </button>
      </footer>

      <ActivationSheet
        isOpen={activeSheet === 'activation'}
        systemStatus={systemStatus}
        permissionResult={permissionResult}
        fullAccess={fullAccess}
        onRequestPermissions={handleRequestPermissions}
        onOpenSystemEnable={async () => {
          await openSystemEnableKeyboard();
          await refreshSystemStatus();
        }}
        onRefreshStatus={refreshSystemStatus}
        onToggleFullAccess={setFullAccess}
        onProceedToSelect={() => {
          setActiveSheet('selection');
          if (systemStatus.isNativeHost) {
            openSystemSelectKeyboard();
          }
        }}
        onEnterPreviewMode={() => {
          setActiveSheet(null);
          setEnteredWorkspace(true);
        }}
        onClose={() => setActiveSheet(null)}
      />

      <SelectionSheet
        isOpen={activeSheet === 'selection'}
        systemStatus={systemStatus}
        selectedLayout={selectedLayout}
        onSelectLayout={handleSelectLayout}
        onOpenSystemSelect={async () => {
          await openSystemSelectKeyboard();
          await refreshSystemStatus();
        }}
        onRequestEnable={() => setActiveSheet('activation')}
        onClose={() => setActiveSheet(null)}
      />
    </main>
  );
}
