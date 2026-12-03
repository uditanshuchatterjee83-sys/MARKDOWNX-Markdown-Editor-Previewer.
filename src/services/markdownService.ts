import { Marked, type Tokens } from 'marked';
import {
  escapeHtml,
  isExternalHttpUrl,
  isSafeImageUrl,
  isSafeLinkUrl,
  sanitizeHtml,
} from '../utils/sanitizeHtml';

function slugifyHeading(text: string): string {
  const plain = text
    .replace(/<[^>]+>/g, '')
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-');
  return plain || 'section';
}

function createMarkdownInstance(): Marked {
  const instance = new Marked({
    gfm: true,
    breaks: false,
    pedantic: false,
  });

  const renderer = {
    heading(this: { parser: { parseInline: (tokens: Tokens.Generic[]) => string } }, token: Tokens.Heading): string {
      const renderedText = this.parser.parseInline(token.tokens);
      const depth = Math.min(Math.max(token.depth, 1), 6);
      const id = slugifyHeading(token.text);
      return `<h${depth} id="${escapeHtml(id)}">${renderedText}</h${depth}>\n`;
    },

    code(token: Tokens.Code): string {
      const rawLang = (token.lang || '').trim().split(/\s+/)[0] || '';
      const safeLang = rawLang.replace(/[^a-zA-Z0-9_+#.-]/g, '').slice(0, 32);
      const escapedCode = escapeHtml(token.text);
      const langHeader = safeLang
        ? `<div class="mdx-code-header"><span class="mdx-code-lang">${escapeHtml(safeLang)}</span></div>`
        : '';
      const langClass = safeLang ? ` class="language-${escapeHtml(safeLang)}"` : '';
      return `<div class="mdx-code-block" data-lang="${escapeHtml(safeLang)}">${langHeader}<pre><code${langClass}>${escapedCode}</code></pre></div>\n`;
    },

    codespan(token: Tokens.Codespan): string {
      return `<code>${escapeHtml(token.text)}</code>`;
    },

    link(this: { parser: { parseInline: (tokens: Tokens.Generic[]) => string } }, token: Tokens.Link): string {
      const text = this.parser.parseInline(token.tokens);
      const rawHref = token.href || '';
      if (!isSafeLinkUrl(rawHref)) {
        return `<span class="mdx-blocked-link" data-blocked-url="true" title="Blocked unsafe link">${text}</span>`;
      }
      const titleAttr = token.title ? ` title="${escapeHtml(token.title)}"` : '';
      const externalAttrs = isExternalHttpUrl(rawHref)
        ? ' target="_blank" rel="noopener noreferrer nofollow"'
        : '';
      return `<a href="${escapeHtml(rawHref)}"${titleAttr}${externalAttrs}>${text}</a>`;
    },

    image(token: Tokens.Image): string {
      const rawSrc = token.href || '';
      const alt = escapeHtml(token.text || 'Embedded image');
      const titleAttr = token.title ? ` title="${escapeHtml(token.title)}"` : '';
      if (!isSafeImageUrl(rawSrc)) {
        return `<span class="mdx-blocked-image" data-blocked-image="true">Blocked unsafe image: ${alt}</span>`;
      }
      return `<figure class="mdx-figure"><img src="${escapeHtml(rawSrc)}" alt="${alt}"${titleAttr} referrerpolicy="no-referrer" loading="lazy" />${
        token.title ? `<figcaption>${escapeHtml(token.title)}</figcaption>` : ''
      }</figure>`;
    },

    table(
      this: { parser: { parseInline: (tokens: Tokens.Generic[]) => string } },
      token: Tokens.Table
    ): string {
      const headerCells = token.header
        .map((cell, index) => {
          const align = token.align[index];
          const alignAttr = align ? ` align="${escapeHtml(align)}"` : '';
          return `<th${alignAttr}>${this.parser.parseInline(cell.tokens)}</th>`;
        })
        .join('');

      const bodyRows = token.rows
        .map((row) => {
          const cells = row
            .map((cell, index) => {
              const align = token.align[index];
              const alignAttr = align ? ` align="${escapeHtml(align)}"` : '';
              return `<td${alignAttr}>${this.parser.parseInline(cell.tokens)}</td>`;
            })
            .join('');
          return `<tr>${cells}</tr>`;
        })
        .join('\n');

      return `<div class="mdx-table-wrap"><table><thead><tr>${headerCells}</tr></thead><tbody>${bodyRows}</tbody></table></div>\n`;
    },

    listitem(
      this: { parser: { parse: (tokens: Tokens.Generic[], top?: boolean) => string } },
      token: Tokens.ListItem
    ): string {
      if (token.task) {
        const checked = Boolean(token.checked);
        const checkbox = `<span class="mdx-checkbox" data-checked="${checked ? 'true' : 'false'}" role="checkbox" aria-checked="${checked ? 'true' : 'false'}" aria-label="${checked ? 'Completed task' : 'Pending task'}"></span>`;
        const inner = this.parser.parse(token.tokens, Boolean(token.loose));
        const body = `<div class="mdx-task-content">${checkbox}<div class="mdx-task-text">${inner}</div></div>`;
        return `<li class="mdx-task-item" data-checked="${checked ? 'true' : 'false'}">${body}</li>\n`;
      }
      const body = this.parser.parse(token.tokens, Boolean(token.loose));
      return `<li>${body}</li>\n`;
    },

    checkbox(): string {
      // Rendered inside listitem() with full accessible wrapper markup
      return '';
    },
  };

  instance.use({ renderer });
  return instance;
}

const markedInstance = createMarkdownInstance();

export interface RenderMarkdownResult {
  html: string;
  error?: string;
}

export function renderMarkdownToSafeHtml(markdown: string): RenderMarkdownResult {
  if (!markdown || !markdown.trim()) {
    return { html: '' };
  }

  try {
    const rawHtml = markedInstance.parse(markdown, { async: false });
    const safeHtml = sanitizeHtml(typeof rawHtml === 'string' ? rawHtml : '');
    return { html: safeHtml };
  } catch {
    return {
      html: `<p>${escapeHtml(markdown)}</p>`,
      error: 'Unable to parse some Markdown syntax. Displaying plain text safely.',
    };
  }
}
