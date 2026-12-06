import { Capacitor, registerPlugin } from '@capacitor/core';
import type { KeyboardStyleConfig } from '../types/keyboard';
import type { FlexSymbolId } from '../components/FlexSolidIcons';
import type { KeyboardLayoutId } from '../components/KeyboardSheets';
import type { KeyboardThemeId } from '../components/InteractiveKeyboard';

export type NativePlatform = 'android' | 'ios' | 'web';

export type PermissionGrantState = 'granted' | 'denied' | 'prompt' | 'unsupported';

export interface SystemKeyboardStatus {
  platform: NativePlatform;
  isNativeHost: boolean;
  isEnabledInSystem: boolean;
  isSelectedAsDefault: boolean;
  hasFullAccessOrMedia: boolean;
  clipboardPermission: PermissionGrantState;
  lastCheckedAt: number;
}

export interface PermissionRequestResult {
  isNativeHost: boolean;
  mediaGranted: boolean;
  audioGranted: boolean;
  clipboardGranted: boolean;
  message: string;
}

export interface NativeSyncedKeyboardConfig {
  layout: KeyboardLayoutId;
  themeId: KeyboardThemeId;
  topSymbols: FlexSymbolId[];
  showNumberRow: boolean;
  soundEnabled: boolean;
  autoCaps: boolean;
  spacebarMode: 'language' | 'brand' | 'empty';
  styleConfig: KeyboardStyleConfig;
  backgroundImage: string | null;
  keyImage: string | null;
}

interface KeylyPluginInterface {
  getStatus?: () => Promise<Partial<SystemKeyboardStatus>> | string;
  requestPermissions?: () => Promise<Partial<PermissionRequestResult>> | string;
  openInputMethodSettings?: () => Promise<{ opened?: boolean }> | boolean;
  showInputMethodPicker?: () => Promise<{ opened?: boolean }> | boolean;
  saveConfig?: (payload: { configJson: string } | string) => Promise<void> | void;
  openExternalUrl?: (payload: { url: string }) => Promise<{ opened?: boolean }>;
}

const KeylyKeyboardPlugin = registerPlugin<KeylyPluginInterface>('KeylyKeyboard');

declare global {
  interface Window {
    KeylyNative?: {
      getStatus?: () => string;
      requestPermissions?: () => string;
      openInputMethodSettings?: () => boolean;
      showInputMethodPicker?: () => boolean;
      saveConfig?: (configJson: string) => void;
    };
    Capacitor?: {
      getPlatform?: () => string;
      isNativePlatform?: () => boolean;
      Plugins?: {
        KeylyKeyboard?: KeylyPluginInterface;
      };
    };
    webkit?: {
      messageHandlers?: {
        keylyKeyboard?: {
          postMessage: (body: { action: string; payload?: unknown }) => void;
        };
      };
    };
  }
}

const CONFIG_STORAGE_KEY = 'keyly.native.config.v1';

export function detectNativeHost(): {
  platform: NativePlatform;
  isNativeHost: boolean;
  capacitorPlugin: KeylyPluginInterface | null;
  androidBridge: Window['KeylyNative'] | null;
  iosHandler: NonNullable<NonNullable<Window['webkit']>['messageHandlers']>['keylyKeyboard'] | null;
} {
  if (typeof window === 'undefined') {
    return {
      platform: 'web',
      isNativeHost: false,
      capacitorPlugin: null,
      androidBridge: null,
      iosHandler: null,
    };
  }

  const isCapNative = Capacitor.isNativePlatform();
  const capPlatform = Capacitor.getPlatform();
  const capacitorPlugin = isCapNative
    ? KeylyKeyboardPlugin
    : window.Capacitor?.Plugins?.KeylyKeyboard ?? null;
  const androidBridge = window.KeylyNative ?? null;
  const iosHandler = window.webkit?.messageHandlers?.keylyKeyboard ?? null;

  if (capPlatform === 'android' || androidBridge) {
    return {
      platform: 'android',
      isNativeHost: Boolean(isCapNative || capacitorPlugin || androidBridge),
      capacitorPlugin,
      androidBridge,
      iosHandler: null,
    };
  }

  if (capPlatform === 'ios' || iosHandler) {
    return {
      platform: 'ios',
      isNativeHost: Boolean(isCapNative || capacitorPlugin || iosHandler),
      capacitorPlugin,
      androidBridge: null,
      iosHandler,
    };
  }

  const ua = window.navigator.userAgent.toLowerCase();
  const uaPlatform: NativePlatform = /android/.test(ua)
    ? 'android'
    : /iphone|ipad|ipod/.test(ua)
    ? 'ios'
    : 'web';

  return {
    platform: uaPlatform,
    isNativeHost: false,
    capacitorPlugin: null,
    androidBridge: null,
    iosHandler: null,
  };
}

