import { X } from 'lucide-react';
import { type FormEvent, useEffect, useState } from 'react';
import { validateDocumentTitle } from '../utils/filenameUtils';

interface NewDocumentDialogProps {
  isOpen: boolean;
  onCreate: (title: string) => void;
  onCancel: () => void;
}

export function NewDocumentDialog({ isOpen, onCreate, onCancel }: NewDocumentDialogProps) {
  const [title, setTitle] = useState('Untitled Document');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      setTitle('Untitled Document');
      setError(null);
    }
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) {
      return;
    }
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onCancel();
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onCancel]);

  if (!isOpen) {
    return null;
  }

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    const result = validateDocumentTitle(title);
    if (!result.valid) {
      setError(result.error || 'Please enter a valid document title.');
      return;
    }
    onCreate(result.sanitized);
  };

  return (
    <div
      className="fixed inset-0 z-[55] flex items-center justify-center bg-black/45 p-4 backdrop-blur-[1px]"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) {
          onCancel();
        }
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="new-doc-dialog-title"
        className="w-full max-w-md rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 shadow-2xl"
      >
        <div className="flex items-center justify-between">
          <h2 id="new-doc-dialog-title" className="text-base font-semibold text-[var(--text-primary)]">
            New Markdown Document
          </h2>
          <button
            type="button"
            onClick={onCancel}
            aria-label="Close new document dialog"
            className="inline-flex h-8 w-8 items-center justify-center rounded-md text-[var(--text-secondary)] hover:bg-[var(--bg-hover)] hover:text-[var(--text-primary)]"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          <div>
            <label
              htmlFor="new-doc-title-input"
              className="mb-1.5 block text-xs font-medium text-[var(--text-secondary)]"
            >
              Document Title
            </label>
            <input
              id="new-doc-title-input"
              type="text"
              value={title}
              maxLength={120}
              autoFocus
              onFocus={(e) => e.currentTarget.select()}
              onChange={(e) => {
                setTitle(e.target.value);
                setError(null);
              }}
              placeholder="e.g. API Architecture Notes"
              className="h-10 w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3 text-sm text-[var(--text-primary)] focus:border-[var(--accent)] focus:outline-none"
            />
            {error && (
              <p role="alert" className="mt-1.5 text-xs text-red-600 dark:text-red-400">
                {error}
              </p>
            )}
          </div>

          <div className="flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={onCancel}
              className="inline-flex h-9 items-center rounded-lg border border-[var(--border-hairline)] px-3.5 text-xs font-medium text-[var(--text-primary)] transition-colors hover:bg-[var(--bg-hover)]"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="inline-flex h-9 items-center rounded-lg bg-[var(--accent)] px-4 text-xs font-medium text-white transition-colors hover:bg-[var(--accent-hover)]"
            >
              Create Document
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
