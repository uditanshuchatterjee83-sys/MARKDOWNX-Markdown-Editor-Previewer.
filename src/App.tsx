import { Eraser, GripVertical } from 'lucide-react';
import {
  type ChangeEvent,
  type KeyboardEvent as ReactKeyboardEvent,
  type PointerEvent as ReactPointerEvent,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { ConfirmDialog } from './components/ConfirmDialog';
import { DocumentLibrary } from './components/DocumentLibrary';
import { DocumentToolbar } from './components/DocumentToolbar';
import { EditorToolbar } from './components/EditorToolbar';
import { MarkdownEditor, type MarkdownEditorHandle } from './components/MarkdownEditor';
import { MarkdownPreview } from './components/MarkdownPreview';
import { Navbar } from './components/Navbar';
import { NewDocumentDialog } from './components/NewDocumentDialog';
import { SettingsPanel } from './components/SettingsPanel';
import { StatusBar } from './components/StatusBar';
import { ToastContainer } from './components/Toast';
import { useAutoSave } from './hooks/useAutoSave';
import { useDocumentStats } from './hooks/useDocumentStats';
import { useLocalStorage } from './hooks/useLocalStorage';
import { useMarkdown } from './hooks/useMarkdown';
import { useTheme } from './hooks/useTheme';
import {
  clearAllDocumentRecords,
  createDocumentObject,
  createSampleDocument,
  deleteDocumentRecord,
  initializeWorkspaceDocuments,
  renameDocumentRecord,
  saveDocumentRecord,
  setActiveDocumentId,
} from './services/documentService';
import {
  downloadMarkdownFile,
  exportHtmlFile,
  readImportedMarkdownFile,
} from './services/exportService';
import {
  getStorageUsageInfo,
  STORAGE_KEYS,
  type StorageUsageInfo,
} from './services/storageService';
import type {
  CursorPosition,
  MarkdownDocument,
  SaveStatus,
  ToastMessage,
  ToastType,
  WorkspaceViewMode,
} from './types/document';
import {
  DEFAULT_SETTINGS,
  type EditorSettings,
  PREVIEW_FONT_STACKS,
} from './types/settings';
import { validateDocumentTitle } from './utils/filenameUtils';
import type { FormatActionType } from './utils/markdownUtils';

interface ConfirmState {
  title: string;
  message: string;
  confirmLabel: string;
  secondaryLabel?: string;
  variant?: 'danger' | 'primary';
  onConfirm: () => void;
  onSecondary?: () => void;
}

const APP_BASE_TITLE = 'MARKDOWNX — Markdown Editor & Previewer';

export default function App() {
  const { theme, toggleTheme } = useTheme();
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const pushToast = useCallback((type: ToastType, title: string, description?: string) => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
    setToasts((prev) => [...prev.slice(-3), { id, type, title, description }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((item) => item.id !== id));
    }, 4200);
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const handleStorageErrorToast = useCallback(
    (message: string) => {
      pushToast('error', 'Storage error', message);
    },
    [pushToast]
  );

  const [settings, setSettings] = useLocalStorage<EditorSettings>(
    STORAGE_KEYS.SETTINGS,
    DEFAULT_SETTINGS,
    handleStorageErrorToast
  );

  // Initialize workspace documents once
  const initialWorkspace = useMemo(() => initializeWorkspaceDocuments(), []);

  const [documents, setDocuments] = useState<MarkdownDocument[]>(initialWorkspace.documents);
  const [activeDoc, setActiveDoc] = useState<MarkdownDocument>(initialWorkspace.activeDocument);
  const [content, setContent] = useState<string>(initialWorkspace.activeDocument.content);
  const [title, setTitle] = useState<string>(initialWorkspace.activeDocument.title);

  const [saveStatus, setSaveStatus] = useState<SaveStatus>('saved');
  const [lastSavedAt, setLastSavedAt] = useState<string | null>(
    initialWorkspace.activeDocument.updatedAt
  );
  const [storageInfo, setStorageInfo] = useState<StorageUsageInfo>(() => getStorageUsageInfo());

  const [cursor, setCursor] = useState<CursorPosition>({
    line: 1,
    column: 1,
    selectionLength: 0,
  });
  const [historyState, setHistoryState] = useState({ canUndo: false, canRedo: false });

  // Layout & UI drawers/dialogs
  const [isMobile, setIsMobile] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.innerWidth < 768 : false
  );
  const [viewMode, setViewMode] = useState<WorkspaceViewMode>(() =>
    typeof window !== 'undefined' && window.innerWidth < 768 ? 'editor' : 'split'
  );
  const [splitRatio, setSplitRatio] = useState<number>(settings.defaultSplitRatio);
  const [isDraggingSplit, setIsDraggingSplit] = useState(false);

  const [libraryOpen, setLibraryOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [newDocDialogOpen, setNewDocDialogOpen] = useState(false);
  const [confirmState, setConfirmState] = useState<ConfirmState | null>(null);

  const editorRef = useRef<MarkdownEditorHandle | null>(null);
  const workspaceRef = useRef<HTMLDivElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const warnedStorageCapacityRef = useRef(false);

  // Notify if initial storage had a warning
  useEffect(() => {
    if (initialWorkspace.storageWarning) {
      pushToast('warning', 'Local storage notice', initialWorkspace.storageWarning);
    }
  }, [initialWorkspace.storageWarning, pushToast]);

  // Responsive viewport listener
  useEffect(() => {
    const media = window.matchMedia('(max-width: 767px)');
    const handleChange = (event: MediaQueryListEvent) => {
      setIsMobile(event.matches);
      if (event.matches) {
        setViewMode((prev) => (prev === 'split' ? 'editor' : prev));
      } else {
        setViewMode((prev) => (prev === 'editor' || prev === 'preview' ? 'split' : prev));
      }
    };
    media.addEventListener('change', handleChange);
    return () => media.removeEventListener('change', handleChange);
  }, []);

  const refreshStorageInfo = useCallback(() => {
    const info = getStorageUsageInfo();
    setStorageInfo(info);
    if (info.isNearCapacity && !warnedStorageCapacityRef.current) {
      warnedStorageCapacityRef.current = true;
      pushToast(
        'warning',
        'Local storage nearly full',
        `Using ${info.percentUsed.toFixed(0)}% of available browser storage. Export or delete older documents.`
      );
    }
  }, [pushToast]);

  // Compute live sanitized Markdown HTML & live document stats
  const { html: previewHtml, parseError } = useMarkdown(content);
  const stats = useDocumentStats(content);
  const isEmpty = content.trim().length === 0;

  const hasUnsavedChanges = useMemo(() => {
    return content !== activeDoc.content || title !== activeDoc.title;
  }, [content, title, activeDoc.content, activeDoc.title]);

  // Core save operation
  const persistCurrentDocument = useCallback(
    (options?: { silent?: boolean; overrideTitle?: string; overrideContent?: string }): boolean => {
      const targetTitle = options?.overrideTitle ?? title;
      const targetContent = options?.overrideContent ?? content;
      const validated = validateDocumentTitle(targetTitle);
      const safeTitle = validated.valid ? validated.sanitized : activeDoc.title || 'Untitled Document';

      setSaveStatus('saving');
      try {
        const docToSave: MarkdownDocument = {
          ...activeDoc,
          title: safeTitle,
          content: targetContent,
          isSample: activeDoc.isSample && targetContent === activeDoc.content ? true : false,
        };
        const updatedList = saveDocumentRecord(documents, docToSave);
        const savedRecord = updatedList.find((d) => d.id === docToSave.id) ?? docToSave;

        setDocuments(updatedList);
        setActiveDoc(savedRecord);
        setTitle(savedRecord.title);
        setLastSavedAt(savedRecord.updatedAt);
        setSaveStatus('saved');
        refreshStorageInfo();

        if (!options?.silent) {
          pushToast('success', 'Document saved', `"${savedRecord.title}" saved locally.`);
        }
        return true;
      } catch (err) {
        setSaveStatus('error');
        pushToast(
          'error',
          'Could not save document',
          err instanceof Error
            ? err.message
            : 'Unable to write to LocalStorage. Download a .md copy to keep your work.'
        );
        return false;
      }
    },
    [activeDoc, content, documents, pushToast, refreshStorageInfo, title]
  );

  // Debounced auto-save
  useAutoSave({
    enabled: settings.autoSaveEnabled,
    delayMs: settings.autoSaveDelayMs,
    hasUnsavedChanges,
    dependencyKey: `${activeDoc.id}:${title}:${content}`,
    onAutoSave: () => {
      persistCurrentDocument({ silent: true });
    },
  });

  // Track unsaved status immediately on edit
  const handleContentChange = useCallback(
    (nextContent: string) => {
      setContent(nextContent);
      setSaveStatus((prev) => (prev === 'error' ? 'error' : 'unsaved'));
    },
    []
  );

  const handleTitleCommit = useCallback(
    (nextTitle: string) => {
      const validated = validateDocumentTitle(nextTitle);
      if (!validated.valid) {
        pushToast('warning', 'Invalid document title', validated.error);
        return;
      }
      setTitle(validated.sanitized);
      persistCurrentDocument({ silent: true, overrideTitle: validated.sanitized });
      pushToast('success', 'Document renamed', `Renamed to "${validated.sanitized}".`);
    },
    [persistCurrentDocument, pushToast]
  );

  // Global Ctrl/Cmd+S prevention outside editor
  useEffect(() => {
    const handleGlobalKeyDown = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 's') {
        event.preventDefault();
        persistCurrentDocument({ silent: false });
      }
    };
    window.addEventListener('keydown', handleGlobalKeyDown);
    return () => window.removeEventListener('keydown', handleGlobalKeyDown);
  }, [persistCurrentDocument]);

  // Helper to guard destructive workspace switches when unsaved changes exist
  const runWithUnsavedGuard = useCallback(
    (actionLabel: string, proceed: () => void) => {
      if (!hasUnsavedChanges) {
        proceed();
        return;
      }
      setConfirmState({
        title: 'Unsaved Changes',
        message: `"${title}" has unsaved changes. Would you like to save before ${actionLabel}?`,
        confirmLabel: 'Save & Continue',
        secondaryLabel: 'Discard Changes',
        variant: 'primary',
        onConfirm: () => {
          setConfirmState(null);
          const ok = persistCurrentDocument({ silent: true });
          if (ok) {
            proceed();
          }
        },
        onSecondary: () => {
          setConfirmState(null);
          proceed();
        },
      });
    },
    [hasUnsavedChanges, persistCurrentDocument, title]
  );

  const switchToDocument = useCallback((doc: MarkdownDocument) => {
    setActiveDoc(doc);
    setTitle(doc.title);
    setContent(doc.content);
    setLastSavedAt(doc.updatedAt);
    setSaveStatus('saved');
    setActiveDocumentId(doc.id);
    window.setTimeout(() => editorRef.current?.focus(), 30);
  }, []);

  // Document management handlers
  const handleRequestNewDocument = useCallback(() => {
    runWithUnsavedGuard('creating a new document', () => {
      setNewDocDialogOpen(true);
    });
  }, [runWithUnsavedGuard]);

  const handleCreateNewDocument = useCallback(
    (docTitle: string) => {
      setNewDocDialogOpen(false);
      const newDoc = createDocumentObject(docTitle, '');
      try {
        const updatedList = saveDocumentRecord(documents, newDoc);
        setDocuments(updatedList);
        switchToDocument(newDoc);
        refreshStorageInfo();
        pushToast('success', 'New document created', `"${newDoc.title}" is ready to edit.`);
      } catch (err) {
        switchToDocument(newDoc);
        setSaveStatus('error');
        pushToast(
          'error',
          'Created in memory only',
          err instanceof Error ? err.message : 'Unable to persist to LocalStorage.'
        );
      }
    },
    [documents, pushToast, refreshStorageInfo, switchToDocument]
  );

  const handleOpenDocument = useCallback(
    (doc: MarkdownDocument) => {
      setLibraryOpen(false);
      if (doc.id === activeDoc.id) {
        return;
      }
      runWithUnsavedGuard(`opening "${doc.title}"`, () => {
        switchToDocument(doc);
        pushToast('info', 'Document opened', `Now editing "${doc.title}".`);
      });
    },
    [activeDoc.id, pushToast, runWithUnsavedGuard, switchToDocument]
  );

  const handleLoadSampleDocument = useCallback(() => {
    runWithUnsavedGuard('loading the sample document', () => {
      const sample = createSampleDocument();
      try {
        const updatedList = saveDocumentRecord(documents, sample);
        setDocuments(updatedList);
        switchToDocument(sample);
        refreshStorageInfo();
        pushToast('info', 'Sample loaded', 'Loaded the MARKDOWNX syntax guide.');
      } catch {
        switchToDocument(sample);
      }
    });
  }, [documents, pushToast, refreshStorageInfo, runWithUnsavedGuard, switchToDocument]);

  const handleClearSample = useCallback(() => {
    const blank = createDocumentObject('Untitled Document', '');
    try {
      const updatedList = saveDocumentRecord(documents, blank);
      setDocuments(updatedList);
      switchToDocument(blank);
      refreshStorageInfo();
      pushToast('info', 'Blank document ready', 'Started a fresh Markdown document.');
    } catch {
      switchToDocument(blank);
    }
  }, [documents, pushToast, refreshStorageInfo, switchToDocument]);

  const handleRenameInLibrary = useCallback(
    (id: string, newTitle: string) => {
      try {
        const updated = renameDocumentRecord(documents, id, newTitle);
        setDocuments(updated);
        if (id === activeDoc.id) {
          const updatedActive = updated.find((d) => d.id === id);
          if (updatedActive) {
            setActiveDoc(updatedActive);
            setTitle(updatedActive.title);
            setLastSavedAt(updatedActive.updatedAt);
          }
        }
        refreshStorageInfo();
        pushToast('success', 'Document renamed', `Updated title to "${newTitle}".`);
      } catch (err) {
        pushToast(
          'error',
          'Rename failed',
          err instanceof Error ? err.message : 'Unable to rename document in LocalStorage.'
        );
      }
    },
    [activeDoc.id, documents, pushToast, refreshStorageInfo]
  );

  const handleRequestDeleteDocument = useCallback(
    (doc: MarkdownDocument) => {
      setConfirmState({
        title: 'Delete Document',
        message: `Are you sure you want to permanently delete "${doc.title}" from local storage? This action cannot be undone.`,
        confirmLabel: 'Delete Document',
        variant: 'danger',
        onConfirm: () => {
          setConfirmState(null);
          try {
            const remaining = deleteDocumentRecord(documents, doc.id);
            if (remaining.length === 0) {
              const fresh = createDocumentObject('Untitled Document', '');
              const seeded = saveDocumentRecord([], fresh);
              setDocuments(seeded);
              switchToDocument(fresh);
            } else {
              setDocuments(remaining);
              if (doc.id === activeDoc.id) {
                switchToDocument(remaining[0]);
              }
            }
            refreshStorageInfo();
            pushToast('success', 'Document deleted', `"${doc.title}" was removed.`);
          } catch (err) {
            pushToast(
              'error',
              'Delete failed',
              err instanceof Error ? err.message : 'Could not delete the document.'
            );
          }
        },
      });
    },
    [activeDoc.id, documents, pushToast, refreshStorageInfo, switchToDocument]
  );

  const handleRequestClearAll = useCallback(() => {
    setConfirmState({
      title: 'Clear All Local Documents',
      message: `This will permanently remove all ${documents.length} saved documents from your browser storage and open a fresh blank document.`,
      confirmLabel: 'Clear All Documents',
      variant: 'danger',
      onConfirm: () => {
        setConfirmState(null);
        setLibraryOpen(false);
        try {
          clearAllDocumentRecords();
          const fresh = createDocumentObject('Untitled Document', '');
          const seeded = saveDocumentRecord([], fresh);
          setDocuments(seeded);
          switchToDocument(fresh);
          warnedStorageCapacityRef.current = false;
          refreshStorageInfo();
          pushToast('success', 'Library cleared', 'All saved documents were removed.');
        } catch (err) {
          pushToast(
            'error',
            'Unable to clear library',
            err instanceof Error ? err.message : 'Could not clear browser LocalStorage.'
          );
        }
      },
    });
  }, [documents.length, pushToast, refreshStorageInfo, switchToDocument]);

  // Import & Export handlers
  const handleTriggerImport = useCallback(() => {
    runWithUnsavedGuard('importing a Markdown file', () => {
      fileInputRef.current?.click();
    });
  }, [runWithUnsavedGuard]);

  const handleFileImportChange = useCallback(
    async (event: ChangeEvent<HTMLInputElement>) => {
      const file = event.target.files?.[0];
      event.target.value = '';
      if (!file) {
        return;
      }

      try {
        const imported = await readImportedMarkdownFile(file);
        const importedDoc = createDocumentObject(imported.title, imported.content);
        try {
          const updatedList = saveDocumentRecord(documents, importedDoc);
          setDocuments(updatedList);
          switchToDocument(importedDoc);
          refreshStorageInfo();
          pushToast(
            'success',
            'Markdown imported',
            `Loaded "${imported.filename}" locally into your library.`
          );
        } catch (storageErr) {
          switchToDocument(importedDoc);
          setSaveStatus('error');
          pushToast(
            'warning',
            'Imported into editor (not saved)',
            storageErr instanceof Error
              ? storageErr.message
              : 'File loaded in memory, but LocalStorage could not save it.'
          );
        }
      } catch (err) {
        pushToast(
          'error',
          'Import failed',
          err instanceof Error ? err.message : 'Unable to import the selected file.'
        );
      }
    },
    [documents, pushToast, refreshStorageInfo, switchToDocument]
  );

  const handleDownloadMarkdown = useCallback(() => {
    try {
      const filename = downloadMarkdownFile(title, content);
      pushToast('success', 'Markdown downloaded', `Saved ${filename} to your device.`);
    } catch {
      pushToast('error', 'Download failed', 'Could not generate the Markdown download.');
    }
  }, [content, pushToast, title]);

  const handleExportHtml = useCallback(() => {
    try {
      const filename = exportHtmlFile(title, content, settings);
      pushToast('success', 'HTML exported', `Exported sanitized document as ${filename}.`);
    } catch {
      pushToast('error', 'HTML export failed', 'Could not create the standalone HTML file.');
    }
  }, [content, pushToast, settings, title]);

  const handleExportPdf = useCallback(() => {
    try {
      const previousTitle = document.title;
      document.title = title.trim() || 'Untitled Document';

      const restoreTitle = () => {
        document.title = previousTitle || APP_BASE_TITLE;
        window.removeEventListener('afterprint', restoreTitle);
      };
      window.addEventListener('afterprint', restoreTitle);
      window.print();
      // Fallback title restoration if browser doesn't fire afterprint
      window.setTimeout(restoreTitle, 1500);
    } catch {
      pushToast(
        'error',
        'Print dialog unavailable',
        'Use your browser print menu (Ctrl+P / Cmd+P) and choose Save as PDF.'
      );
    }
  }, [pushToast, title]);

  // Editor actions
  const handleFormatAction = useCallback((action: FormatActionType) => {
    editorRef.current?.applyFormat(action);
  }, []);

  const handleUndo = useCallback(() => {
    editorRef.current?.undo();
  }, []);

  const handleRedo = useCallback(() => {
    editorRef.current?.redo();
  }, []);

  const handleUpdateSettings = useCallback(
    (partial: Partial<EditorSettings>) => {
      setSettings((prev) => ({ ...prev, ...partial }));
      if (typeof partial.defaultSplitRatio === 'number') {
        setSplitRatio(partial.defaultSplitRatio);
      }
    },
    [setSettings]
  );

  const handleResetSettings = useCallback(() => {
    setSettings(DEFAULT_SETTINGS);
    setSplitRatio(DEFAULT_SETTINGS.defaultSplitRatio);
    pushToast('info', 'Settings reset', 'Restored default editor and preview preferences.');
  }, [pushToast, setSettings]);

  // Resizable split divider pointer & keyboard handlers
  const handleDividerPointerDown = useCallback((event: ReactPointerEvent<HTMLDivElement>) => {
    event.preventDefault();
    setIsDraggingSplit(true);
  }, []);

  useEffect(() => {
    if (!isDraggingSplit) {
      return;
    }

    const handlePointerMove = (event: PointerEvent) => {
      const container = workspaceRef.current;
      if (!container) {
        return;
      }
      const rect = container.getBoundingClientRect();
      if (rect.width <= 0) {
        return;
      }
      const relativeX = ((event.clientX - rect.left) / rect.width) * 100;
      const clamped = Math.min(75, Math.max(25, Math.round(relativeX * 2) / 2));
      setSplitRatio(clamped);
    };

    const handlePointerUp = () => {
      setIsDraggingSplit(false);
    };

    document.body.style.userSelect = 'none';
    document.body.style.cursor = 'col-resize';
    window.addEventListener('pointermove', handlePointerMove);
    window.addEventListener('pointerup', handlePointerUp);

    return () => {
      document.body.style.userSelect = '';
      document.body.style.cursor = '';
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerup', handlePointerUp);
    };
  }, [isDraggingSplit]);

  const handleDividerKeyDown = useCallback(
    (event: ReactKeyboardEvent<HTMLDivElement>) => {
      if (event.key === 'ArrowLeft') {
        event.preventDefault();
        setSplitRatio((prev) => Math.max(25, prev - 2));
      } else if (event.key === 'ArrowRight') {
        event.preventDefault();
        setSplitRatio((prev) => Math.min(75, prev + 2));
      } else if (event.key === 'Home') {
        event.preventDefault();
        setSplitRatio(settings.defaultSplitRatio);
      }
    },
    [settings.defaultSplitRatio]
  );

  const effectiveViewMode: WorkspaceViewMode = isMobile && viewMode === 'split' ? 'editor' : viewMode;
  const showEditor = effectiveViewMode === 'split' || effectiveViewMode === 'editor';
  const showPreview = effectiveViewMode === 'split' || effectiveViewMode === 'preview';

  const typographyLabel =
    settings.previewTypography === 'serif'
      ? 'Editorial Serif'
      : settings.previewTypography === 'mono'
        ? 'Monospace'
        : 'Sans';

  return (
    <>
      {/* Main Interactive Screen Application */}
      <div className="mdx-screen-only flex h-dvh w-full flex-col overflow-hidden bg-[var(--bg-app)] text-[var(--text-primary)]">
        {/* Hidden local file input for Markdown import */}
        <input
          ref={fileInputRef}
          type="file"
          accept=".md,.markdown,text/markdown"
          onChange={handleFileImportChange}
          className="hidden"
          aria-hidden="true"
          tabIndex={-1}
        />

        <Navbar
          theme={theme}
          hasUnsavedChanges={hasUnsavedChanges}
          onNewDocument={handleRequestNewDocument}
          onOpenLibrary={() => {
            refreshStorageInfo();
            setLibraryOpen(true);
          }}
          onSaveDocument={() => persistCurrentDocument({ silent: false })}
          onDownloadMarkdown={handleDownloadMarkdown}
          onExportHtml={handleExportHtml}
          onExportPdf={handleExportPdf}
          onImportClick={handleTriggerImport}
          onToggleTheme={toggleTheme}
          onOpenSettings={() => setSettingsOpen(true)}
        />

        <DocumentToolbar
          title={title}
          stats={stats}
          saveStatus={saveStatus}
          lastSavedAt={lastSavedAt}
          canUndo={historyState.canUndo}
          canRedo={historyState.canRedo}
          showFormattingToolbar={settings.showFormattingToolbar}
          viewMode={effectiveViewMode}
          onTitleCommit={handleTitleCommit}
          onUndo={handleUndo}
          onRedo={handleRedo}
          onToggleFormattingToolbar={() =>
            handleUpdateSettings({ showFormattingToolbar: !settings.showFormattingToolbar })
          }
          onViewModeChange={setViewMode}
        />

        {/* Split-Screen Editor & Live Preview Workspace */}
        <main
          ref={workspaceRef}
          className="relative flex min-h-0 flex-1 overflow-hidden"
        >
          {/* Left Panel: Markdown Editor */}
          {showEditor && (
            <section
              aria-label="Markdown Editor"
              style={effectiveViewMode === 'split' ? { width: `${splitRatio}%` } : undefined}
              className={`flex min-h-0 min-w-0 flex-col bg-[var(--bg-editor)] ${
                effectiveViewMode === 'split' ? 'shrink-0' : 'flex-1'
              }`}
            >
              {/* Editor Pane Header */}
              <div className="flex h-9 shrink-0 items-center justify-between border-b border-[var(--border-hairline)] bg-[var(--bg-chrome)] px-3.5 text-xs">
                <div className="flex items-center gap-2">
                  <span className="font-semibold text-[var(--text-primary)]">Editor</span>
                  <span className="text-[var(--text-muted)]" aria-hidden="true">
                    ·
                  </span>
                  <span className="font-mono text-[11px] text-[var(--text-muted)] tabular-nums">
                    Ln {cursor.line}, Col {cursor.column}
                  </span>
                </div>

                {activeDoc.isSample && (
                  <button
                    type="button"
                    onClick={handleClearSample}
                    className="inline-flex items-center gap-1 rounded px-2 py-1 text-[11px] font-medium text-[var(--text-secondary)] transition-colors hover:bg-[var(--bg-hover)] hover:text-[var(--text-primary)] whitespace-nowrap"
                  >
                    <Eraser className="h-3 w-3" aria-hidden="true" />
                    <span>Clear Sample</span>
                  </button>
                )}
              </div>

              {/* Optional Formatting Toolbar */}
              {settings.showFormattingToolbar && (
                <EditorToolbar onAction={handleFormatAction} />
              )}

              {/* CodeMirror 6 Editor Surface */}
              <div className="min-h-0 flex-1 overflow-hidden">
                <MarkdownEditor
                  ref={editorRef}
                  documentId={activeDoc.id}
                  value={content}
                  theme={theme}
                  fontSize={settings.editorFontSize}
                  fontFamily={settings.editorFontFamily}
                  showLineNumbers={settings.showLineNumbers}
                  wordWrap={settings.wordWrap}
                  onChange={handleContentChange}
                  onCursorChange={setCursor}
                  onHistoryChange={setHistoryState}
                  onSaveShortcut={() => persistCurrentDocument({ silent: false })}
                />
              </div>
            </section>
          )}

          {/* Resizable Split Divider */}
          {effectiveViewMode === 'split' && (
            <div
              role="separator"
              tabIndex={0}
              aria-orientation="vertical"
              aria-label="Resize editor and preview panels"
              aria-valuemin={25}
              aria-valuemax={75}
              aria-valuenow={Math.round(splitRatio)}
              title="Drag to resize panels (double-click to reset)"
              onPointerDown={handleDividerPointerDown}
              onDoubleClick={() => setSplitRatio(settings.defaultSplitRatio)}
              onKeyDown={handleDividerKeyDown}
              className={`group relative z-10 flex w-px shrink-0 cursor-col-resize items-center justify-center bg-[var(--border-hairline)] transition-colors hover:bg-[var(--accent)] focus-visible:bg-[var(--accent)] ${
                isDraggingSplit ? 'bg-[var(--accent)]' : ''
              }`}
            >
              {/* Generous invisible hit area for comfortable dragging */}
              <span className="absolute inset-y-0 -left-1.5 -right-1.5" aria-hidden="true" />
              <span
                className={`pointer-events-none flex h-7 w-4 items-center justify-center rounded border border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--text-muted)] shadow-xs transition-opacity ${
                  isDraggingSplit ? 'opacity-100 text-[var(--accent)]' : 'opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100'
                }`}
                aria-hidden="true"
              >
                <GripVertical className="h-3 w-3" />
              </span>
            </div>
          )}

          {/* Right Panel: Live Preview */}
          {showPreview && (
            <section
              aria-label="Live Preview"
              className="flex min-h-0 min-w-0 flex-1 flex-col bg-[var(--bg-preview)]"
            >
              {/* Preview Pane Header */}
              <div className="flex h-9 shrink-0 items-center justify-between border-b border-[var(--border-hairline)] bg-[var(--bg-chrome)] px-3.5 text-xs">
                <div className="flex items-center gap-2">
                  <span className="font-semibold text-[var(--text-primary)]">Preview</span>
                  <span className="text-[var(--text-muted)]" aria-hidden="true">
                    ·
                  </span>
                  <span className="text-[11px] text-[var(--text-muted)]">{typographyLabel}</span>
                </div>
                <span className="text-[11px] text-[var(--text-muted)] tabular-nums">
                  {stats.readingTimeLabel}
                </span>
              </div>

              {/* Independent Preview Scroll Area */}
              <div className="mdx-scroll min-h-0 flex-1 overflow-y-auto">
                <MarkdownPreview
                  html={previewHtml}
                  isEmpty={isEmpty}
                  parseError={parseError}
                  fontSize={settings.previewFontSize}
                  typography={settings.previewTypography}
                  maxWidth={settings.previewMaxWidth}
                  onLoadSample={handleLoadSampleDocument}
                />
              </div>
            </section>
          )}
        </main>

        <StatusBar
          stats={stats}
          cursor={cursor}
          saveStatus={saveStatus}
          autoSaveEnabled={settings.autoSaveEnabled}
          isEmpty={isEmpty}
          lastSavedAt={lastSavedAt}
        />

        {/* Dialogs, Panels & Toasts */}
        <DocumentLibrary
          isOpen={libraryOpen}
          documents={documents}
          activeDocumentId={activeDoc.id}
          storageInfo={storageInfo}
          onClose={() => setLibraryOpen(false)}
          onOpenDocument={handleOpenDocument}
          onNewDocument={handleRequestNewDocument}
          onImportClick={handleTriggerImport}
          onLoadSample={handleLoadSampleDocument}
          onRenameDocument={handleRenameInLibrary}
          onRequestDeleteDocument={handleRequestDeleteDocument}
          onRequestClearAll={handleRequestClearAll}
        />

        <SettingsPanel
          isOpen={settingsOpen}
          settings={settings}
          onUpdateSettings={handleUpdateSettings}
          onResetSettings={handleResetSettings}
          onClose={() => setSettingsOpen(false)}
        />

        <NewDocumentDialog
          isOpen={newDocDialogOpen}
          onCreate={handleCreateNewDocument}
          onCancel={() => setNewDocDialogOpen(false)}
        />

        <ConfirmDialog
          isOpen={confirmState !== null}
          title={confirmState?.title ?? ''}
          message={confirmState?.message ?? ''}
          confirmLabel={confirmState?.confirmLabel ?? 'Confirm'}
          secondaryLabel={confirmState?.secondaryLabel}
          variant={confirmState?.variant ?? 'primary'}
          onConfirm={() => confirmState?.onConfirm()}
          onSecondary={confirmState?.onSecondary}
          onCancel={() => setConfirmState(null)}
        />

        <ToastContainer toasts={toasts} onDismiss={dismissToast} />
      </div>

      {/* Dedicated Print / PDF Document View (hidden on screen, shown in @media print) */}
      <div className="mdx-print-only" aria-hidden="true">
        <div className="mb-6 border-b border-zinc-300 pb-3">
          <div className="text-2xl font-bold tracking-tight text-zinc-950">
            {title.trim() || 'Untitled Document'}
          </div>
          <div className="mt-1 text-xs text-zinc-500 tabular-nums">
            {stats.words.toLocaleString()} words · {stats.readingTimeLabel} · Printed{' '}
            {new Date().toLocaleDateString()}
          </div>
        </div>
        <article
          className="mdx-preview"
          style={{
            fontSize: `${settings.previewFontSize}px`,
            fontFamily: PREVIEW_FONT_STACKS[settings.previewTypography],
          }}
          dangerouslySetInnerHTML={{
            __html: previewHtml || '<p><em>Empty document</em></p>',
          }}
        />
      </div>
    </>
  );
}
