import {
  AlertTriangle,
  Check,
  FilePlus2,
  FileText,
  FileUp,
  FolderOpen,
  Pencil,
  Search,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { formatBytes, type StorageUsageInfo } from '../services/storageService';
import type { MarkdownDocument } from '../types/document';
import { validateDocumentTitle } from '../utils/filenameUtils';
import { countDocumentWords } from '../utils/markdownUtils';

interface DocumentLibraryProps {
  isOpen: boolean;
  documents: MarkdownDocument[];
  activeDocumentId: string;
  storageInfo: StorageUsageInfo;
  onClose: () => void;
  onOpenDocument: (doc: MarkdownDocument) => void;
  onNewDocument: () => void;
  onImportClick: () => void;
  onLoadSample: () => void;
  onRenameDocument: (id: string, newTitle: string) => void;
  onRequestDeleteDocument: (doc: MarkdownDocument) => void;
  onRequestClearAll: () => void;
}

function formatDate(iso: string): string {
  try {
    return new Date(iso).toLocaleString([], {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return 'Unknown date';
  }
}

export function DocumentLibrary({
  isOpen,
  documents,
  activeDocumentId,
  storageInfo,
  onClose,
  onOpenDocument,
  onNewDocument,
  onImportClick,
  onLoadSample,
  onRenameDocument,
  onRequestDeleteDocument,
  onRequestClearAll,
}: DocumentLibraryProps) {
  const [query, setQuery] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingTitle, setEditingTitle] = useState('');
  const [renameError, setRenameError] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) {
      setEditingId(null);
      setRenameError(null);
      return;
    }
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && !editingId) {
        onClose();
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, editingId, onClose]);

  const filteredDocs = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) {
      return documents;
    }
    return documents.filter(
      (doc) =>
        doc.title.toLowerCase().includes(q) || doc.content.toLowerCase().includes(q)
    );
  }, [documents, query]);

  if (!isOpen) {
    return null;
  }

  const startRename = (doc: MarkdownDocument) => {
    setEditingId(doc.id);
    setEditingTitle(doc.title);
    setRenameError(null);
  };

  const commitRename = (id: string) => {
    const result = validateDocumentTitle(editingTitle);
    if (!result.valid) {
      setRenameError(result.error || 'Please enter a valid title.');
      return;
    }
    onRenameDocument(id, result.sanitized);
    setEditingId(null);
    setRenameError(null);
  };

  const progressWidthClass =
    storageInfo.percentUsed >= 90
      ? 'bg-red-600'
      : storageInfo.percentUsed >= 75
        ? 'bg-amber-600'
        : 'bg-[var(--accent)]';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4 backdrop-blur-[1px]"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) {
          onClose();
        }
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="doc-library-title"
        className="flex max-h-[86vh] w-full max-w-2xl flex-col overflow-hidden rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] shadow-2xl"
      >
        {/* Header */}
        <div className="flex items-center justify-between gap-3 border-b border-[var(--border-hairline)] px-5 py-4">
          <div>
            <h2 id="doc-library-title" className="text-base font-semibold text-[var(--text-primary)]">
              Document Library
            </h2>
            <p className="mt-0.5 text-xs text-[var(--text-muted)]">
              Stored locally in your browser · {documents.length}{' '}
              {documents.length === 1 ? 'document' : 'documents'}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close document library"
            className="inline-flex h-8 w-8 items-center justify-center rounded-md text-[var(--text-secondary)] transition-colors hover:bg-[var(--bg-hover)] hover:text-[var(--text-primary)]"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {/* Search & Quick Actions */}
        <div className="flex flex-wrap items-center gap-2 border-b border-[var(--border-hairline)] bg-[var(--bg-chrome)] px-5 py-3">
          <div className="relative min-w-[180px] flex-1">
            <Search
              className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[var(--text-muted)]"
              aria-hidden="true"
            />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search documents..."
              aria-label="Search saved documents"
              className="h-8 w-full rounded-md border border-[var(--border-hairline)] bg-[var(--bg-surface)] pl-8 pr-3 text-xs text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent)] focus:outline-none"
            />
          </div>

          <button
            type="button"
            onClick={() => {
              onClose();
              onNewDocument();
            }}
            className="inline-flex h-8 items-center gap-1.5 rounded-md bg-[var(--accent)] px-3 text-xs font-medium text-white transition-colors hover:bg-[var(--accent-hover)] whitespace-nowrap shrink-0"
          >
            <FilePlus2 className="h-3.5 w-3.5" aria-hidden="true" />
            <span>New</span>
          </button>

          <button
            type="button"
            onClick={() => {
              onClose();
              onImportClick();
            }}
            className="inline-flex h-8 items-center gap-1.5 rounded-md border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3 text-xs font-medium text-[var(--text-primary)] transition-colors hover:bg-[var(--bg-hover)] whitespace-nowrap shrink-0"
          >
            <FileUp className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Import .md</span>
          </button>

          <button
            type="button"
            onClick={() => {
              onClose();
              onLoadSample();
            }}
            className="inline-flex h-8 items-center gap-1.5 rounded-md border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3 text-xs font-medium text-[var(--text-secondary)] transition-colors hover:bg-[var(--bg-hover)] hover:text-[var(--text-primary)] whitespace-nowrap shrink-0"
          >
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Sample</span>
          </button>
        </div>

        {/* Document List */}
        <div className="mdx-scroll flex-1 overflow-y-auto divide-y divide-[var(--border-hairline)]">
          {filteredDocs.length === 0 ? (
            <div className="flex flex-col items-center justify-center px-6 py-14 text-center">
              <FileText className="mb-3 h-8 w-8 text-[var(--text-muted)]" aria-hidden="true" />
              <p className="text-sm font-medium text-[var(--text-primary)]">
                {query ? 'No matching documents' : 'No saved documents yet'}
              </p>
              <p className="mt-1 text-xs text-[var(--text-muted)]">
                {query
                  ? 'Try a different search term or clear your filter.'
                  : 'Create a new document or import an existing Markdown file from your computer.'}
              </p>
            </div>
          ) : (
            filteredDocs.map((doc) => {
              const isActive = doc.id === activeDocumentId;
              const isEditing = editingId === doc.id;
              const wordCount = countDocumentWords(doc.content);

              return (
                <div
                  key={doc.id}
                  className={`flex flex-col gap-2 px-5 py-3.5 transition-colors sm:flex-row sm:items-center sm:justify-between ${
                    isActive ? 'bg-[var(--accent-soft)]' : 'hover:bg-[var(--bg-subtle)]'
                  }`}
                >
                  <div className="min-w-0 flex-1">
                    {isEditing ? (
                      <div className="space-y-1">
                        <div className="flex items-center gap-1.5">
                          <input
                            type="text"
                            value={editingTitle}
                            maxLength={120}
                            autoFocus
                            onChange={(e) => {
                              setEditingTitle(e.target.value);
                              setRenameError(null);
                            }}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter') {
                                commitRename(doc.id);
                              } else if (e.key === 'Escape') {
                                setEditingId(null);
                                setRenameError(null);
                              }
                            }}
                            aria-label="Rename document title"
                            className="h-8 flex-1 rounded-md border border-[var(--accent)] bg-[var(--bg-surface)] px-2.5 text-sm text-[var(--text-primary)] focus:outline-none"
                          />
                          <button
                            type="button"
                            onClick={() => commitRename(doc.id)}
                            aria-label="Confirm rename"
                            className="inline-flex h-8 w-8 items-center justify-center rounded-md bg-[var(--accent)] text-white hover:bg-[var(--accent-hover)]"
                          >
                            <Check className="h-4 w-4" aria-hidden="true" />
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setEditingId(null);
                              setRenameError(null);
                            }}
                            aria-label="Cancel rename"
                            className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-[var(--border-hairline)] text-[var(--text-secondary)] hover:bg-[var(--bg-hover)]"
                          >
                            <X className="h-4 w-4" aria-hidden="true" />
                          </button>
                        </div>
                        {renameError && (
                          <p className="text-xs text-red-600 dark:text-red-400">{renameError}</p>
                        )}
                      </div>
                    ) : (
                      <>
                        <div className="flex items-center gap-2">
                          <span className="truncate text-sm font-semibold text-[var(--text-primary)]">
                            {doc.title}
                          </span>
                          {isActive && (
                            <span className="text-xs font-medium text-[var(--accent)] whitespace-nowrap shrink-0">
                              · Current
                            </span>
                          )}
                        </div>
                        <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-[var(--text-muted)] tabular-nums">
                          <span>Modified {formatDate(doc.updatedAt)}</span>
                          <span aria-hidden="true">·</span>
                          <span>
                            {wordCount.toLocaleString()} {wordCount === 1 ? 'word' : 'words'}
                          </span>
                        </div>
                      </>
                    )}
                  </div>

                  {!isEditing && (
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => onOpenDocument(doc)}
                        className="inline-flex h-8 items-center gap-1.5 rounded-md border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-2.5 text-xs font-medium text-[var(--text-primary)] transition-colors hover:bg-[var(--bg-hover)] whitespace-nowrap"
                      >
                        <FolderOpen className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>{isActive ? 'Switch' : 'Open'}</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => startRename(doc)}
                        aria-label={`Rename ${doc.title}`}
                        title="Rename document"
                        className="inline-flex h-8 w-8 items-center justify-center rounded-md text-[var(--text-secondary)] transition-colors hover:bg-[var(--bg-hover)] hover:text-[var(--text-primary)]"
                      >
                        <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>

                      <button
                        type="button"
                        onClick={() => onRequestDeleteDocument(doc)}
                        aria-label={`Delete ${doc.title}`}
                        title="Delete document"
                        className="inline-flex h-8 w-8 items-center justify-center rounded-md text-[var(--text-secondary)] transition-colors hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-950/40 dark:hover:text-red-400"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>

        {/* Storage Management Footer */}
        <div className="border-t border-[var(--border-hairline)] bg-[var(--bg-chrome)] px-5 py-3.5">
          {!storageInfo.available && (
            <div
              role="alert"
              className="mb-3 flex items-center gap-2 rounded-lg border border-red-300 bg-red-50 px-3 py-2 text-xs text-red-800 dark:border-red-800/60 dark:bg-red-950/40 dark:text-red-200"
            >
              <AlertTriangle className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Browser LocalStorage is unavailable. Download your files to keep backups.</span>
            </div>
          )}

          {storageInfo.isNearCapacity && (
            <div
              role="alert"
              className="mb-3 flex items-center gap-2 rounded-lg border border-amber-300 bg-amber-50 px-3 py-2 text-xs text-amber-900 dark:border-amber-700/60 dark:bg-amber-950/40 dark:text-amber-200"
            >
              <AlertTriangle className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>
                Local storage is approaching capacity ({storageInfo.percentUsed.toFixed(1)}%).
                Download backups or remove old documents.
              </span>
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="min-w-[200px] flex-1">
              <div className="flex items-center justify-between text-xs text-[var(--text-secondary)] tabular-nums">
                <span>Local Storage Usage</span>
                <span>
                  {formatBytes(storageInfo.usedBytes)} / ~{formatBytes(storageInfo.limitBytes)} (
                  {storageInfo.percentUsed.toFixed(1)}%)
                </span>
              </div>
              <div
                role="progressbar"
                aria-label="Local storage capacity used"
                aria-valuenow={Math.round(storageInfo.percentUsed)}
                aria-valuemin={0}
                aria-valuemax={100}
                className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-[var(--border-hairline)]"
              >
                <div
                  className={`h-full rounded-full transition-all ${progressWidthClass}`}
                  style={{ width: `${Math.max(storageInfo.percentUsed, storageInfo.usedBytes > 0 ? 1 : 0)}%` }}
                />
              </div>
            </div>

            {documents.length > 0 && (
              <button
                type="button"
                onClick={onRequestClearAll}
                className="inline-flex h-8 items-center gap-1.5 rounded-md border border-red-300/80 px-3 text-xs font-medium text-red-700 transition-colors hover:bg-red-50 dark:border-red-800/70 dark:text-red-400 dark:hover:bg-red-950/40 whitespace-nowrap shrink-0"
              >
                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Clear All</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
