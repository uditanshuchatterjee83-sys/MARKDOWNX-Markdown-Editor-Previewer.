import { useEffect, useMemo, useState } from 'react';
import { renderMarkdownToSafeHtml } from '../services/markdownService';

const LARGE_DOCUMENT_THRESHOLD = 20000;
const LARGE_DOCUMENT_DEBOUNCE_MS = 120;

export function useMarkdown(markdown: string): { html: string; parseError?: string } {
  const isLarge = markdown.length > LARGE_DOCUMENT_THRESHOLD;
  const [deferredMarkdown, setDeferredMarkdown] = useState(markdown);

  useEffect(() => {
    if (!isLarge) {
      setDeferredMarkdown(markdown);
      return;
    }

    const timer = window.setTimeout(() => {
      setDeferredMarkdown(markdown);
    }, LARGE_DOCUMENT_DEBOUNCE_MS);

    return () => {
      window.clearTimeout(timer);
    };
  }, [markdown, isLarge]);

  const source = isLarge ? deferredMarkdown : markdown;

  return useMemo(() => {
    const result = renderMarkdownToSafeHtml(source);
    return {
      html: result.html,
      parseError: result.error,
    };
  }, [source]);
}
