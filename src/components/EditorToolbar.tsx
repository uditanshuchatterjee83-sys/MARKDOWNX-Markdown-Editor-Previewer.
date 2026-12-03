import {
  Bold,
  CheckSquare,
  ChevronDown,
  Code,
  FileCode2,
  Heading,
  Image,
  Italic,
  Link2,
  List,
  ListOrdered,
  Minus,
  Quote,
  Strikethrough,
  Table,
} from 'lucide-react';
import { memo, useEffect, useRef, useState } from 'react';
import type { FormatActionType } from '../utils/markdownUtils';

interface EditorToolbarProps {
  onAction: (action: FormatActionType) => void;
}

interface ToolbarItem {
  action: FormatActionType;
  label: string;
  shortcut?: string;
  icon: typeof Bold;
}

const TEXT_GROUP: ToolbarItem[] = [
  { action: 'bold', label: 'Bold', shortcut: 'Ctrl+B', icon: Bold },
  { action: 'italic', label: 'Italic', shortcut: 'Ctrl+I', icon: Italic },
  { action: 'strikethrough', label: 'Strikethrough', shortcut: 'Ctrl+Shift+X', icon: Strikethrough },
  { action: 'inline-code', label: 'Inline Code', shortcut: 'Ctrl+E', icon: Code },
];

const BLOCK_GROUP: ToolbarItem[] = [
  { action: 'code-block', label: 'Code Block', icon: FileCode2 },
  { action: 'blockquote', label: 'Blockquote', icon: Quote },
  { action: 'unordered-list', label: 'Unordered List', icon: List },
  { action: 'ordered-list', label: 'Ordered List', icon: ListOrdered },
  { action: 'task-list', label: 'Task List', icon: CheckSquare },
];

const INSERT_GROUP: ToolbarItem[] = [
  { action: 'link', label: 'Insert Link', shortcut: 'Ctrl+K', icon: Link2 },
  { action: 'image', label: 'Insert Image', icon: Image },
  { action: 'table', label: 'Insert Table', icon: Table },
  { action: 'hr', label: 'Horizontal Rule', icon: Minus },
];

const HEADING_LEVELS: { action: FormatActionType; label: string; preview: string }[] = [
  { action: 'h1', label: 'Heading 1', preview: '#' },
  { action: 'h2', label: 'Heading 2', preview: '##' },
  { action: 'h3', label: 'Heading 3', preview: '###' },
  { action: 'h4', label: 'Heading 4', preview: '####' },
  { action: 'h5', label: 'Heading 5', preview: '#####' },
  { action: 'h6', label: 'Heading 6', preview: '######' },
];

function EditorToolbarComponent({ onAction }: EditorToolbarProps) {
  const [headingOpen, setHeadingOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!headingOpen) {
      return;
    }
    const handleOutsideClick = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setHeadingOpen(false);
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setHeadingOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [headingOpen]);

  const renderButton = (item: ToolbarItem) => {
    const Icon = item.icon;
    const title = item.shortcut ? `${item.label} (${item.shortcut})` : item.label;
    return (
      <button
        key={item.action}
        type="button"
        onMouseDown={(e) => {
          // Keep editor selection intact before applying formatting
          e.preventDefault();
        }}
        onClick={() => onAction(item.action)}
        title={title}
        aria-label={title}
        className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-md text-[var(--text-secondary)] transition-colors hover:bg-[var(--bg-hover)] hover:text-[var(--text-primary)] active:scale-[0.97]"
      >
        <Icon className="h-4 w-4" aria-hidden="true" />
      </button>
    );
  };

  return (
    <div
      role="toolbar"
      aria-label="Markdown formatting"
      className="flex items-center gap-1 overflow-x-auto border-b border-[var(--border-hairline)] bg-[var(--bg-chrome)] px-3 py-1.5"
    >
      {/* Heading dropdown */}
      <div ref={menuRef} className="relative shrink-0">
        <button
          type="button"
          onMouseDown={(e) => e.preventDefault()}
          onClick={() => setHeadingOpen((prev) => !prev)}
          aria-expanded={headingOpen}
          aria-haspopup="menu"
          title="Insert Heading (H1–H6)"
          aria-label="Insert Heading"
          className="inline-flex h-8 items-center gap-0.5 rounded-md px-2 text-xs font-medium text-[var(--text-secondary)] transition-colors hover:bg-[var(--bg-hover)] hover:text-[var(--text-primary)] whitespace-nowrap shrink-0"
        >
          <Heading className="h-4 w-4" aria-hidden="true" />
          <ChevronDown className="h-3 w-3 opacity-70" aria-hidden="true" />
        </button>

        {headingOpen && (
          <div
            role="menu"
            aria-label="Heading levels"
            className="absolute left-0 top-full z-30 mt-1 w-44 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] py-1 shadow-lg"
          >
            {HEADING_LEVELS.map((item) => (
              <button
                key={item.action}
                type="button"
                role="menuitem"
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => {
                  onAction(item.action);
                  setHeadingOpen(false);
                }}
                className="flex w-full items-center justify-between px-3 py-1.5 text-left text-xs text-[var(--text-primary)] transition-colors hover:bg-[var(--bg-hover)]"
              >
                <span className="font-medium">{item.label}</span>
                <span className="font-mono text-[11px] text-[var(--text-muted)]">
                  {item.preview}
                </span>
              </button>
            ))}
          </div>
        )}
      </div>

      <span className="mx-1 h-4 w-px shrink-0 bg-[var(--border-hairline)]" aria-hidden="true" />

      <div className="flex items-center gap-0.5 shrink-0">{TEXT_GROUP.map(renderButton)}</div>

      <span className="mx-1 h-4 w-px shrink-0 bg-[var(--border-hairline)]" aria-hidden="true" />

      <div className="flex items-center gap-0.5 shrink-0">{BLOCK_GROUP.map(renderButton)}</div>

      <span className="mx-1 h-4 w-px shrink-0 bg-[var(--border-hairline)]" aria-hidden="true" />

      <div className="flex items-center gap-0.5 shrink-0">{INSERT_GROUP.map(renderButton)}</div>
    </div>
  );
}

export const EditorToolbar = memo(EditorToolbarComponent);
