import { AlertCircle, Check, Clock, Loader2 } from 'lucide-react';
import type { CursorPosition, DocumentStats, SaveStatus } from '../types/document';

interface StatusBarProps {
  stats: DocumentStats;
  cursor: CursorPosition;
  saveStatus: SaveStatus;
  autoSaveEnabled: boolean;
  isEmpty: boolean;
  lastSavedAt: string | null;
}

export function StatusBar({
  stats,
  cursor,
  saveStatus,
  autoSaveEnabled,
  isEmpty,
  lastSavedAt,
}: StatusBarProps) {
  const editingLabel = isEmpty ? 'Ready' : 'Editing';

  const savedTime = lastSavedAt
    ? new Date(lastSavedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    : '';

  const renderLocalStatus = () => {
    if (saveStatus === 'idle') {
      return (
        <span className="inline-flex items-center gap-1 text-[var(--text-muted)]">
          <span>Not saved yet</span>
        </span>
      );
    }
    if (saveStatus === 'saving') {
      return (
        <span className="inline-flex items-center gap-1 text-[var(--text-secondary)]">
          <Loader2 className="h-3 w-3 animate-spin" aria-hidden="true" />
          <span>Saving locally</span>
        </span>
      );
    }
    if (saveStatus === 'error') {
      return (
        <span className="inline-flex items-center gap-1 text-red-700 dark:text-red-400">
          <AlertCircle className="h-3 w-3" aria-hidden="true" />
          <span>Storage error</span>
        </span>
      );
    }
    if (saveStatus === 'unsaved') {
      return (
        <span className="inline-flex items-center gap-1 text-amber-700 dark:text-amber-400">
          <Clock className="h-3 w-3" aria-hidden="true" />
          <span>{autoSaveEnabled ? 'Unsaved changes' : 'Unsaved (auto-save off)'}</span>
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 text-[var(--text-secondary)]">
        <Check className="h-3 w-3 text-emerald-700 dark:text-emerald-400" aria-hidden="true" />
        <span>{savedTime ? `Saved locally · ${savedTime}` : 'Saved locally'}</span>
      </span>
    );
  };

  return (
    <footer
      aria-label="Document status"
      className="flex h-8 shrink-0 items-center justify-between gap-4 border-t border-[var(--border-hairline)] bg-[var(--bg-chrome)] px-3 text-xs text-[var(--text-muted)] tabular-nums sm:px-4"
    >
      <div className="flex min-w-0 items-center gap-2 overflow-hidden whitespace-nowrap">
        <span className="text-[var(--text-secondary)]">{editingLabel}</span>
        <span aria-hidden="true">·</span>
        <span>
          Ln {cursor.line}, Col {cursor.column}
          {cursor.selectionLength > 0 ? ` (${cursor.selectionLength} sel)` : ''}
        </span>
        <span className="hidden sm:inline" aria-hidden="true">
          ·
        </span>
        <span className="hidden sm:inline">{stats.lines.toLocaleString()} lines</span>
      </div>

      <div className="flex items-center gap-2 whitespace-nowrap shrink-0">
        <span className="hidden md:inline">{stats.words.toLocaleString()} words</span>
        <span className="hidden md:inline" aria-hidden="true">
          ·
        </span>
        <span className="hidden lg:inline">
          {stats.characters.toLocaleString()} chars ({stats.charactersNoSpaces.toLocaleString()} no spaces)
        </span>
        <span className="hidden lg:inline" aria-hidden="true">
          ·
        </span>
        {renderLocalStatus()}
      </div>
    </footer>
  );
}
