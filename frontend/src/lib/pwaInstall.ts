import { useSyncExternalStore } from 'react';

export interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
}

interface PwaInstallSnapshot {
  deferredPrompt: BeforeInstallPromptEvent | null;
  isInstalled: boolean;
}

function checkStandalone(): boolean {
  if (typeof window === 'undefined') return false;
  return (
    window.matchMedia('(display-mode: standalone)').matches ||
    (window.navigator as Navigator & { standalone?: boolean }).standalone === true
  );
}

let snapshot: PwaInstallSnapshot = {
  deferredPrompt: null,
  isInstalled: checkStandalone(),
};

const listeners = new Set<() => void>();

function emit() {
  for (const listener of listeners) {
    listener();
  }
}

// Tangkap event beforeinstallprompt sejak awal aplikasi dimuat (sebelum masuk /admin)
if (typeof window !== 'undefined') {
  window.addEventListener('beforeinstallprompt', (e: Event) => {
    e.preventDefault();
    snapshot = {
      ...snapshot,
      deferredPrompt: e as BeforeInstallPromptEvent,
    };
    emit();
  });

  window.addEventListener('appinstalled', () => {
    snapshot = {
      deferredPrompt: null,
      isInstalled: true,
    };
    emit();
  });

  const mediaQuery = window.matchMedia('(display-mode: standalone)');
  mediaQuery.addEventListener?.('change', (e) => {
    if (e.matches) {
      snapshot = {
        deferredPrompt: null,
        isInstalled: true,
      };
      emit();
    }
  });
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function getSnapshot(): PwaInstallSnapshot {
  return snapshot;
}

export async function triggerNativePwaInstall(): Promise<'accepted' | 'dismissed' | 'unavailable'> {
  const promptEvent = snapshot.deferredPrompt;
  if (!promptEvent) {
    return 'unavailable';
  }

  await promptEvent.prompt();
  const choice = await promptEvent.userChoice;

  snapshot = {
    deferredPrompt: null,
    isInstalled: choice.outcome === 'accepted' ? true : snapshot.isInstalled,
  };
  emit();

  return choice.outcome;
}

export function usePwaInstall() {
  return useSyncExternalStore(subscribe, getSnapshot, getSnapshot);
}