async function queryBrowserClipboardPermission(): Promise<PermissionGrantState> {
  if (typeof navigator === 'undefined') return 'unsupported';
  try {
    if (navigator.permissions?.query) {
      const status = await navigator.permissions.query({
        name: 'clipboard-read' as PermissionName,
      });
      return status.state as PermissionGrantState;
    }
  } catch {
    // Safari / Firefox do not expose clipboard-read in navigator.permissions
  }
  return navigator.clipboard ? 'prompt' : 'unsupported';
}

export async function getSystemKeyboardStatus(): Promise<SystemKeyboardStatus> {
  const host = detectNativeHost();
  const clipboardPermission = await queryBrowserClipboardPermission();

  if (host.capacitorPlugin?.getStatus) {
    try {
      const raw = await host.capacitorPlugin.getStatus();
      const parsed = typeof raw === 'string' ? JSON.parse(raw) : raw;
      return {
        platform: host.platform,
        isNativeHost: true,
        isEnabledInSystem: Boolean(parsed?.isEnabledInSystem),
        isSelectedAsDefault: Boolean(parsed?.isSelectedAsDefault),
        hasFullAccessOrMedia: Boolean(parsed?.hasFullAccessOrMedia),
        clipboardPermission,
        lastCheckedAt: Date.now(),
      };
    } catch {
      // Fallback below
    }
  }

  if (host.androidBridge?.getStatus) {
    try {
      const parsed = JSON.parse(host.androidBridge.getStatus());
      return {
        platform: 'android',
        isNativeHost: true,
        isEnabledInSystem: Boolean(parsed?.isEnabledInSystem),
        isSelectedAsDefault: Boolean(parsed?.isSelectedAsDefault),
        hasFullAccessOrMedia: Boolean(parsed?.hasFullAccessOrMedia),
        clipboardPermission,
        lastCheckedAt: Date.now(),
      };
    } catch {
      // Fallback below
    }
  }

  return {
    platform: host.platform,
    isNativeHost: host.isNativeHost,
    isEnabledInSystem: false,
    isSelectedAsDefault: false,
    hasFullAccessOrMedia: clipboardPermission === 'granted',
    clipboardPermission,
    lastCheckedAt: Date.now(),
  };
}

