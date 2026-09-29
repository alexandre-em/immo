import { useEffect } from 'react';
import { AppState, AppStateStatus } from 'react-native';
import { useAppStore } from '../store/useAppStore';

/**
 * Drains the offline outbox on mount (covers pending items left over from a
 * previous session) and every time the app comes back to the foreground —
 * the simplest reasonable proxy for "connectivity might have just come
 * back" without adding a native connectivity-detection dependency neither
 * Docker nor a device is available to verify end-to-end in this sandbox.
 * `useAppStore`'s actions already attempt a drain right after every
 * mutation too, so this only covers the "was offline, closed the app,
 * network came back while backgrounded" case that a same-session retry
 * can't reach.
 */
export function useSyncOnForeground(): void {
  useEffect(() => {
    void useAppStore.getState().drainQueue();

    const subscription = AppState.addEventListener(
      'change',
      (status: AppStateStatus) => {
        if (status === 'active') {
          void useAppStore.getState().drainQueue();
        }
      },
    );

    return () => subscription.remove();
  }, []);
}
