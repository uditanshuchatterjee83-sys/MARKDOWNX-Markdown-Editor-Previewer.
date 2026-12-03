import type { EditorView } from '@codemirror/view';

export const SAMPLE_DOCUMENT_TITLE = 'Welcome to MARKDOWNX';

export const SAMPLE_DOCUMENT_CONTENT = `# Welcome to MARKDOWNX

MARKDOWNX is a fast, distraction-free **Markdown editor and live previewer** built to run entirely in your browser. Every document is saved locally on your device—no cloud accounts, no external servers, and zero latency.

---

## Core Formatting

Write natural prose with **bold emphasis**, *italic styling*, ***bold italics***, and ~~strikethrough edits~~. You can also reference inline commands like \`npm run build\` or keyboard shortcuts such as \`Ctrl+B\` and \`Ctrl+S\`.

> Good technical documentation is concise, structured, and effortless to scan.
>
> > Nested blockquotes work cleanly too, preserving clear visual hierarchy for callouts and citations.

### Heading Hierarchy

#### Level 4 Subsection
##### Level 5 Detail Note
###### Level 6 Metadata Caption

---

## Structured Lists & Task Tracking

### Unordered List

- Instant split-screen live preview
  - Independent scrolling for editor and preview
  - Resizable divider with keyboard support
- Local document library with auto-save
- Secure HTML sanitization via DOMPurify

### Ordered List

1. Draft or import an existing \`.md\` document
2. Format text using the toolbar or keyboard shortcuts
   1. Press \`Ctrl+B\` for bold text
   2. Press \`Ctrl+I\` for italic text
   3. Press \`Ctrl+K\` to insert a link
3. Download Markdown, export standalone HTML, or print to PDF

### Release Checklist (Task List)

- [x] Configure live Markdown parsing and sanitization
- [x] Add Light and Dark reading themes
- [x] Support local document management and auto-save
- [ ] Write your own document or click **New** to start fresh

---

## Data Tables

| Shortcut | Action | Scope |
| :--- | :--- | ---: |
| \`Ctrl + B\` | Bold selection | Editor |
| \`Ctrl + I\` | Italic selection | Editor |
| \`Ctrl + K\` | Insert Markdown link | Editor |
| \`Ctrl + S\` | Save to LocalStorage | Document |
| \`Ctrl + Z / Y\` | Undo & Redo history | Editor |

---

## Code Blocks

Fenced code blocks preserve indentation, display language labels, and render safely as plain text:

\`\`\`typescript
interface DocumentSummary {
  title: string;
  words: number;
  readingTimeMinutes: number;
}

export function estimateReadingTime(words: number, wpm = 200): number {
  return words === 0 ? 0 : Math.max(1, Math.ceil(words / wpm));
}
\`\`\`

---

## Links & Visuals

Explore the official [CommonMark Specification](https://commonmark.org) or the [GitHub Flavored Markdown Guide](https://github.github.com/gfm/) in a safe new tab.

You can also embed images with standard Markdown syntax:

\`\`\`markdown
![Architecture diagram](https://example.com/diagram.png)
\`\`\`

---

*Ready to write? Clear this sample or create a **New** document from the top bar.*
`;

export type FormatActionType =
  | 'h1'
  | 'h2'
  | 'h3'
  | 'h4'
  | 'h5'
  | 'h6'
  | 'bold'
  | 'italic'
  | 'strikethrough'
  | 'inline-code'
  | 'code-block'
  | 'ordered-list'
  | 'unordered-list'
  | 'task-list'
  | 'blockquote'
  | 'link'
  | 'image'
  | 'table'
  | 'hr';

function wrapSelection(
  view: EditorView,
  prefix: string,
  suffix: string,
  placeholder: string
): void {
  const { state } = view;
  const { from, to } = state.selection.main;
  const selected = state.sliceDoc(from, to);

  if (selected.length > 0) {
    // Toggle off if already wrapped identically
    const beforeStart = Math.max(0, from - prefix.length);
    const afterEnd = Math.min(state.doc.length, to + suffix.length);
    const beforeText = state.sliceDoc(beforeStart, from);
    const afterText = state.sliceDoc(to, afterEnd);

    if (beforeText === prefix && afterText === suffix) {
      view.dispatch({
        changes: [
          { from: beforeStart, to: from, insert: '' },
          { from: to, to: afterEnd, insert: '' },
        ],
        selection: { anchor: beforeStart, head: beforeStart + selected.length },
      });
      view.focus();
      return;
    }

    const insert = `${prefix}${selected}${suffix}`;
    view.dispatch({
      changes: { from, to, insert },
      selection: { anchor: from + prefix.length, head: from + prefix.length + selected.length },
    });
  } else {
    const insert = `${prefix}${placeholder}${suffix}`;
    view.dispatch({
      changes: { from, to, insert },
      selection: { anchor: from + prefix.length, head: from + prefix.length + placeholder.length },
    });
  }
  view.focus();
}

