# MARKDOWNX — Markdown Editor & Previewer

A fast, distraction-free, client-side Markdown writing environment built for developers, technical writers, students, and documentation creators. Write Markdown with live syntax highlighting and preview the sanitized, formatted output instantaneously—entirely inside your browser.

**Live Demo:** [https://markdownx-markdown-editor-previewer.vercel.app/](https://markdownx-markdown-editor-previewer.vercel.app/)

---

## Overview

MARKDOWNX runs 100% locally in the browser with zero backend servers, databases, accounts, or remote CDN dependencies. All fonts, syntax parsers, document storage, and export pipelines are bundled into the application so your drafts stay private on your device and remain responsive even on large documents.

## Key Features

### Live Split-Screen Editing
- **CodeMirror 6 Editor:** Full Markdown and fenced code-block syntax highlighting, optional line numbers, word wrap, cursor tracking (`Ln`, `Col`, selection length), and full Undo/Redo history.
- **Instant Live Preview:** Real-time GitHub Flavored Markdown (GFM) rendering with adaptive debouncing for very large documents (>20,000 characters) and independent panel scrolling.
- **Resizable Workspace:** Drag the vertical divider (or resize via keyboard arrow keys) between 25% and 75%, double-click to reset to your default split ratio, or switch between **Editor**, **Split**, and **Preview** views.
- **Formatting Toolbar:** Selection-aware toolbar for Headings (`H1`–`H6`), Bold, Italic, Strikethrough, Inline Code, Code Blocks, Ordered/Unordered/Task Lists, Blockquotes, Links, Images, Tables, and Horizontal Rules.

### Comprehensive Markdown Support
- Headings (`H1`–`H6`) with clear typographic hierarchy
- Paragraphs, bold, italic, bold-italic, and strikethrough text
- Nested ordered and unordered lists
- GitHub Flavored Markdown task lists (`- [x]` / `- [ ]`)
- Responsive tables with column alignment and horizontal scrolling
- Nested blockquotes
- Inline code and fenced code blocks with language headers and preserved whitespace
- Safe external links and responsive images with graceful broken-image fallbacks
- Horizontal rules

### Local Document Management
- **Document Library:** Create, search, open, rename, and delete documents stored in browser `LocalStorage`.
- **Auto-Save & Unsaved Guards:** Debounced automatic saving with configurable delay, visual save status indicators, and confirmation prompts before discarding unsaved edits.
- **Storage Capacity Monitor:** Displays approximate `LocalStorage` usage, warns when nearing capacity, and offers a confirmed **Clear All** option.
- **Clean Fresh Start & On-Demand Sample Guide:** Every new user starts with a pristine blank workspace and empty library, with one-click buttons to import a `.md` file or load the built-in Markdown syntax guide whenever desired.

### File Import & Multi-Format Export
- **Import Markdown:** Open local `.md` and `.markdown` files directly via the browser File API (no server uploads).
- **Download Markdown:** Export the raw UTF-8 `.md` file using a sanitized filename derived from the document title.
- **Export Standalone HTML:** Generate a self-contained, styled, sanitized `.html` document ready for sharing or publishing.
- **Export PDF / Print:** Uses a dedicated print-friendly stylesheet (`@media print`) with proper margins, page-break handling, and table/code wrapping through the browser's native print dialog.

### Personalization & Live Statistics
- **Light & Dark Themes:** Persistent theme toggle with automatic system preference detection on first visit.
- **Workspace Settings:** Customize editor font size and font family (`JetBrains Mono`, system monospace, `Plus Jakarta Sans`, `Source Serif 4`), preview font size, preview typography (`Sans`, `Editorial Serif`, `Monospace`), reading width, line numbers, word wrap, toolbar visibility, default split ratio, and auto-save interval.
- **Live Document Metrics:** Real-time word count, character count (total and excluding spaces), line count, cursor position, and estimated reading time.

---

## Security Architecture

MARKDOWNX treats all typed and imported Markdown content as untrusted input:

- **Strict HTML Sanitization:** Every rendered preview and exported HTML document passes through `DOMPurify` with an explicit tag and attribute allowlist. Tags such as `<script>`, `<iframe>`, `<object>`, `<embed>`, `<svg>`, `<style>`, `<form>`, and `<input>` as well as inline `on*` event handlers are stripped.
- **Safe URL Validation:** Links and image sources are validated against strict protocol allowlists (`http:`, `https:`, `mailto:`, relative paths, and fragments for links; `http:`, `https:`, and raster `data:image/*` for images). Unsafe schemes including `javascript:`, `vbscript:`, and `data:image/svg+xml` are blocked.
- **Safe External Navigation & Privacy:** External links receive `target="_blank"` and `rel="noopener noreferrer nofollow"`. Images include `referrerpolicy="no-referrer"` and `loading="lazy"`.
- **Local-Only Processing:** Zero external API requests, zero remote fonts or CDN scripts, and no `eval()` usage.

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
| `Ctrl / Cmd + Y` / `Ctrl / Cmd + Shift + Z` | Redo |
| `Left / Right Arrow` *(on split divider)* | Adjust panel split width |
| `Home` *(on split divider)* | Reset split width to default |

---

## Tech Stack

- **Frontend:** React 19, TypeScript, Vite
- **Styling & Icons:** Tailwind CSS v4, CSS Custom Properties, Lucide React
- **Editor:** CodeMirror 6 (`@codemirror/state`, `@codemirror/view`, `@codemirror/commands`, `@codemirror/language`, `@codemirror/lang-markdown`, `@codemirror/language-data`, `@lezer/highlight`)
- **Markdown & Security:** `marked`, `dompurify`
- **Bundled Typography:** `@fontsource/plus-jakarta-sans`, `@fontsource/jetbrains-mono`, `@fontsource/source-serif-4`

---

## Project Structure

```text
src/
├── components/
│   ├── ConfirmDialog.tsx       # Accessible confirmation modal for destructive & unsaved actions
│   ├── DocumentLibrary.tsx     # Local document manager, search, rename, delete, storage monitor
│   ├── DocumentToolbar.tsx     # Document title input, undo/redo, live stats, view switcher
│   ├── EditorToolbar.tsx       # Selection-aware Markdown formatting buttons
│   ├── ExportMenu.tsx          # Dropdown for HTML, PDF/Print, .md download, and .md import
│   ├── MarkdownEditor.tsx      # Isolated CodeMirror 6 wrapper with dynamic compartments
│   ├── MarkdownPreview.tsx     # Sanitized live preview with broken-image fallback handling
│   ├── Navbar.tsx              # Top navigation bar and mobile action drawer
│   ├── NewDocumentDialog.tsx   # Modal for creating named blank documents
│   ├── SettingsPanel.tsx       # Slide-over workspace & typography preferences panel
│   ├── StatusBar.tsx           # Bottom status bar with cursor, counts, and save indicator
│   └── Toast.tsx               # Accessible toast notification stack
├── hooks/
│   ├── useAutoSave.ts          # Debounced inactivity auto-save hook
│   ├── useDocumentStats.ts     # Word, character, line, and reading-time calculations
│   ├── useLocalStorage.ts      # Persistent state hook with safe JSON merging
│   ├── useMarkdown.ts          # Memoized parser hook with adaptive large-doc debounce
│   └── useTheme.ts             # Light/Dark theme manager synced with system preferences
├── services/
│   ├── documentService.ts      # LocalStorage document CRUD and workspace initialization
│   ├── exportService.ts        # .md download, standalone HTML builder, and File API import
│   ├── markdownService.ts      # Marked GFM renderer piped through DOMPurify
│   └── storageService.ts       # Safe LocalStorage wrapper with quota & capacity tracking
├── types/
│   ├── document.ts             # Document, cursor, stats, save status, and toast interfaces
│   └── settings.ts             # Editor/preview configuration types and font stacks
├── utils/
│   ├── filenameUtils.ts        # Filename sanitization and document title validation
│   ├── markdownUtils.ts        # Default sample document and CodeMirror formatting commands
│   └── sanitizeHtml.ts         # DOMPurify configuration and URL protocol validation
├── App.tsx                     # Root split-screen workspace and print-view orchestration
├── index.css                   # Theme tokens, CodeMirror styling, preview typography, print CSS
└── main.tsx                    # Entry point and bundled font imports
```

---

## Getting Started

### Prerequisites

- Node.js 18+ (or Bun)
- npm, pnpm, yarn, or bun

### Installation & Local Development

```bash
# 1. Clone the repository
git clone <repository-url>
cd markdownx

# 2. Install dependencies
npm install

# 3. Start the development server
npm run dev
```

The application will be available at `http://localhost:3000`.

### Available Scripts

| Command | Description |
| :--- | :--- |
| `npm run dev` | Start the Vite development server on port `3000` |
| `npm run build` | Build the production bundle into `dist/` |
| `npm run preview` | Preview the production build locally |
| `npm run lint` | Run TypeScript type checking (`tsc --noEmit`) |

---

## Deployment

MARKDOWNX is a static single-page application that builds directly to `dist/` via `npm run build` and can be hosted on any static platform (such as Vercel, Netlify, Cloudflare Pages, or GitHub Pages) with no server configuration or environment variables required.

Live deployment: [https://markdownx-markdown-editor-previewer.vercel.app/](https://markdownx-markdown-editor-previewer.vercel.app/)
