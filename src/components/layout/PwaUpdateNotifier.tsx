import { useEffect, useRef } from 'react';
import { useRegisterSW } from 'virtual:pwa-register/react';

interface PwaUpdateNotifierProps {
  onOfflineReadyChange?: (ready: boolean) => void;
}

const UPDATE_POLL_INTERVAL_MS = 60 * 60 * 1000; // 60 minutes

export function PwaUpdateNotifier({ onOfflineReadyChange }: PwaUpdateNotifierProps) {
  const registrationRef = useRef<ServiceWorkerRegistration | null>(null);
  const refreshingRef = useRef(false);

  const {
    offlineReady: [offlineReady],
  } = useRegisterSW({
    immediate: true,
    onRegisteredSW(_swUrl, registration) {
      if (!registration) return;
      registrationRef.current = registration;
      // Check immediately on boot in case a new SW was deployed while app was closed
      void registration.update();
    },
  });

  useEffect(() => {
    if (offlineReady) {
      onOfflineReadyChange?.(true);
    }
  }, [offlineReady, onOfflineReadyChange]);

  // Poll every 60 minutes + on visibilitychange (critical for iOS Home Screen PWAs)
  useEffect(() => {
    const checkForUpdate = () => {
      if (registrationRef.current && navigator.onLine) {
        void registrationRef.current.update();
      }
    };

    const onVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        checkForUpdate();
      }
    };

    const intervalId = window.setInterval(checkForUpdate, UPDATE_POLL_INTERVAL_MS);
    document.addEventListener('visibilitychange', onVisibilityChange);
    window.addEventListener('focus', checkForUpdate);

    return () => {
      window.clearInterval(intervalId);
      document.removeEventListener('visibilitychange', onVisibilityChange);
      window.removeEventListener('focus', checkForUpdate);
    };
  }, []);

  // Auto-reload once when a newly activated Service Worker takes control
  useEffect(() => {
    if (typeof navigator === 'undefined' || !('serviceWorker' in navigator)) return;

    const hadController = Boolean(navigator.serviceWorker.controller);

    const onControllerChange = () => {
      if (!hadController || refreshingRef.current) return;
      refreshingRef.current = true;
      window.location.reload();
    };

    navigator.serviceWorker.addEventListener('controllerchange', onControllerChange);
    return () => {
      navigator.serviceWorker.removeEventListener('controllerchange', onControllerChange);
    };
  }, []);

  return null;
}
