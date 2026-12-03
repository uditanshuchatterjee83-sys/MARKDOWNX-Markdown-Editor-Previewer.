import type { EditorSettings } from '../types/settings';
import { sanitizeFilename, titleFromFilename } from '../utils/filenameUtils';
import { escapeHtml } from '../utils/sanitizeHtml';
import { renderMarkdownToSafeHtml } from './markdownService';

const MAX_IMPORT_FILE_BYTES = 5 * 1024 * 1024; // 5 MB safety limit
const VALID_MARKDOWN_EXTENSIONS = /\.(md|markdown)$/i;

function triggerBlobDownload(blob: Blob, filename: string): void {
  const objectUrl = URL.createObjectURL(blob);
  try {
    const link = document.createElement('a');
    link.href = objectUrl;
    link.download = filename;
    link.rel = 'noopener';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  } finally {
    // Delay revocation briefly so all browsers finish initiating download cleanly
    window.setTimeout(() => {
      URL.revokeObjectURL(objectUrl);
    }, 1000);
  }
}

export function downloadMarkdownFile(title: string, content: string): string {
  const filename = sanitizeFilename(title, '.md');
  const blob = new Blob([content], { type: 'text/markdown;charset=utf-8' });
  triggerBlobDownload(blob, filename);
  return filename;
}