export async function requestSystemPermissions(): Promise<PermissionRequestResult> {
  const host = detectNativeHost();

  if (host.capacitorPlugin?.requestPermissions) {
    try {
      const raw = await host.capacitorPlugin.requestPermissions();
      const parsed = typeof raw === 'string' ? JSON.parse(raw) : raw;
      return {
        isNativeHost: true,
        mediaGranted: Boolean(parsed?.mediaGranted),
        audioGranted: Boolean(parsed?.audioGranted),
        clipboardGranted: true,
        message: parsed?.mediaGranted
          ? 'Autorisations système accordées.'
          : 'Autorisations demandées au système du téléphone.',
      };
    } catch {
      // Continue to native JS interface fallback
    }
  }

  if (host.androidBridge?.requestPermissions) {
    try {
      const parsed = JSON.parse(host.androidBridge.requestPermissions());
      return {
        isNativeHost: true,
        mediaGranted: Boolean(parsed?.mediaGranted),
        audioGranted: Boolean(parsed?.audioGranted),
        clipboardGranted: true,
        message: 'Demande d’autorisation envoyée au système Android.',
      };
    } catch {
      // Continue
    }
  }

  if (host.iosHandler) {
    host.iosHandler.postMessage({ action: 'requestPermissions' });
    return {
      isNativeHost: true,
      mediaGranted: true,
      audioGranted: true,
      clipboardGranted: true,
      message: 'Demande d’autorisation envoyée à iOS.',
    };
  }

  // Real Web API permission prompt for clipboard when running in browser / PWA
  let clipboardGranted = false;
  if (typeof navigator !== 'undefined' && navigator.clipboard?.readText) {
    try {
      await navigator.clipboard.readText();
      clipboardGranted = true;
    } catch {
      clipboardGranted = false;
    }
  }

  return {
    isNativeHost: false,
    mediaGranted: false,
    audioGranted: false,
    clipboardGranted,
    message: clipboardGranted
      ? 'Accès presse-papier accordé par le navigateur. Les réglages clavier système nécessitent la version APK / iOS.'
      : 'Dans un navigateur web, Android/iOS bloquent l’accès direct aux claviers système. Installez le build natif (APK / IPA) pour ouvrir les réglages système.',
  };
}

export async function openSystemEnableKeyboard(): Promise<{
  opened: boolean;
  mode: 'native' | 'web';
}> {
  const host = detectNativeHost();

  if (host.capacitorPlugin?.openInputMethodSettings) {
    await host.capacitorPlugin.openInputMethodSettings();
    return { opened: true, mode: 'native' };
  }

  if (host.androidBridge?.openInputMethodSettings) {
    const opened = host.androidBridge.openInputMethodSettings();
    return { opened: Boolean(opened), mode: 'native' };
  }

  if (host.iosHandler) {
    host.iosHandler.postMessage({ action: 'openInputMethodSettings' });
    return { opened: true, mode: 'native' };
  }

  return { opened: false, mode: 'web' };
}

export async function openSystemSelectKeyboard(): Promise<{
  opened: boolean;
  mode: 'native' | 'web';
}> {
  const host = detectNativeHost();

  if (host.capacitorPlugin?.showInputMethodPicker) {
    await host.capacitorPlugin.showInputMethodPicker();
    return { opened: true, mode: 'native' };
  }

  if (host.androidBridge?.showInputMethodPicker) {
    const opened = host.androidBridge.showInputMethodPicker();
    return { opened: Boolean(opened), mode: 'native' };
  }

  if (host.iosHandler) {
    host.iosHandler.postMessage({ action: 'showInputMethodPicker' });
    return { opened: true, mode: 'native' };
  }

  return { opened: false, mode: 'web' };
}

export function syncNativeKeyboardConfig(config: NativeSyncedKeyboardConfig): void {
  try {
    const json = JSON.stringify(config);
    localStorage.setItem(CONFIG_STORAGE_KEY, json);

    const host = detectNativeHost();
    if (host.capacitorPlugin?.saveConfig) {
      Promise.resolve(host.capacitorPlugin.saveConfig({ configJson: json })).catch(() => {});
    } else if (host.androidBridge?.saveConfig) {
      host.androidBridge.saveConfig(json);
    } else if (host.iosHandler) {
      host.iosHandler.postMessage({ action: 'saveConfig', payload: config });
    }
  } catch {
    // Ignore storage quota errors
  }
}

export function loadSavedKeyboardConfig(): Partial<NativeSyncedKeyboardConfig> | null {
  try {
    const raw = localStorage.getItem(CONFIG_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<NativeSyncedKeyboardConfig>;
    if (
      Array.isArray(parsed.topSymbols) &&
      !parsed.topSymbols.includes('translate') &&
      parsed.topSymbols.includes('chat')
    ) {
      parsed.topSymbols = parsed.topSymbols.map((id) =>
        id === 'chat' ? 'translate' : id
      );
    }
    if (parsed.styleConfig && !parsed.styleConfig.fontPreset) {
      parsed.styleConfig = { ...parsed.styleConfig, fontPreset: 'sans-math' };
    }
    return parsed;
  } catch {
    return null;
  }
}
