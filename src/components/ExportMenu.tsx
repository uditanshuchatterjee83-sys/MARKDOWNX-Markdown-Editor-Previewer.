import {
  ChevronDown,
  Download,
  FileCode,
  FileUp,
  Printer,
  Share,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';

interface ExportMenuProps {
  onDownloadMarkdown: () => void;
  onExportHtml: () => void;
  onExportPdf: () => void;
  onImportClick: () => void;
}

export function ExportMenu({
  onDownloadMarkdown,
  onExportHtml,
  onExportPdf,
  onImportClick,
}: ExportMenuProps) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!open) {
      return;
    }
    const handleOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [open]);

  return (
    <div ref={containerRef} className="relative shrink-0">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-haspopup="menu"
        aria-expanded={open}
        className="inline-flex h-8 items-center gap-1.5 rounded-md border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-2.5 text-xs font-medium text-[var(--text-primary)] transition-colors hover:bg-[var(--bg-hover)] whitespace-nowrap shrink-0"
      >
        <Share className="h-3.5 w-3.5 text-[var(--text-secondary)]" aria-hidden="true" />
        <span>Export</span>
        <ChevronDown className="h-3.5 w-3.5 text-[var(--text-muted)]" aria-hidden="true" />
      </button>

      {open && (
        <div
          role="menu"
          aria-label="Export and import options"
          className="absolute right-0 top-full z-40 mt-1.5 w-56 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] py-1.5 shadow-lg"
        >
          <button
            type="button"
            role="menuitem"
            onClick={() => {
              setOpen(false);
              onExportHtml();
            }}
            className="flex w-full items-center gap-2.5 px-3 py-2 text-left text-xs text-[var(--text-primary)] transition-colors hover:bg-[var(--bg-hover)]"
          >
            <FileCode className="h-4 w-4 shrink-0 text-[var(--text-secondary)]" aria-hidden="true" />
            <div>
              <div className="font-medium">Export HTML</div>
              <div className="text-[11px] text-[var(--text-muted)]">Standalone styled .html</div>
            </div>
          </button>

          <button
            type="button"
            role="menuitem"
            onClick={() => {
              setOpen(false);
              onExportPdf();
            }}
            className="flex w-full items-center gap-2.5 px-3 py-2 text-left text-xs text-[var(--text-primary)] transition-colors hover:bg-[var(--bg-hover)]"
          >
            <Printer className="h-4 w-4 shrink-0 text-[var(--text-secondary)]" aria-hidden="true" />
            <div>
              <div className="font-medium">Export PDF / Print</div>
              <div className="text-[11px] text-[var(--text-muted)]">Clean print dialog output</div>
            </div>
          </button>

          <button
            type="button"
            role="menuitem"
            onClick={() => {
              setOpen(false);
              onDownloadMarkdown();
            }}
            className="flex w-full items-center gap-2.5 px-3 py-2 text-left text-xs text-[var(--text-primary)] transition-colors hover:bg-[var(--bg-hover)]"
          >
            <Download className="h-4 w-4 shrink-0 text-[var(--text-secondary)]" aria-hidden="true" />
            <div>
              <div className="font-medium">Download Markdown</div>
              <div className="text-[11px] text-[var(--text-muted)]">Raw UTF-8 .md file</div>
            </div>
          </button>

          <div className="my-1.5 border-t border-[var(--border-hairline)]" role="separator" />

          <button
            type="button"
            role="menuitem"
            onClick={() => {
              setOpen(false);
              onImportClick();
            }}
            className="flex w-full items-center gap-2.5 px-3 py-2 text-left text-xs text-[var(--text-primary)] transition-colors hover:bg-[var(--bg-hover)]"
          >
            <FileUp className="h-4 w-4 shrink-0 text-[var(--text-secondary)]" aria-hidden="true" />
            <div>
              <div className="font-medium">Import Markdown</div>
              <div className="text-[11px] text-[var(--text-muted)]">Load local .md or .markdown</div>
            </div>
          </button>
        </div>
      )}
    </div>
  );
}
