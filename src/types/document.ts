export interface MarkdownDocument {
  id: string;
  title: string;
  content: string;
  createdAt: string;
  updatedAt: string;
  isSample?: boolean;
}

export interface CursorPosition {
  line: number;
  column: number;
  selectionLength: number;
}

export interface DocumentStats {
  words: number;
  characters: number;
  charactersNoSpaces: number;
  lines: number;
  readingTimeMinutes: number;
  readingTimeLabel: string;
}

export type SaveStatus = 'idle' | 'saved' | 'saving' | 'unsaved' | 'error';

export type ToastType = 'success' | 'error' | 'warning' | 'info';

export interface ToastMessage {
  id: string;
  type: ToastType;
  title: string;
  description?: string;
}

export type WorkspaceViewMode = 'split' | 'editor' | 'preview';
