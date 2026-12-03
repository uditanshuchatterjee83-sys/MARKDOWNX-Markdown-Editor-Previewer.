import {
  AlertCircle,
  Check,
  Clock,
  Columns2,
  Eye,
  Loader2,
  PenLine,
  Redo2,
  SlidersHorizontal,
  Undo2,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import type { DocumentStats, SaveStatus, WorkspaceViewMode } from '../types/document';

interface DocumentToolbarProps {
  title: string;
  stats: DocumentStats;
  saveStatus: SaveStatus;
  lastSavedAt: string | null;
  canUndo: boolean;
  canRedo: boolean;
  showFormattingToolbar: boolean;
  viewMode: WorkspaceViewMode;
  onTitleCommit: (nextTitle: string) => void;
  onUndo: () => void;
  onRedo: () => void;
  onToggleFormattingToolbar: () => void;
  onViewModeChange: (mode: WorkspaceViewMode) => void;
}

function formatSavedTime(iso: string | null): string {
  if (!iso) {
    return '';
  }
  try {
    return new Date(iso).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  } catch {
    return '';
  }
}

export function DocumentToolbar({
  title,
  stats,
  saveStatus,
  lastSavedAt,
  canUndo,
  canRedo,
  showFormattingToolbar,
  viewMode,
  onTitleCommit,
  onUndo,
  onRedo,
  onToggleFormattingToolbar,
  onViewModeChange,
}: DocumentToolbarProps) {
  const [draftTitle, setDraftTitle] = useState(title);

  useEffect(() => {
    setDraftTitle(title);
  }, [title]);

  const commitTitle = () => {
    const trimmed = draftTitle.trim();
    if (!trimmed) {
      setDraftTitle(title);
      return;
    }
    if (trimmed !== title) {
      onTitleCommit(trimmed);
    }
  };

  const renderSaveIndicator = () => {
    if (saveStatus === 'idle') {
      return (
        <span className="inline-flex items-center gap-1 text-[var(--text-muted)] whitespace-nowrap">
          <span>New draft</span>
        </span>
      );
    }
    if (saveStatus === 'saving') {
      return (
        <span className="inline-flex items-center gap-1 text-[var(--text-secondary)] whitespace-nowrap">
          <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
          <span>Saving</span>
        </span>
      );
    }
    if (saveStatus === 'unsaved') {
      return (
        <span className="inline-flex items-center gap-1 text-amber-700 dark:text-amber-400 whitespace-nowrap">
          <Clock className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Unsaved</span>
        </span>
      );
    }
    if (saveStatus === 'error') {
      return (
        <span className="inline-flex items-center gap-1 text-red-700 dark:text-red-400 whitespace-nowrap">
          <AlertCircle className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Save failed</span>
        </span>
      );
    }
    const timeLabel = formatSavedTime(lastSavedAt);
    return (
      <span className="inline-flex items-center gap-1 text-emerald-700 dark:text-emerald-400 whitespace-nowrap">
        <Check className="h-3.5 w-3.5" aria-hidden="true" />
        <span>{timeLabel ? `Saved ${timeLabel}` : 'Saved'}</span>
      </span>
    );
  };

  return (
    <div className="shrink-0 border-b border-[var(--border-hairline)] bg-[var(--bg-chrome)] px-3 py-1.5 sm:px-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        {/* Left: Editable Title + Undo/Redo + Format Bar toggle */}
        <div className="flex min-w-0 flex-1 items-center gap-2">
          <label htmlFor="markdownx-doc-title" className="sr-only">
            Document title
          </label>
          <input
            id="markdownx-doc-title"
            type="text"
            value={draftTitle}
            maxLength={120}
            onChange={(e) => setDraftTitle(e.target.value)}
            onBlur={commitTitle}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.currentTarget.blur();
              } else if (e.key === 'Escape') {
                setDraftTitle(title);
                e.currentTarget.blur();
              }
            }}
            placeholder="Untitled Document"
            className="h-8 min-w-[120px] max-w-[300px] flex-1 truncate rounded-md border border-transparent bg-transparent px-2 text-sm font-semibold text-[var(--text-primary)] transition-colors hover:border-[var(--border-hairline)] hover:bg-[var(--bg-surface)] focus:border-[var(--accent)] focus:bg-[var(--bg-surface)] focus:outline-none"
          />

          <span
            className="hidden sm:inline-block h-4 w-px shrink-0 bg-[var(--border-hairline)]"
            aria-hidden="true"
          />

          <div className="flex items-center gap-0.5 shrink-0">
            <button
              type="button"
              onClick={onUndo}
              disabled={!canUndo}
              title="Undo (Ctrl+Z)"
              aria-label="Undo"
              className="inline-flex h-7 w-7 items-center justify-center rounded-md text-[var(--text-secondary)] transition-colors hover:bg-[var(--bg-hover)] hover:text-[var(--text-primary)] disabled:cursor-not-allowed disabled:opacity-40"
            >
              <Undo2 className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={onRedo}
              disabled={!canRedo}
              title="Redo (Ctrl+Y)"
              aria-label="Redo"
              className="inline-flex h-7 w-7 items-center justify-center rounded-md text-[var(--text-secondary)] transition-colors hover:bg-[var(--bg-hover)] hover:text-[var(--text-primary)] disabled:cursor-not-allowed disabled:opacity-40"
            >
              <Redo2 className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={onToggleFormattingToolbar}
              aria-pressed={showFormattingToolbar}
              title={showFormattingToolbar ? 'Hide formatting toolbar' : 'Show formatting toolbar'}
              aria-label={showFormattingToolbar ? 'Hide formatting toolbar' : 'Show formatting toolbar'}
              className={`hidden sm:inline-flex h-7 items-center gap-1 rounded-md px-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                showFormattingToolbar
                  ? 'bg-[var(--bg-hover)] text-[var(--text-primary)]'
                  : 'text-[var(--text-secondary)] hover:bg-[var(--bg-hover)] hover:text-[var(--text-primary)]'
              }`}
            >
              <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="hidden xl:inline">Format</span>
            </button>
          </div>
        </div>

        {/* Right: Quiet unboxed stats + Save status + View Switcher */}
        <div className="flex items-center gap-3 shrink-0">
          <div className="hidden lg:flex items-center gap-2 text-xs text-[var(--text-muted)] tabular-nums whitespace-nowrap">
            <span>{stats.words.toLocaleString()} words</span>
            <span aria-hidden="true">·</span>
            <span>{stats.characters.toLocaleString()} chars</span>
            <span aria-hidden="true">·</span>
            <span>{stats.readingTimeLabel}</span>
            <span aria-hidden="true">·</span>
            {renderSaveIndicator()}
          </div>

          <div
            role="tablist"
            aria-label="Workspace layout mode"
            className="inline-flex items-center rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-subtle)] p-0.5 shrink-0"
          >
            <button
              type="button"
              role="tab"
              aria-selected={viewMode === 'editor'}
              onClick={() => onViewModeChange('editor')}
              className={`inline-flex h-7 items-center gap-1 rounded-md px-2.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                viewMode === 'editor'
                  ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-xs'
                  : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              <PenLine className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Editor</span>
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={viewMode === 'split'}
              onClick={() => onViewModeChange('split')}
              className={`hidden md:inline-flex h-7 items-center gap-1 rounded-md px-2.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                viewMode === 'split'
                  ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-xs'
                  : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              <Columns2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Split</span>
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={viewMode === 'preview'}
              onClick={() => onViewModeChange('preview')}
              className={`inline-flex h-7 items-center gap-1 rounded-md px-2.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                viewMode === 'preview'
                  ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-xs'
                  : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              <Eye className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Preview</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
