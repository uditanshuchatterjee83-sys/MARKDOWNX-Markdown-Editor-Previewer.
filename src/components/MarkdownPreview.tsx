import { AlertTriangle, FileText, FileUp, Sparkles } from 'lucide-react';
import { memo, useEffect, useRef } from 'react';
import {
  PREVIEW_FONT_STACKS,
  type PreviewMaxWidth,
  type PreviewTypography,
} from '../types/settings';

interface MarkdownPreviewProps {
  html: string;
  isEmpty: boolean;
  parseError?: string;
  fontSize: number;
  typography: PreviewTypography;
  maxWidth: PreviewMaxWidth;
  onLoadSample?: () => void;
  onImportClick?: () => void;
}

const MAX_WIDTH_CLASSES: Record<PreviewMaxWidth, string> = {
  comfortable: 'max-w-[68ch]',
  wide: 'max-w-[88ch]',
  full: 'max-w-none',
};

function MarkdownPreviewComponent({
  html,
  isEmpty,
  parseError,
  fontSize,
  typography,
  maxWidth,
  onLoadSample,
  onImportClick,
}: MarkdownPreviewProps) {
  const articleRef = useRef<HTMLElement | null>(null);

  // Gracefully replace broken image links with informative fallback elements
  useEffect(() => {
    const container = articleRef.current;
    if (!container) {
      return;
    }

    const images = Array.from(container.querySelectorAll('img'));
    const cleanups: Array<() => void> = [];

    const handleBrokenImage = (img: HTMLImageElement) => {
      if (img.dataset.fallbackApplied === 'true') {
        return;
      }
      img.dataset.fallbackApplied = 'true';

      const fallback = document.createElement('div');
      fallback.className = 'mdx-image-fallback';
      fallback.setAttribute('role', 'img');
      const altText = img.getAttribute('alt') || 'Image unavailable';
      fallback.setAttribute('aria-label', `Image could not be loaded: ${altText}`);
      fallback.textContent = `Image unavailable — ${altText}`;

      img.replaceWith(fallback);
    };

    images.forEach((img) => {
      if (img.getAttribute('data-blocked-image') === 'true') {
        handleBrokenImage(img);
        return;
      }
      if (img.complete && img.naturalWidth === 0) {
        handleBrokenImage(img);
        return;
      }
      const onError = () => handleBrokenImage(img);
      img.addEventListener('error', onError);
      cleanups.push(() => img.removeEventListener('error', onError));
    });

    return () => {
      cleanups.forEach((fn) => fn());
    };
  }, [html]);

  if (isEmpty) {
    return (
      <div className="flex h-full flex-col items-center justify-center px-6 py-16 text-center">
        <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-subtle)] text-[var(--text-muted)]">
          <FileText className="h-5 w-5" aria-hidden="true" />
        </div>
        <h2 className="text-base font-semibold text-[var(--text-primary)]">
          Ready to write
        </h2>
        <p className="mt-1.5 max-w-sm text-sm leading-relaxed text-[var(--text-secondary)]">
          Start typing Markdown in the editor to see your formatted document render here in real time.
        </p>

        {(onImportClick || onLoadSample) && (
          <div className="mt-5 flex flex-wrap items-center justify-center gap-2">
            {onImportClick && (
              <button
                type="button"
                onClick={onImportClick}
                className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3.5 text-xs font-medium text-[var(--text-primary)] transition-colors hover:bg-[var(--bg-hover)] whitespace-nowrap"
              >
                <FileUp className="h-3.5 w-3.5 text-[var(--text-secondary)]" aria-hidden="true" />
                <span>Import .md File</span>
              </button>
            )}
            {onLoadSample && (
              <button
                type="button"
                onClick={onLoadSample}
                className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3.5 text-xs font-medium text-[var(--text-secondary)] transition-colors hover:bg-[var(--bg-hover)] hover:text-[var(--text-primary)] whitespace-nowrap"
              >
                <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Load Sample Guide</span>
              </button>
            )}
          </div>
        )}

        <div className="mt-8 flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-xs text-[var(--text-muted)]">
          <span className="font-mono"># Heading</span>
          <span aria-hidden="true">·</span>
          <span className="font-mono">**bold**</span>
          <span aria-hidden="true">·</span>
          <span className="font-mono">- [ ] task</span>
          <span aria-hidden="true">·</span>
          <span className="font-mono">`code`</span>
        </div>
      </div>
    );
  }

  return (
    <div className="px-6 py-7 sm:px-9 sm:py-8">
      {parseError && (
        <div
          role="alert"
          className="mb-5 flex items-center gap-2.5 rounded-lg border border-amber-300/70 bg-amber-50 px-3.5 py-2.5 text-xs text-amber-900 dark:border-amber-700/60 dark:bg-amber-950/40 dark:text-amber-200"
        >
          <AlertTriangle className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{parseError}</span>
        </div>
      )}

      {/* HTML is strictly sanitized via DOMPurify in markdownService.ts */}
      <article
        ref={articleRef}
        aria-label="Rendered Markdown preview"
        className={`mdx-preview mx-auto ${MAX_WIDTH_CLASSES[maxWidth]}`}
        style={{
          fontSize: `${fontSize}px`,
          fontFamily: PREVIEW_FONT_STACKS[typography],
        }}
        dangerouslySetInnerHTML={{ __html: html }}
      />
    </div>
  );
}

export const MarkdownPreview = memo(MarkdownPreviewComponent);
