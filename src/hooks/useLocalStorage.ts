import { useCallback, useState } from 'react';
import { readStorageJson, writeStorageJson } from '../services/storageService';

export function useLocalStorage<T>(
  key: string,
  initialValue: T,
  onError?: (message: string) => void
): [T, (updater: T | ((prev: T) => T)) => void] {
  const [storedValue, setStoredValue] = useState<T>(() => {
    const existing = readStorageJson<T | null>(key, null);
    if (existing === null) {
      return initialValue;
    }
    if (
      typeof initialValue === 'object' &&
      initialValue !== null &&
      !Array.isArray(initialValue) &&
      typeof existing === 'object' &&
      existing !== null &&
      !Array.isArray(existing)
    ) {
      return { ...initialValue, ...existing };
    }
    return existing;
  });

  const setValue = useCallback(
    (updater: T | ((prev: T) => T)) => {
      setStoredValue((prev) => {
        const nextValue = typeof updater === 'function' ? (updater as (p: T) => T)(prev) : updater;
        try {
          writeStorageJson(key, nextValue);
        } catch (err) {
          if (onError) {
            onError(err instanceof Error ? err.message : 'Unable to save preference locally.');
          }
        }
        return nextValue;
      });
    },
    [key, onError]
  );

  return [storedValue, setValue];
}