export function buildStandaloneHtmlDocument(
  title: string,
  markdownContent: string,
  settings: EditorSettings
): string {
  const { html } = renderMarkdownToSafeHtml(markdownContent);
  const safeTitle = escapeHtml(title.trim() || 'Untitled Document');
  const fontFamily =
    settings.previewTypography === 'serif'
      ? 'Georgia, Cambria, "Times New Roman", Times, serif'
      : settings.previewTypography === 'mono'
        ? 'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace'
        : '-apple-system, BlinkMacSystemFont, "Segoe UI", Helvetica, Arial, sans-serif';

  const maxWidth =
    settings.previewMaxWidth === 'full'
      ? '100%'
      : settings.previewMaxWidth === 'wide'
        ? '960px'
        : '760px';

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${safeTitle}</title>
  <style>
    :root {
      color-scheme: light;
    }
    * { box-sizing: border-box; }
    body {
      margin: 0;
      padding: 48px 24px;
      background: #ffffff;
      color: #18181b;
      font-family: ${fontFamily};
      font-size: ${settings.previewFontSize}px;
      line-height: 1.7;
      -webkit-font-smoothing: antialiased;
    }
    main {
      max-width: ${maxWidth};
      margin: 0 auto;
    }
    h1, h2, h3, h4, h5, h6 {
      color: #09090b;
      font-weight: 700;
      line-height: 1.25;
      margin-top: 1.8em;
      margin-bottom: 0.6em;
      letter-spacing: -0.02em;
    }
    h1 { font-size: 2.1em; margin-top: 0; padding-bottom: 0.35em; border-bottom: 1px solid #e4e4e7; }
    h2 { font-size: 1.55em; padding-bottom: 0.25em; border-bottom: 1px solid #f4f4f5; }
    h3 { font-size: 1.25em; }
    h4 { font-size: 1.05em; }
    h5 { font-size: 0.95em; color: #3f3f46; }
    h6 { font-size: 0.85em; color: #71717a; }
    p { margin: 0 0 1.15em; }
    a { color: #2563eb; text-decoration: underline; text-underline-offset: 3px; }
    ul, ol { margin: 0 0 1.15em; padding-left: 1.65em; }
    li { margin: 0.3em 0; }
    li > ul, li > ol { margin-top: 0.3em; margin-bottom: 0.3em; }
    .mdx-task-item { list-style: none; margin-left: -1.4em; }
    .mdx-task-content { display: flex; align-items: flex-start; gap: 0.6em; }
    .mdx-task-text > p { margin: 0; }
    .mdx-checkbox {
      width: 15px;
      height: 15px;
      margin-top: 0.32em;
      border-radius: 4px;
      border: 1.5px solid #a1a1aa;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
    }
    .mdx-checkbox[data-checked="true"] {
      background: #2563eb;
      border-color: #2563eb;
    }
    .mdx-checkbox[data-checked="true"]::after {
      content: "";
      width: 4px;
      height: 8px;
      border: solid #ffffff;
      border-width: 0 2px 2px 0;
      transform: rotate(45deg);
      margin-bottom: 1px;
    }
    blockquote {
      margin: 1.25em 0;
      padding: 0.85em 1.15em;
      background: #fafafa;
      border: 1px solid #e4e4e7;
      border-radius: 8px;
      color: #3f3f46;
    }
    blockquote > p:last-child { margin-bottom: 0; }
    blockquote blockquote { margin: 0.75em 0 0; background: #ffffff; }
    code {
      font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
      font-size: 0.88em;
      background: #f4f4f5;
      color: #18181b;
      padding: 0.15em 0.38em;
      border-radius: 4px;
    }
    .mdx-code-block {
      margin: 1.25em 0;
      border: 1px solid #e4e4e7;
      border-radius: 8px;
      overflow: hidden;
      background: #fafafa;
    }
    .mdx-code-header {
      padding: 6px 14px;
      font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
      font-size: 12px;
      color: #52525b;
      border-bottom: 1px solid #e4e4e7;
      background: #f4f4f5;
    }
    pre {
      margin: 0;
      padding: 14px 16px;
      overflow-x: auto;
      line-height: 1.55;
    }
    pre code {
      background: transparent;
      padding: 0;
      border-radius: 0;
      font-size: 0.86em;
    }
    .mdx-table-wrap {
      width: 100%;
      overflow-x: auto;
      margin: 1.35em 0;
    }
    table {
      width: 100%;
      border-collapse: collapse;
      font-size: 0.92em;
      font-variant-numeric: tabular-nums;
    }
    th, td {
      border: 1px solid #e4e4e7;
      padding: 10px 14px;
      text-align: left;
    }
    th {
      background: #f4f4f5;
      font-weight: 600;
      color: #18181b;
    }
    hr {
      border: none;
      border-top: 1px solid #e4e4e7;
      margin: 2em 0;
    }
    img {
      max-width: 100%;
      height: auto;
      border-radius: 6px;
      display: block;
    }
    figure.mdx-figure { margin: 1.4em 0; }
    figcaption { font-size: 0.85em; color: #71717a; margin-top: 0.5em; }
    @media print {
      body { padding: 0; }
      main { max-width: 100%; }
      pre, table, blockquote { page-break-inside: avoid; }
      h1, h2, h3, h4 { page-break-after: avoid; }
    }
  </style>
</head>
<body>
  <main>
    ${html || '<p><em>Empty document</em></p>'}
  </main>
</body>
</html>`;
}

export function exportHtmlFile(
  title: string,
  markdownContent: string,
  settings: EditorSettings
): string {
  const filename = sanitizeFilename(title, '.html');
  const htmlDocument = buildStandaloneHtmlDocument(title, markdownContent, settings);
  const blob = new Blob([htmlDocument], { type: 'text/html;charset=utf-8' });
  triggerBlobDownload(blob, filename);
  return filename;
}

export interface ImportedMarkdownResult {
  title: string;
  content: string;
  filename: string;
}

export function readImportedMarkdownFile(file: File): Promise<ImportedMarkdownResult> {
  return new Promise((resolve, reject) => {
    if (!VALID_MARKDOWN_EXTENSIONS.test(file.name)) {
      reject(new Error('Unsupported file type. Please choose a .md or .markdown file.'));
      return;
    }

    if (file.size > MAX_IMPORT_FILE_BYTES) {
      reject(new Error('File is too large to import (maximum size is 5 MB).'));
      return;
    }

    const reader = new FileReader();

    reader.onload = () => {
      if (typeof reader.result !== 'string') {
        reject(new Error('Could not read the selected file as UTF-8 text.'));
        return;
      }
      resolve({
        title: titleFromFilename(file.name),
        content: reader.result,
        filename: file.name,
      });
    };

    reader.onerror = () => {
      reject(new Error('Failed to read the selected Markdown file. Please try again.'));
    };

    reader.readAsText(file, 'utf-8');
  });
}