function prefixSelectedLines(
  view: EditorView,
  getPrefix: (index: number) => string,
  placeholder: string,
  replaceHeadingPrefix = false
): void {
  const { state } = view;
  const { from, to } = state.selection.main;
  const startLine = state.doc.lineAt(from);
  const endLine = state.doc.lineAt(to);

  const lines: string[] = [];
  for (let lineNum = startLine.number; lineNum <= endLine.number; lineNum++) {
    const line = state.doc.line(lineNum);
    let text = line.text;
    if (replaceHeadingPrefix) {
      text = text.replace(/^#{1,6}\s+/, '');
    }
    const prefix = getPrefix(lineNum - startLine.number);
    lines.push(text.length > 0 ? `${prefix}${text}` : `${prefix}${placeholder}`);
  }

  const insert = lines.join('\n');
  const originalStart = startLine.from;
  const originalEnd = endLine.to;

  // Select placeholder if single empty line was populated
  const isSingleEmpty = startLine.number === endLine.number && startLine.text.trim().length === 0;
  const firstPrefixLen = getPrefix(0).length;

  view.dispatch({
    changes: { from: originalStart, to: originalEnd, insert },
    selection: isSingleEmpty
      ? { anchor: originalStart + firstPrefixLen, head: originalStart + insert.length }
      : { anchor: originalStart + insert.length },
  });
  view.focus();
}

function insertBlock(
  view: EditorView,
  blockText: string,
  selectOffsetStart: number,
  selectOffsetEnd: number
): void {
  const { state } = view;
  const { from, to } = state.selection.main;
  const line = state.doc.lineAt(from);
  const needsLeadingNewline = line.text.trim().length > 0 && from > line.from;
  const leading = needsLeadingNewline ? '\n\n' : '';
  const nextChar = state.sliceDoc(to, Math.min(state.doc.length, to + 1));
  const trailing = nextChar && nextChar !== '\n' ? '\n\n' : '\n';

  const insert = `${leading}${blockText}${trailing}`;
  const base = from + leading.length;

  view.dispatch({
    changes: { from, to, insert },
    selection: {
      anchor: base + selectOffsetStart,
      head: base + selectOffsetEnd,
    },
  });
  view.focus();
}

export function applyMarkdownFormat(view: EditorView, action: FormatActionType): void {
  const { state } = view;
  const { from, to } = state.selection.main;
  const selected = state.sliceDoc(from, to);

  switch (action) {
    case 'h1':
    case 'h2':
    case 'h3':
    case 'h4':
    case 'h5':
    case 'h6': {
      const level = Number(action.slice(1));
      const hashes = '#'.repeat(level) + ' ';
      prefixSelectedLines(view, () => hashes, `Heading ${level}`, true);
      break;
    }
    case 'bold':
      wrapSelection(view, '**', '**', 'bold text');
      break;
    case 'italic':
      wrapSelection(view, '*', '*', 'italic text');
      break;
    case 'strikethrough':
      wrapSelection(view, '~~', '~~', 'strikethrough text');
      break;
    case 'inline-code':
      wrapSelection(view, '`', '`', 'code');
      break;
    case 'code-block': {
      if (selected.length > 0) {
        const block = `\`\`\`typescript\n${selected}\n\`\`\``;
        insertBlock(view, block, 3, 13);
      } else {
        const placeholder = '// Write code here';
        const block = `\`\`\`javascript\n${placeholder}\n\`\`\``;
        insertBlock(view, block, 14, 14 + placeholder.length);
      }
      break;
    }
    case 'ordered-list':
      prefixSelectedLines(view, (idx) => `${idx + 1}. `, 'List item');
      break;
    case 'unordered-list':
      prefixSelectedLines(view, () => '- ', 'List item');
      break;
    case 'task-list':
      prefixSelectedLines(view, () => '- [ ] ', 'Task item');
      break;
    case 'blockquote':
      prefixSelectedLines(view, () => '> ', 'Quoted text');
      break;
    case 'link': {
      const linkText = selected || 'link text';
      const urlPlaceholder = 'https://example.com';
      const insert = `[${linkText}](${urlPlaceholder})`;
      const urlStart = from + linkText.length + 3;
      view.dispatch({
        changes: { from, to, insert },
        selection: { anchor: urlStart, head: urlStart + urlPlaceholder.length },
      });
      view.focus();
      break;
    }
    case 'image': {
      const altText = selected || 'Image description';
      const urlPlaceholder = 'https://example.com/image.png';
      const insert = `![${altText}](${urlPlaceholder})`;
      const urlStart = from + altText.length + 4;
      view.dispatch({
        changes: { from, to, insert },
        selection: { anchor: urlStart, head: urlStart + urlPlaceholder.length },
      });
      view.focus();
      break;
    }
    case 'table': {
      const table = [
        '| Column 1 | Column 2 | Column 3 |',
        '| :--- | :---: | ---: |',
        '| Cell 1 | Cell 2 | Cell 3 |',
        '| Cell 4 | Cell 5 | Cell 6 |',
      ].join('\n');
      insertBlock(view, table, 2, 10);
      break;
    }
    case 'hr': {
      insertBlock(view, '---', 3, 3);
      break;
    }
  }
}

export function countDocumentWords(content: string): number {
  const trimmed = content.trim();
  if (!trimmed) {
    return 0;
  }
  return trimmed.split(/\s+/).filter(Boolean).length;
}
