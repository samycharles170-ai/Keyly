import { App as CapApp } from '@capacitor/app';
import { Browser } from '@capacitor/browser';
import { Capacitor } from '@capacitor/core';
import { StatusBar, Style } from '@capacitor/status-bar';

let initialized = false;

export function isCapacitorNative(): boolean {
  return Capacitor.isNativePlatform();
}

export function getCapacitorPlatform(): 'android' | 'ios' | 'web' {
  const p = Capacitor.getPlatform();
  if (p === 'android' || p === 'ios') return p;
  return 'web';
}

export async function openExternalUrl(url: string): Promise<void> {
  const trimmed = url.trim();
  if (!trimmed) return;

  if (Capacitor.isNativePlatform()) {
    try {
      await Browser.open({ url: trimmed });
      return;
    } catch {
      // Fallback below
    }
  }

  window.open(trimmed, '_blank', 'noopener,noreferrer');
}

export function initCapacitorAndroid(): () => void {
  if (!Capacitor.isNativePlatform()) {
    return () => {};
  }

  if (!initialized) {
    initialized = true;

    if (Capacitor.getPlatform() === 'android') {
      StatusBar.setOverlaysWebView({ overlay: false }).catch(() => {});
      StatusBar.setStyle({ style: Style.Light }).catch(() => {});
      StatusBar.setBackgroundColor({ color: '#FFFFFF' }).catch(() => {});
    }
  }

  const handleDocumentClick = (event: MouseEvent) => {
    const target = event.target as HTMLElement | null;
    const anchor = target?.closest('a[href]') as HTMLAnchorElement | null;
    if (!anchor) return;

    const href = anchor.getAttribute('href');
    if (!href) return;

    const isExternalProtocol =
      href.startsWith('http://') ||
      href.startsWith('https://') ||
      href.startsWith('mailto:') ||
      href.startsWith('tel:');

    if (!isExternalProtocol) return;

    try {
      const parsed = new URL(href, window.location.href);
      const isSameLocalHost =
        parsed.origin === window.location.origin &&
        anchor.getAttribute('target') !== '_blank';
      if (isSameLocalHost) return;
    } catch {
      return;
    }

    event.preventDefault();
    void openExternalUrl(anchor.href);
  };

  document.addEventListener('click', handleDocumentClick);
  return () => {
    document.removeEventListener('click', handleDocumentClick);
  };
}

export function registerAndroidAppListeners(options: {
  onResume?: () => void;
  onBackButton?: () => boolean;
}): () => void {
  if (!Capacitor.isNativePlatform()) {
    return () => {};
  }

  const statePromise = options.onResume
    ? CapApp.addListener('appStateChange', ({ isActive }) => {
        if (isActive) {
          options.onResume?.();
        }
      })
    : null;

  const backPromise = options.onBackButton
    ? CapApp.addListener('backButton', ({ canGoBack }) => {
        const handled = options.onBackButton?.() ?? false;
        if (handled) return;

        if (canGoBack) {
          window.history.back();
        } else {
          void CapApp.exitApp();
        }
      })
    : null;

  return () => {
    statePromise?.then((handle) => handle.remove()).catch(() => {});
    backPromise?.then((handle) => handle.remove()).catch(() => {});
  };
}
