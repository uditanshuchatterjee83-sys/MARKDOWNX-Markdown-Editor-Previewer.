import type { MarkdownDocument } from '../types/document';
import { SAMPLE_DOCUMENT_CONTENT, SAMPLE_DOCUMENT_TITLE } from '../utils/markdownUtils';
import {
  readStorageJson,
  readStorageString,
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
  storageWarning?: string;
} {
  const existing = loadAllDocuments();
  const wasInitialized = readStorageString(STORAGE_KEYS.INITIALIZED) === 'true';

  if (existing.length > 0) {
    const savedActiveId = readStorageString(STORAGE_KEYS.ACTIVE_DOC_ID);
    const matched = existing.find((doc) => doc.id === savedActiveId) ?? existing[0];
    return {
      documents: existing,
      activeDocument: matched,
    };
  }

  // First visit (or empty library): seed the helpful sample Markdown document
  const initialDoc = wasInitialized
    ? createDocumentObject('Untitled Document', '')
    : createSampleDocument();

  const documents = [initialDoc];
  let storageWarning: string | undefined;

  try {
    persistAllDocuments(documents);
    writeStorageString(STORAGE_KEYS.ACTIVE_DOC_ID, initialDoc.id);
    writeStorageString(STORAGE_KEYS.INITIALIZED, 'true');
  } catch (err) {
    storageWarning =
      err instanceof Error
        ? err.message
        : 'Local storage is unavailable. Your document will stay active for this session.';
  }

  return {
    documents,
    activeDocument: initialDoc,
    storageWarning,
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
  persistAllDocuments(nextDocs);
  return nextDocs;
}

export function setActiveDocumentId(id: string): void {
  try {
    writeStorageString(STORAGE_KEYS.ACTIVE_DOC_ID, id);
  } catch {
    // Non-fatal if storage is unavailable
  }
}

export function clearAllDocumentRecords(): void {
  persistAllDocuments([]);
  try {
    writeStorageString(STORAGE_KEYS.INITIALIZED, 'true');
  } catch {
    // Non-fatal
  }
}
