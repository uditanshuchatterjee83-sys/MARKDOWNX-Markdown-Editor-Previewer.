import { useEffect, useRef } from 'react';

interface UseAutoSaveOptions {
  enabled: boolean;
  delayMs: number;
  hasUnsavedChanges: boolean;
  dependencyKey: string;
  onAutoSave: () => void;
}

export function useAutoSave({
  enabled,
  delayMs,
  hasUnsavedChanges,
  dependencyKey,
  onAutoSave,
}: UseAutoSaveOptions): void {
  const callbackRef = useRef(onAutoSave);
  callbackRef.current = onAutoSave;

  useEffect(() => {
    if (!enabled || !hasUnsavedChanges) {
      return;
    }

    const timer = window.setTimeout(() => {
      callbackRef.current();
    }, delayMs);

    return () => {
      window.clearTimeout(timer);
    };
  }, [enabled, delayMs, hasUnsavedChanges, dependencyKey]);
}
