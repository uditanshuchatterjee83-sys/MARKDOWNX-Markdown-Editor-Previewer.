import {
  Download,
  FilePlus2,
  FolderOpen,
  Menu,
  Moon,
  Save,
  Settings,
  Sun,
  X,
} from 'lucide-react';
import { useState } from 'react';
import type { ThemeMode } from '../types/settings';
import { ExportMenu } from './ExportMenu';

interface NavbarProps {
  theme: ThemeMode;
  hasUnsavedChanges: boolean;
  onNewDocument: () => void;
  onOpenLibrary: () => void;
  onSaveDocument: () => void;
  onDownloadMarkdown: () => void;
  onExportHtml: () => void;
  onExportPdf: () => void;
  onImportClick: () => void;
  onToggleTheme: () => void;
  onOpenSettings: () => void;
}

export function Navbar({
  theme,
  hasUnsavedChanges,
  onNewDocument,
  onOpenLibrary,
  onSaveDocument,
  onDownloadMarkdown,
  onExportHtml,
  onExportPdf,
  onImportClick,
  onToggleTheme,
  onOpenSettings,
}: NavbarProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <header className="relative z-30 shrink-0 border-b border-[var(--border-hairline)] bg-[var(--bg-surface)]">
      <div className="flex h-12 items-center justify-between gap-3 px-3 sm:px-4">
        {/* Zone 1: Brand mark */}
        <div className="flex items-center gap-2.5 shrink-0">
          <svg
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            aria-hidden="true"
            className="shrink-0"
          >
            <rect
              x="1.5"
              y="1.5"
              width="21"
              height="21"
              rx="5"
              className="fill-[var(--accent)]"
            />
            <path
              d="M6.25 16V8H8.2L10.5 11.45L12.8 8H14.75V16H12.95V11.05L10.5 14.55L8.05 11.05V16H6.25Z"
              fill="#FFFFFF"
            />
            <path
              d="M15.8 11.8L18.45 16H16.65L15.1 13.45L15.8 11.8ZM18.4 8L16.7 10.85L15.95 9.65L16.95 8H18.4Z"
              fill="#DBEAFE"
            />
          </svg>
          <span className="text-sm font-bold tracking-tight text-[var(--text-primary)] whitespace-nowrap shrink-0">
            MARKDOWNX
          </span>
        </div>

        {/* Zone 2: Desktop primary document actions */}
        <nav
          aria-label="Document actions"
          className="hidden md:flex items-center gap-1.5"
        >
          <button
            type="button"
            onClick={onNewDocument}
            className="inline-flex h-8 items-center gap-1.5 rounded-md px-2.5 text-xs font-medium text-[var(--text-secondary)] transition-colors hover:bg-[var(--bg-hover)] hover:text-[var(--text-primary)] whitespace-nowrap shrink-0"
          >
            <FilePlus2 className="h-3.5 w-3.5" aria-hidden="true" />
            <span>New</span>
          </button>

          <button
            type="button"
            onClick={onOpenLibrary}
            className="inline-flex h-8 items-center gap-1.5 rounded-md px-2.5 text-xs font-medium text-[var(--text-secondary)] transition-colors hover:bg-[var(--bg-hover)] hover:text-[var(--text-primary)] whitespace-nowrap shrink-0"
          >
            <FolderOpen className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Open</span>
          </button>

          <button
            type="button"
            onClick={onSaveDocument}
            title="Save document locally (Ctrl+S)"
            className={`inline-flex h-8 items-center gap-1.5 rounded-md px-2.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
              hasUnsavedChanges
                ? 'bg-[var(--accent)] text-white hover:bg-[var(--accent-hover)]'
                : 'text-[var(--text-secondary)] hover:bg-[var(--bg-hover)] hover:text-[var(--text-primary)]'
            }`}
          >
            <Save className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Save</span>
          </button>

          <button
            type="button"
            onClick={onDownloadMarkdown}
            title="Download as .md file"
            className="inline-flex h-8 items-center gap-1.5 rounded-md px-2.5 text-xs font-medium text-[var(--text-secondary)] transition-colors hover:bg-[var(--bg-hover)] hover:text-[var(--text-primary)] whitespace-nowrap shrink-0"
          >
            <Download className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Download .md</span>
          </button>

          <ExportMenu
            onDownloadMarkdown={onDownloadMarkdown}
            onExportHtml={onExportHtml}
            onExportPdf={onExportPdf}
            onImportClick={onImportClick}
          />
        </nav>

        {/* Zone 3: Theme, Settings, and Mobile menu toggle */}
        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            onClick={onSaveDocument}
            aria-label="Save document"
            title="Save document (Ctrl+S)"
            className={`inline-flex md:hidden h-8 items-center gap-1 rounded-md px-2.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
              hasUnsavedChanges
                ? 'bg-[var(--accent)] text-white'
                : 'border border-[var(--border-hairline)] text-[var(--text-primary)]'
            }`}
          >
            <Save className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Save</span>
          </button>

          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
            title={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
            className="inline-flex h-8 w-8 items-center justify-center rounded-md text-[var(--text-secondary)] transition-colors hover:bg-[var(--bg-hover)] hover:text-[var(--text-primary)] shrink-0"
          >
            {theme === 'dark' ? (
              <Sun className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Moon className="h-4 w-4" aria-hidden="true" />
            )}
          </button>

          <button
            type="button"
            onClick={onOpenSettings}
            aria-label="Open settings"
            title="Editor & Preview Settings"
            className="inline-flex h-8 w-8 items-center justify-center rounded-md text-[var(--text-secondary)] transition-colors hover:bg-[var(--bg-hover)] hover:text-[var(--text-primary)] shrink-0"
          >
            <Settings className="h-4 w-4" aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileMenuOpen}
            className="inline-flex md:hidden h-8 w-8 items-center justify-center rounded-md text-[var(--text-secondary)] transition-colors hover:bg-[var(--bg-hover)] hover:text-[var(--text-primary)] shrink-0"
          >
            {mobileMenuOpen ? (
              <X className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Menu className="h-4 w-4" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile collapsible actions drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3 py-2.5 shadow-md">
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                onNewDocument();
              }}
              className="flex items-center justify-center gap-1.5 rounded-lg border border-[var(--border-hairline)] px-3 py-2 text-xs font-medium text-[var(--text-primary)] hover:bg-[var(--bg-hover)] whitespace-nowrap"
            >
              <FilePlus2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>New Document</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                onOpenLibrary();
              }}
              className="flex items-center justify-center gap-1.5 rounded-lg border border-[var(--border-hairline)] px-3 py-2 text-xs font-medium text-[var(--text-primary)] hover:bg-[var(--bg-hover)] whitespace-nowrap"
            >
              <FolderOpen className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Open Library</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                onDownloadMarkdown();
              }}
              className="flex items-center justify-center gap-1.5 rounded-lg border border-[var(--border-hairline)] px-3 py-2 text-xs font-medium text-[var(--text-primary)] hover:bg-[var(--bg-hover)] whitespace-nowrap"
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Download .md</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                onImportClick();
              }}
              className="flex items-center justify-center gap-1.5 rounded-lg border border-[var(--border-hairline)] px-3 py-2 text-xs font-medium text-[var(--text-primary)] hover:bg-[var(--bg-hover)] whitespace-nowrap"
            >
              <span>Import .md</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                onExportHtml();
              }}
              className="flex items-center justify-center gap-1.5 rounded-lg border border-[var(--border-hairline)] px-3 py-2 text-xs font-medium text-[var(--text-primary)] hover:bg-[var(--bg-hover)] whitespace-nowrap"
            >
              <span>Export HTML</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                onExportPdf();
              }}
              className="flex items-center justify-center gap-1.5 rounded-lg border border-[var(--border-hairline)] px-3 py-2 text-xs font-medium text-[var(--text-primary)] hover:bg-[var(--bg-hover)] whitespace-nowrap"
            >
              <span>Export PDF</span>
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
