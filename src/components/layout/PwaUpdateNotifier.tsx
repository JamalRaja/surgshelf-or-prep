import { useEffect } from 'react';
import { useRegisterSW } from 'virtual:pwa-register/react';
import { toast } from 'sonner';

interface PwaUpdateNotifierProps {
  onOfflineReadyChange?: (ready: boolean) => void;
}

export function PwaUpdateNotifier({ onOfflineReadyChange }: PwaUpdateNotifierProps) {
  const {
    offlineReady: [offlineReady],
    needRefresh: [needRefresh],
    updateServiceWorker,
  } = useRegisterSW({
    onRegisteredSW(_swUrl, registration) {
      if (registration) {
        // Check for SW updates quietly on focus so long-lived tabs stay fresh
        window.addEventListener('focus', () => {
          void registration.update();
        });
      }
    },
  });

  useEffect(() => {
    if (offlineReady) {
      onOfflineReadyChange?.(true);
    }
  }, [offlineReady, onOfflineReadyChange]);

  useEffect(() => {
    if (!needRefresh) return;

    toast('Update available', {
      id: 'pwa-update-available',
      duration: Infinity,
      action: {
        label: 'Reload',
        onClick: () => {
          void updateServiceWorker(true);
        },
      },
    });
  }, [needRefresh, updateServiceWorker]);

  return null;
}
