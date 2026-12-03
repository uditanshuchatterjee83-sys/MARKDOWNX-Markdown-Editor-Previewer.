export const STORAGE_KEYS = {
  DOCUMENTS: 'markdownx:documents:v1',
  ACTIVE_DOC_ID: 'markdownx:active-doc-id:v1',
  SETTINGS: 'markdownx:settings:v1',
  THEME: 'markdownx:theme:v1',
  INITIALIZED: 'markdownx:initialized:v1',
  FRESH_START_MIGRATED: 'markdownx:fresh-start-migrated:v1',
} as const;

// Standard browser LocalStorage quota is ~5 MB (approx. 5,242,880 bytes)
export const APPROX_STORAGE_LIMIT_BYTES = 5 * 1024 * 1024;
export const STORAGE_WARNING_RATIO = 0.75;

export interface StorageUsageInfo {
  usedBytes: number;
  limitBytes: number;
  percentUsed: number;
  isNearCapacity: boolean;
  available: boolean;
}

export class StorageError extends Error {
  public readonly code: 'UNAVAILABLE' | 'QUOTA_EXCEEDED' | 'PARSE_ERROR' | 'UNKNOWN';

  constructor(code: 'UNAVAILABLE' | 'QUOTA_EXCEEDED' | 'PARSE_ERROR' | 'UNKNOWN', message: string) {
    super(message);
    this.name = 'StorageError';
    this.code = code;
  }
}

export function isLocalStorageAvailable(): boolean {
  try {
    if (typeof window === 'undefined' || !window.localStorage) {
      return false;
    }
    const probeKey = '__markdownx_storage_probe__';
    window.localStorage.setItem(probeKey, '1');
    window.localStorage.removeItem(probeKey);
    return true;
  } catch {
    return false;
  }
}

export function readStorageJson<T>(key: string, fallback: T): T {
  try {
    if (!isLocalStorageAvailable()) {
      return fallback;
    }
    const raw = window.localStorage.getItem(key);
    if (raw === null) {
      return fallback;
    }
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function writeStorageJson<T>(key: string, value: T): void {
  if (!isLocalStorageAvailable()) {
    throw new StorageError(
      'UNAVAILABLE',
      'Browser local storage is unavailable. Changes will remain in memory for this session.'
    );
  }

  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch (err: unknown) {
    const isQuota =
      err instanceof DOMException &&
      (err.name === 'QuotaExceededError' ||
        err.name === 'NS_ERROR_DOM_QUOTA_REACHED' ||
        err.code === 22 ||
        err.code === 1014);

    if (isQuota) {
      throw new StorageError(
        'QUOTA_EXCEEDED',
        'Local storage is full. Please delete older documents or export your files to free up space.'
      );
    }

    throw new StorageError(
      'UNKNOWN',
      'Unable to save to browser local storage. Please download a backup copy of your document.'
    );
  }
}

export function readStorageString(key: string): string | null {
  try {
    if (!isLocalStorageAvailable()) {
      return null;
    }
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

export function writeStorageString(key: string, value: string): void {
  if (!isLocalStorageAvailable()) {
    throw new StorageError(
      'UNAVAILABLE',
      'Browser local storage is unavailable in this environment.'
    );
  }
  try {
    window.localStorage.setItem(key, value);
  } catch (err: unknown) {
    const isQuota =
      err instanceof DOMException &&
      (err.name === 'QuotaExceededError' ||
        err.name === 'NS_ERROR_DOM_QUOTA_REACHED' ||
        err.code === 22);
    if (isQuota) {
      throw new StorageError(
        'QUOTA_EXCEEDED',
        'Local storage capacity reached. Delete unused documents to continue saving.'
      );
    }
    throw new StorageError('UNKNOWN', 'Failed to write preference to local storage.');
  }
}

export function removeStorageKey(key: string): void {
  try {
    if (isLocalStorageAvailable()) {
      window.localStorage.removeItem(key);
    }
  } catch {
    // Ignore removal errors
  }
}

export function getStorageUsageInfo(): StorageUsageInfo {
  const available = isLocalStorageAvailable();
  if (!available) {
    return {
      usedBytes: 0,
      limitBytes: APPROX_STORAGE_LIMIT_BYTES,
      percentUsed: 0,
      isNearCapacity: false,
      available: false,
    };
  }

  let totalBytes = 0;
  try {
    for (let i = 0; i < window.localStorage.length; i++) {
      const key = window.localStorage.key(i);
      if (key) {
        const value = window.localStorage.getItem(key) ?? '';
        // UTF-16 code units occupy 2 bytes each in LocalStorage
        totalBytes += (key.length + value.length) * 2;
      }
    }
  } catch {
    // Keep partial count if enumeration fails
  }

  const percentUsed = Math.min(100, (totalBytes / APPROX_STORAGE_LIMIT_BYTES) * 100);
  return {
    usedBytes: totalBytes,
    limitBytes: APPROX_STORAGE_LIMIT_BYTES,
    percentUsed,
    isNearCapacity: totalBytes / APPROX_STORAGE_LIMIT_BYTES >= STORAGE_WARNING_RATIO,
    available: true,
  };
}

export function formatBytes(bytes: number): string {
  if (bytes < 1024) {
    return `${bytes} B`;
  }
  if (bytes < 1024 * 1024) {
    return `${(bytes / 1024).toFixed(1)} KB`;
  }
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}
