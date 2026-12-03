# MARKDOWNX

**A fast, local-first Markdown editor and live previewer that runs entirely in your browser.**

[![Live Demo](https://img.shields.io/badge/Live%20Demo-markdownx.vercel.app-2563EB?style=for-the-badge)](https://markdownx-markdown-editor-previewer.vercel.app/)
[![React 19](https://img.shields.io/badge/React-19-149ECA?style=for-the-badge&logo=react&logoColor=white)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-Strict-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Vite](https://img.shields.io/badge/Vite-8-646CFF?style=for-the-badge&logo=vite&logoColor=white)](https://vite.dev/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind%20CSS-v4-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)

**Live Application:** [https://markdownx-markdown-editor-previewer.vercel.app/](https://markdownx-markdown-editor-previewer.vercel.app/)

---

## Why MARKDOWNX?

MARKDOWNX is built for developers, technical writers, students, and documentation authors who want a clean, private, zero-latency writing environment. Every new visitor starts with a fresh, blank workspace—no pre-cluttered screens, no sign-ups, no backend servers, and no external API calls. All parsing, sanitization, typography, document management, and exports happen locally in the browser.

---

## Features

### Real-Time Editing & Split Preview
- **CodeMirror 6 Editor:** Syntax-highlighted Markdown and fenced code blocks, optional line numbers, word wrap, cursor position tracking (`Ln`, `Col`, selection count), and full Undo/Redo history.
- **Instant Live Preview:** GitHub Flavored Markdown (GFM) rendering with adaptive debouncing for large documents (>20,000 characters) and independent scrolling per pane.
- **Resizable Split Workspace:** Drag the vertical divider (25%–75%) or adjust via keyboard arrow keys, double-click to reset, or switch between **Editor**, **Split**, and **Preview** views (with a responsive tab switcher on mobile).
- **Selection-Aware Formatting Toolbar:** One-click syntax insertion and selection wrapping for Headings (`H1`–`H6`), Bold, Italic, Strikethrough, Inline Code, Code Blocks, Ordered/Unordered/Task Lists, Blockquotes, Links, Images, Tables, and Horizontal Rules.

### Full Markdown Syntax Support
- Headings (`H1`–`H6`) with structured typographic hierarchy
- Paragraphs, **bold**, *italic*, ***bold italic***, and ~~strikethrough~~
- Nested ordered lists, unordered lists, and GFM task lists (`- [x]` / `- [ ]`)
- Aligned tables with responsive horizontal scrolling
- Single and nested blockquotes
- Inline code and fenced code blocks with language headers and preserved indentation
- External links with safe navigation attributes and responsive images with graceful broken-image fallbacks
- Horizontal rules

### Local Document Management
- **Clean Fresh Start:** Every new user begins with a blank draft and an empty library, with one-click options to import a `.md` file or load the built-in Markdown sample guide on demand.
- **Document Library:** Create, search, open, rename, and delete locally saved documents in `LocalStorage`.
- **Auto-Save & Unsaved Change Guards:** Configurable debounced auto-save with clear status indicators and confirmation prompts before discarding unsaved work.
- **Storage Monitor:** Tracks approximate `LocalStorage` usage, alerts when nearing browser capacity, and supports confirmed **Clear All** resets.

### Import & Multi-Format Export
- **Import Markdown (`.md`, `.markdown`):** Read files locally via the browser File API with extension and size validation.
- **Download Markdown (`.md`):** Download UTF-8 Markdown with sanitized filenames derived from the document title.
- **Export Standalone HTML (`.html`):** Generate a clean, styled, sanitized, self-contained HTML file.
- **Export PDF / Print:** Print-optimized layout (`@media print`) with proper margins, page-break handling, and table/code wrapping through the native browser print dialog.

### Themes, Customization & Live Metrics
- **Light & Dark Modes:** Persistent theme switching with automatic OS theme detection on first visit.
- **Workspace Preferences:** Customize editor font size and font family (`JetBrains Mono`, system monospace, `Plus Jakarta Sans`, `Source Serif 4`), preview font size, preview typography (`Sans`, `Editorial Serif`, `Monospace`), reading width, line numbers, word wrap, toolbar visibility, default split ratio, and auto-save delay.
- **Live Statistics:** Real-time word count, character count (with and without spaces), line count, cursor coordinates, and estimated reading time.

---

## Security

MARKDOWNX treats all typed and imported Markdown as untrusted input:

- **DOMPurify Sanitization:** All rendered HTML (in both Live Preview and HTML/Print exports) is filtered through `DOMPurify` using strict tag and attribute allowlists. Executable tags (`<script>`, `<iframe>`, `<object>`, `<embed>`, `<svg>`, `<style>`, `<form>`, `<input>`) and inline `on*` event handlers are stripped.
- **URL Protocol Allowlisting:** Unsafe schemes (`javascript:`, `vbscript:`, `data:text/html`, `data:image/svg+xml`) are blocked across links and images.
- **Safe Links & Privacy:** External links automatically receive `target="_blank" rel="noopener noreferrer nofollow"`, and images enforce `referrerpolicy="no-referrer"` and `loading="lazy"`.
- **100% Client-Side & Self-Contained:** Zero external API calls, zero analytics, zero remote CDN fonts or scripts, and no `eval()`.

---

## Keyboard Shortcuts

| Shortcut | Action |
| :--- | :--- |
| `Ctrl / Cmd + B` | Bold selection |
| `Ctrl / Cmd + I` | Italic selection |
| `Ctrl / Cmd + Shift + X` | Strikethrough selection |
| `Ctrl / Cmd + E` | Inline code |
| `Ctrl / Cmd + K` | Insert Markdown link |
| `Ctrl / Cmd + S` | Save document locally |
| `Ctrl / Cmd + Z` | Undo |
| `Ctrl / Cmd + Y` or `Ctrl / Cmd + Shift + Z` | Redo |
| `Left / Right Arrow` *(divider focused)* | Resize split panels |
| `Home` *(divider focused)* | Reset split panels to default |

---

## Tech Stack

| Layer | Technologies |
| :--- | :--- |
| **Framework** | React 19, TypeScript, Vite |
| **Editor** | CodeMirror 6 (`@codemirror/state`, `@codemirror/view`, `@codemirror/commands`, `@codemirror/language`, `@codemirror/lang-markdown`, `@codemirror/language-data`, `@lezer/highlight`) |
| **Markdown & Security** | `marked`, `dompurify` |
| **Styling & Icons** | Tailwind CSS v4, CSS Custom Properties, `lucide-react` |
| **Bundled Fonts** | `@fontsource/plus-jakarta-sans`, `@fontsource/jetbrains-mono`, `@fontsource/source-serif-4` |

---

## Project Structure

```text
src/
├── components/
│   ├── ConfirmDialog.tsx       # Confirmation modal for destructive & unsaved actions
│   ├── DocumentLibrary.tsx     # Local document manager, search, rename, delete, storage meter
│   ├── DocumentToolbar.tsx     # Editable title, undo/redo, live stats, view mode switcher
│   ├── EditorToolbar.tsx       # Selection-aware Markdown formatting buttons
│   ├── ExportMenu.tsx          # Export HTML, PDF/Print, .md download, and local .md import
│   ├── MarkdownEditor.tsx      # Isolated CodeMirror 6 editor with dynamic compartments
│   ├── MarkdownPreview.tsx     # Sanitized live preview, welcome state, broken-image fallback
│   ├── Navbar.tsx              # Top navigation bar and responsive mobile menu
│   ├── NewDocumentDialog.tsx   # Modal for creating named blank documents
│   ├── SettingsPanel.tsx       # Slide-over workspace, typography, and auto-save preferences
│   ├── StatusBar.tsx           # Bottom status bar with cursor, counts, and save state
│   └── Toast.tsx               # Accessible toast notification system
├── hooks/
│   ├── useAutoSave.ts          # Debounced inactivity auto-save hook
│   ├── useDocumentStats.ts     # Word, character, line, and reading-time metrics
│   ├── useLocalStorage.ts      # Persistent JSON state hook with error callbacks
│   ├── useMarkdown.ts          # Memoized Markdown rendering with large-document debounce
│   └── useTheme.ts             # Light/Dark theme hook synced with system preferences
├── services/
│   ├── documentService.ts      # LocalStorage document CRUD and fresh-start initialization
│   ├── exportService.ts        # .md download, standalone HTML export, and File API import
│   ├── markdownService.ts      # Marked GFM parser piped through DOMPurify
│   └── storageService.ts       # Safe LocalStorage wrapper with quota & usage tracking
├── types/
│   ├── document.ts             # Document, cursor, stats, save status, and toast types
│   └── settings.ts             # Workspace settings types, defaults, and font stacks
├── utils/
│   ├── filenameUtils.ts        # Filename sanitization and title validation
│   ├── markdownUtils.ts        # On-demand sample guide and CodeMirror formatting helpers
│   └── sanitizeHtml.ts         # DOMPurify configuration and URL protocol validation
├── App.tsx                     # Split-screen workspace, resizable layout, and print view
├── index.css                   # Theme variables, CodeMirror styles, preview & print CSS
└── main.tsx                    # Entry point and bundled font imports
```

---

## Local Development

### Prerequisites
- Node.js 18+ (or Bun)

### Setup

```bash
# Install dependencies
npm install

# Start the development server (http://localhost:3000)
npm run dev
```

### Scripts

| Command | Description |
| :--- | :--- |
| `npm run dev` | Run Vite dev server on port `3000` |
| `npm run build` | Compile production static bundle into `dist/` |
| `npm run preview` | Preview the production build locally |
| `npm run lint` | Run TypeScript static type check (`tsc --noEmit`) |

---

## Deployment

MARKDOWNX builds into a static SPA (`dist/`) with no backend or environment variables required, making it ready for instant deployment on Vercel, Netlify, Cloudflare Pages, or GitHub Pages.

- **Production URL:** [https://markdownx-markdown-editor-previewer.vercel.app/](https://markdownx-markdown-editor-previewer.vercel.app/)
