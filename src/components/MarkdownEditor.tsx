import {
  defaultKeymap,
  history,
  historyKeymap,
  indentWithTab,
  redo,
  redoDepth,
  undo,
  undoDepth,
} from '@codemirror/commands';
import { markdown, markdownLanguage } from '@codemirror/lang-markdown';
import { bracketMatching, HighlightStyle, syntaxHighlighting } from '@codemirror/language';
import { languages } from '@codemirror/language-data';
import { Compartment, EditorState } from '@codemirror/state';
import {
  drawSelection,
  dropCursor,
  EditorView,
  highlightActiveLine,
  highlightActiveLineGutter,
  keymap,
  lineNumbers,
  placeholder,
} from '@codemirror/view';
import { tags } from '@lezer/highlight';
import {
  forwardRef,
  memo,
  useEffect,
  useImperativeHandle,
  useMemo,
  useRef,
} from 'react';
import type { CursorPosition } from '../types/document';
import {
  EDITOR_FONT_STACKS,
  type EditorFontFamily,
  type ThemeMode,
} from '../types/settings';
import { applyMarkdownFormat, type FormatActionType } from '../utils/markdownUtils';

export interface MarkdownEditorHandle {
  applyFormat: (action: FormatActionType) => void;
  undo: () => void;
  redo: () => void;
  focus: () => void;
}

interface MarkdownEditorProps {
  documentId: string;
  value: string;
  theme: ThemeMode;
  fontSize: number;
  fontFamily: EditorFontFamily;
  showLineNumbers: boolean;
  wordWrap: boolean;
  onChange: (value: string) => void;
  onCursorChange: (position: CursorPosition) => void;
  onHistoryChange: (state: { canUndo: boolean; canRedo: boolean }) => void;
  onSaveShortcut: () => void;
}

const lightHighlightStyle = HighlightStyle.define([
  { tag: tags.heading, color: '#0f172a', fontWeight: '700' },
  { tag: tags.heading1, color: '#0f172a', fontWeight: '700', fontSize: '1.22em' },
  { tag: tags.heading2, color: '#0f172a', fontWeight: '700', fontSize: '1.12em' },
  { tag: tags.heading3, color: '#1e293b', fontWeight: '700', fontSize: '1.05em' },
  { tag: tags.strong, color: '#18181b', fontWeight: '700' },
  { tag: tags.emphasis, color: '#3f3f46', fontStyle: 'italic' },
  { tag: tags.strikethrough, color: '#71717a', textDecoration: 'line-through' },
  { tag: tags.link, color: '#2563eb', textDecoration: 'underline' },
  { tag: tags.url, color: '#0284c7' },
  { tag: tags.quote, color: '#52525b', fontStyle: 'italic' },
  { tag: tags.monospace, color: '#b45309', backgroundColor: 'rgba(244, 244, 245, 0.9)' },
  { tag: tags.processingInstruction, color: '#2563eb' },
  { tag: tags.punctuation, color: '#71717a' },
  { tag: tags.list, color: '#2563eb', fontWeight: '600' },
  { tag: tags.keyword, color: '#7c3aed' },
  { tag: tags.string, color: '#15803d' },
  { tag: tags.number, color: '#c2410c' },
  { tag: tags.comment, color: '#71717a', fontStyle: 'italic' },
  { tag: tags.variableName, color: '#18181b' },
  { tag: tags.typeName, color: '#0369a1' },
  { tag: tags.bool, color: '#b45309' },
  { tag: tags.operator, color: '#52525b' },
]);

const darkHighlightStyle = HighlightStyle.define([
  { tag: tags.heading, color: '#f8fafc', fontWeight: '700' },
  { tag: tags.heading1, color: '#ffffff', fontWeight: '700', fontSize: '1.22em' },
  { tag: tags.heading2, color: '#f1f5f9', fontWeight: '700', fontSize: '1.12em' },
  { tag: tags.heading3, color: '#e2e8f0', fontWeight: '700', fontSize: '1.05em' },
  { tag: tags.strong, color: '#f8fafc', fontWeight: '700' },
  { tag: tags.emphasis, color: '#cbd5e1', fontStyle: 'italic' },
  { tag: tags.strikethrough, color: '#7d8590', textDecoration: 'line-through' },
  { tag: tags.link, color: '#60a5fa', textDecoration: 'underline' },
  { tag: tags.url, color: '#38bdf8' },
  { tag: tags.quote, color: '#9ca3af', fontStyle: 'italic' },
  { tag: tags.monospace, color: '#fbbf24', backgroundColor: 'rgba(38, 44, 54, 0.7)' },
  { tag: tags.processingInstruction, color: '#60a5fa' },
  { tag: tags.punctuation, color: '#7d8590' },
  { tag: tags.list, color: '#60a5fa', fontWeight: '600' },
  { tag: tags.keyword, color: '#c084fc' },
  { tag: tags.string, color: '#4ade80' },
  { tag: tags.number, color: '#fb923c' },
  { tag: tags.comment, color: '#7d8590', fontStyle: 'italic' },
  { tag: tags.variableName, color: '#e6edf3' },
  { tag: tags.typeName, color: '#38bdf8' },
  { tag: tags.bool, color: '#fbbf24' },
  { tag: tags.operator, color: '#9ca3af' },
]);

