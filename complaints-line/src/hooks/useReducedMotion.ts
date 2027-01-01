import { useEffect, useState } from 'react';
import { AccessibilityInfo, Platform } from 'react-native';

function getInitialReducedMotion(): boolean {
  if (
    Platform.OS === 'web' &&
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function'
  ) {
    try {
      return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    } catch (error) {
      return false;
    }
  }
  return false;
}

/**
 * Respeta la preferencia del sistema de reducir movimiento.
 * En web lee `prefers-reduced-motion` de forma síncrona; en iOS/Android lee
 * el ajuste nativo y escucha cambios.
 */
export default function useReducedMotion(): boolean {
  const [reduced, setReduced] = useState<boolean>(getInitialReducedMotion);

  useEffect(() => {
    let active = true;

    if (
      AccessibilityInfo &&
      typeof AccessibilityInfo.isReduceMotionEnabled === 'function'
    ) {
      const query = AccessibilityInfo.isReduceMotionEnabled();
      if (query && typeof query.then === 'function') {
        query
          .then((value: boolean) => {
            if (active) setReduced(Boolean(value));
          })
          .catch(() => {});
      }
    }

    let subscription:
      | { remove?: () => void }
      | (() => void)
      | null = null;
    if (
      AccessibilityInfo &&
      typeof AccessibilityInfo.addEventListener === 'function'
    ) {
      subscription = AccessibilityInfo.addEventListener(
        'reduceMotionChanged',
        (value: boolean) => {
          if (active) setReduced(Boolean(value));
        },
      ) as unknown as { remove?: () => void };
    }

    return () => {
      active = false;
      if (subscription && typeof subscription === 'object' && typeof subscription.remove === 'function') {
        subscription.remove();
      } else if (typeof (subscription as unknown) === 'function') {
        (subscription as unknown as () => void)();
      }
    };
  }, []);

  return reduced;
}
