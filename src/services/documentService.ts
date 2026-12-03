import type { MarkdownDocument } from '../types/document';
import { SAMPLE_DOCUMENT_CONTENT, SAMPLE_DOCUMENT_TITLE } from '../utils/markdownUtils';
import {
  isLocalStorageAvailable,
  readStorageJson,
  readStorageString,
  removeStorageKey,
  STORAGE_KEYS,
  writeStorageJson,
  writeStorageString,
} from './storageService';

function generateDocumentId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `doc-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

function isValidDocument(candidate: unknown): candidate is MarkdownDocument {
  if (!candidate || typeof candidate !== 'object') {
    return false;
  }
  const doc = candidate as Record<string, unknown>;
  return (
    typeof doc.id === 'string' &&
    typeof doc.title === 'string' &&
    typeof doc.content === 'string' &&
    typeof doc.createdAt === 'string' &&
    typeof doc.updatedAt === 'string'
  );
}

export function loadAllDocuments(): MarkdownDocument[] {
  const raw = readStorageJson<unknown>(STORAGE_KEYS.DOCUMENTS, []);
  if (!Array.isArray(raw)) {
    return [];
  }
  return raw
    .filter(isValidDocument)
    .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime());
}

export function persistAllDocuments(documents: MarkdownDocument[]): void {
  writeStorageJson(STORAGE_KEYS.DOCUMENTS, documents);
}

export function createDocumentObject(
  title: string,
  content = '',
  isSample = false
): MarkdownDocument {
  const now = new Date().toISOString();
  return {
    id: generateDocumentId(),
    title: title.trim() || 'Untitled Document',
    content,
    createdAt: now,
    updatedAt: now,
    isSample,
  };
}

export function createSampleDocument(): MarkdownDocument {
  return createDocumentObject(SAMPLE_DOCUMENT_TITLE, SAMPLE_DOCUMENT_CONTENT, true);
}

export function initializeWorkspaceDocuments(): {
  documents: MarkdownDocument[];
  activeDocument: MarkdownDocument;
  isPersisted: boolean;
  storageWarning?: string;
} {
  if (!isLocalStorageAvailable()) {
    return {
      documents: [],
      activeDocument: createDocumentObject('Untitled Document', ''),
      isPersisted: false,
      storageWarning:
        'Local storage is unavailable. Your document will stay active for this session.',
    };
  }

  let existing = loadAllDocuments();

  // One-time cleanup if a previous build auto-seeded the untouched default sample document
  const migrated = readStorageString(STORAGE_KEYS.FRESH_START_MIGRATED) === 'true';
  if (!migrated) {
    const isUntouchedLegacySample =
      existing.length === 1 &&
      existing[0].isSample === true &&
      existing[0].title === SAMPLE_DOCUMENT_TITLE &&
      existing[0].content === SAMPLE_DOCUMENT_CONTENT;

    if (isUntouchedLegacySample) {
      removeStorageKey(STORAGE_KEYS.DOCUMENTS);
      removeStorageKey(STORAGE_KEYS.ACTIVE_DOC_ID);
      existing = [];
    }

    try {
      writeStorageString(STORAGE_KEYS.FRESH_START_MIGRATED, 'true');
    } catch {
      // Non-fatal
    }
  }

  if (existing.length > 0) {
    const savedActiveId = readStorageString(STORAGE_KEYS.ACTIVE_DOC_ID);
    const matched = existing.find((doc) => doc.id === savedActiveId) ?? existing[0];
    return {
      documents: existing,
      activeDocument: matched,
      isPersisted: true,
    };
  }

  // Every new user starts with a clean, blank workspace without pre-filled documents
  return {
    documents: [],
    activeDocument: createDocumentObject('Untitled Document', ''),
    isPersisted: false,
  };
}

export function saveDocumentRecord(
  existingDocuments: MarkdownDocument[],
  docToSave: MarkdownDocument
): MarkdownDocument[] {
  const updatedDoc: MarkdownDocument = {
    ...docToSave,
    updatedAt: new Date().toISOString(),
  };

  const exists = existingDocuments.some((item) => item.id === updatedDoc.id);
  const nextDocs = exists
    ? existingDocuments.map((item) => (item.id === updatedDoc.id ? updatedDoc : item))
    : [updatedDoc, ...existingDocuments];

  const sorted = [...nextDocs].sort(
    (a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
  );

  persistAllDocuments(sorted);
  writeStorageString(STORAGE_KEYS.ACTIVE_DOC_ID, updatedDoc.id);
  writeStorageString(STORAGE_KEYS.INITIALIZED, 'true');
  return sorted;
}

export function renameDocumentRecord(
  existingDocuments: MarkdownDocument[],
  id: string,
  newTitle: string
): MarkdownDocument[] {
  const now = new Date().toISOString();
  const nextDocs = existingDocuments.map((doc) =>
    doc.id === id ? { ...doc, title: newTitle, updatedAt: now } : doc
  );
  persistAllDocuments(nextDocs);
  return nextDocs;
}

export function deleteDocumentRecord(
  existingDocuments: MarkdownDocument[],
  id: string
): MarkdownDocument[] {
  const nextDocs = existingDocuments.filter((doc) => doc.id !== id);
  if (nextDocs.length === 0) {
    removeStorageKey(STORAGE_KEYS.DOCUMENTS);
    removeStorageKey(STORAGE_KEYS.ACTIVE_DOC_ID);
  } else {
    persistAllDocuments(nextDocs);
  }
  return nextDocs;
}

export function setActiveDocumentId(id: string): void {
  try {
    writeStorageString(STORAGE_KEYS.ACTIVE_DOC_ID, id);
  } catch {
    // Non-fatal if storage is unavailable
  }
}

export function clearActiveDocumentId(): void {
  removeStorageKey(STORAGE_KEYS.ACTIVE_DOC_ID);
}

export function clearAllDocumentRecords(): void {
  removeStorageKey(STORAGE_KEYS.DOCUMENTS);
  removeStorageKey(STORAGE_KEYS.ACTIVE_DOC_ID);
  try {
    writeStorageString(STORAGE_KEYS.INITIALIZED, 'true');
  } catch {
    // Non-fatal
  }
}