const PLACEHOLDER_TEXT = `Start writing Markdown here...

Quick syntax tips:
# Heading 1   ·   **bold**   ·   *italic*   ·   \`inline code\`
- Bullet item   ·   - [ ] Task item   ·   > Blockquote`;

function buildTypographyTheme(fontSize: number, fontFamily: EditorFontFamily) {
  return EditorView.theme({
    '&': {
      fontSize: `${fontSize}px`,
      fontFamily: EDITOR_FONT_STACKS[fontFamily],
    },
    '.cm-scroller': {
      fontFamily: EDITOR_FONT_STACKS[fontFamily],
    },
    '.cm-content': {
      fontFamily: EDITOR_FONT_STACKS[fontFamily],
    },
  });
}

const MarkdownEditorComponent = forwardRef<MarkdownEditorHandle, MarkdownEditorProps>(
  function MarkdownEditor(
    {
      documentId,
      value,
      theme,
      fontSize,
      fontFamily,
      showLineNumbers,
      wordWrap,
      onChange,
      onCursorChange,
      onHistoryChange,
      onSaveShortcut,
    },
    ref
  ) {
    const containerRef = useRef<HTMLDivElement | null>(null);
    const viewRef = useRef<EditorView | null>(null);
    const activeDocIdRef = useRef<string>(documentId);
    const isExternalUpdateRef = useRef(false);

    // Keep latest callbacks in refs to avoid recreating editor extensions
    const callbacksRef = useRef({
      onChange,
      onCursorChange,
      onHistoryChange,
      onSaveShortcut,
    });
    callbacksRef.current = {
      onChange,
      onCursorChange,
      onHistoryChange,
      onSaveShortcut,
    };

    const compartments = useMemo(
      () => ({
        theme: new Compartment(),
        lineNumbers: new Compartment(),
        wrap: new Compartment(),
        typography: new Compartment(),
      }),
      []
    );

    const buildExtensions = useMemo(() => {
      return (
        currentTheme: ThemeMode,
        currentFontSize: number,
        currentFontFamily: EditorFontFamily,
        currentLineNumbers: boolean,
        currentWordWrap: boolean
      ) => [
        history(),
        drawSelection(),
        dropCursor(),
        bracketMatching(),
        highlightActiveLine(),
        highlightActiveLineGutter(),
        placeholder(PLACEHOLDER_TEXT),
        markdown({ base: markdownLanguage, codeLanguages: languages }),
        compartments.theme.of(
          syntaxHighlighting(currentTheme === 'dark' ? darkHighlightStyle : lightHighlightStyle)
        ),
        compartments.lineNumbers.of(currentLineNumbers ? lineNumbers() : []),
        compartments.wrap.of(currentWordWrap ? EditorView.lineWrapping : []),
        compartments.typography.of(buildTypographyTheme(currentFontSize, currentFontFamily)),
        keymap.of([
          {
            key: 'Mod-b',
            preventDefault: true,
            run: (view) => {
              applyMarkdownFormat(view, 'bold');
              return true;
            },
          },
          {
            key: 'Mod-i',
            preventDefault: true,
            run: (view) => {
              applyMarkdownFormat(view, 'italic');
              return true;
            },
          },
          {
            key: 'Mod-k',
            preventDefault: true,
            run: (view) => {
              applyMarkdownFormat(view, 'link');
              return true;
            },
          },
          {
            key: 'Mod-e',
            preventDefault: true,
            run: (view) => {
              applyMarkdownFormat(view, 'inline-code');
              return true;
            },
          },
          {
            key: 'Mod-Shift-x',
            preventDefault: true,
            run: (view) => {
              applyMarkdownFormat(view, 'strikethrough');
              return true;
            },
          },
          {
            key: 'Mod-s',
            preventDefault: true,
            run: () => {
              callbacksRef.current.onSaveShortcut();
              return true;
            },
          },
          {
            key: 'Mod-y',
            preventDefault: true,
            run: redo,
          },
          indentWithTab,
          ...historyKeymap,
          ...defaultKeymap,
        ]),
        EditorView.updateListener.of((update) => {
          if (update.docChanged && !isExternalUpdateRef.current) {
            callbacksRef.current.onChange(update.state.doc.toString());
          }

          if (update.docChanged || update.selectionSet) {
            const sel = update.state.selection.main;
            const lineInfo = update.state.doc.lineAt(sel.head);
            callbacksRef.current.onCursorChange({
              line: lineInfo.number,
              column: sel.head - lineInfo.from + 1,
              selectionLength: Math.abs(sel.to - sel.from),
            });
            callbacksRef.current.onHistoryChange({
              canUndo: undoDepth(update.state) > 0,
              canRedo: redoDepth(update.state) > 0,
            });
          }
        }),
        EditorView.contentAttributes.of({
          'aria-label': 'Markdown editor input',
          spellcheck: 'true',
        }),
      ];
    }, [compartments]);

    // Mount CodeMirror EditorView once
    useEffect(() => {
      if (!containerRef.current) {
        return;
      }

      const startState = EditorState.create({
        doc: value,
        extensions: buildExtensions(theme, fontSize, fontFamily, showLineNumbers, wordWrap),
      });

      const view = new EditorView({
        state: startState,
        parent: containerRef.current,
      });

      viewRef.current = view;
      activeDocIdRef.current = documentId;

      callbacksRef.current.onCursorChange({ line: 1, column: 1, selectionLength: 0 });
      callbacksRef.current.onHistoryChange({ canUndo: false, canRedo: false });

      return () => {
        view.destroy();
        viewRef.current = null;
      };
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    // Switch documents cleanly (resets undo history for newly opened/created doc)
    useEffect(() => {
      const view = viewRef.current;
      if (!view) {
        return;
      }

      if (activeDocIdRef.current !== documentId) {
        activeDocIdRef.current = documentId;
        const freshState = EditorState.create({
          doc: value,
          extensions: buildExtensions(theme, fontSize, fontFamily, showLineNumbers, wordWrap),
        });
        view.setState(freshState);
        callbacksRef.current.onCursorChange({ line: 1, column: 1, selectionLength: 0 });
        callbacksRef.current.onHistoryChange({ canUndo: false, canRedo: false });
        return;
      }

      // Sync only when external content differs from current editor doc (e.g. Clear Sample)
      const currentDoc = view.state.doc.toString();
      if (currentDoc !== value) {
        isExternalUpdateRef.current = true;
        const head = Math.min(view.state.selection.main.head, value.length);
        view.dispatch({
          changes: { from: 0, to: currentDoc.length, insert: value },
          selection: { anchor: head },
        });
        isExternalUpdateRef.current = false;
      }
    }, [documentId, value, buildExtensions, theme, fontSize, fontFamily, showLineNumbers, wordWrap]);

    // Live reconfigure compartments without losing editor state or cursor
    useEffect(() => {
      const view = viewRef.current;
      if (!view) {
        return;
      }
      view.dispatch({
        effects: compartments.theme.reconfigure(
          syntaxHighlighting(theme === 'dark' ? darkHighlightStyle : lightHighlightStyle)
        ),
      });
    }, [theme, compartments]);

    useEffect(() => {
      const view = viewRef.current;
      if (!view) {
        return;
      }
      view.dispatch({
        effects: compartments.lineNumbers.reconfigure(showLineNumbers ? lineNumbers() : []),
      });
    }, [showLineNumbers, compartments]);

    useEffect(() => {
      const view = viewRef.current;
      if (!view) {
        return;
      }
      view.dispatch({
        effects: compartments.wrap.reconfigure(wordWrap ? EditorView.lineWrapping : []),
      });
    }, [wordWrap, compartments]);

    useEffect(() => {
      const view = viewRef.current;
      if (!view) {
        return;
      }
      view.dispatch({
        effects: compartments.typography.reconfigure(buildTypographyTheme(fontSize, fontFamily)),
      });
    }, [fontSize, fontFamily, compartments]);

    useImperativeHandle(
      ref,
      () => ({
        applyFormat(action: FormatActionType) {
          if (viewRef.current) {
            applyMarkdownFormat(viewRef.current, action);
          }
        },
        undo() {
          if (viewRef.current) {
            undo(viewRef.current);
            viewRef.current.focus();
          }
        },
        redo() {
          if (viewRef.current) {
            redo(viewRef.current);
            viewRef.current.focus();
          }
        },
        focus() {
          viewRef.current?.focus();
        },
      }),
      []
    );

    return <div ref={containerRef} className="mdx-cm-host" />;
  }
);

export const MarkdownEditor = memo(MarkdownEditorComponent);
