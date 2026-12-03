import { RotateCcw, X } from 'lucide-react';
import { useEffect } from 'react';
import {
  DEFAULT_SETTINGS,
  type EditorFontFamily,
  type EditorSettings,
  type PreviewMaxWidth,
  type PreviewTypography,
} from '../types/settings';

interface SettingsPanelProps {
  isOpen: boolean;
  settings: EditorSettings;
  onUpdateSettings: (partial: Partial<EditorSettings>) => void;
  onResetSettings: () => void;
  onClose: () => void;
}

interface ToggleRowProps {
  id: string;
  label: string;
  description: string;
  checked: boolean;
  onChange: (next: boolean) => void;
}

function ToggleRow({ id, label, description, checked, onChange }: ToggleRowProps) {
  return (
    <div className="flex items-center justify-between gap-4 py-2.5">
      <div className="min-w-0">
        <label htmlFor={id} className="block text-sm font-medium text-[var(--text-primary)]">
          {label}
        </label>
        <p className="text-xs text-[var(--text-muted)]">{description}</p>
      </div>
      <button
        id={id}
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors ${
          checked ? 'bg-[var(--accent)]' : 'bg-[var(--border-strong)]'
        }`}
      >
        <span
          className={`inline-block h-4 w-4 transform rounded-full bg-white shadow-xs transition-transform ${
            checked ? 'translate-x-6' : 'translate-x-1'
          }`}
        />
      </button>
    </div>
  );
}

export function SettingsPanel({
  isOpen,
  settings,
  onUpdateSettings,
  onResetSettings,
  onClose,
}: SettingsPanelProps) {
  useEffect(() => {
    if (!isOpen) {
      return;
    }
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) {
    return null;
  }

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/45 backdrop-blur-[1px]"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) {
          onClose();
        }
      }}
    >
      <aside
        role="dialog"
        aria-modal="true"
        aria-labelledby="settings-panel-title"
        className="flex h-full w-full max-w-md flex-col border-l border-[var(--border-hairline)] bg-[var(--bg-surface)] shadow-2xl"
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[var(--border-hairline)] px-5 py-4">
          <div>
            <h2 id="settings-panel-title" className="text-base font-semibold text-[var(--text-primary)]">
              Workspace Settings
            </h2>
            <p className="mt-0.5 text-xs text-[var(--text-muted)]">
              Preferences are saved locally in your browser
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close settings"
            className="inline-flex h-8 w-8 items-center justify-center rounded-md text-[var(--text-secondary)] transition-colors hover:bg-[var(--bg-hover)] hover:text-[var(--text-primary)]"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {/* Settings Content */}
        <div className="mdx-scroll flex-1 space-y-6 overflow-y-auto px-5 py-5">
          {/* Editor Settings */}
          <section aria-labelledby="settings-editor-heading">
            <h3
              id="settings-editor-heading"
              className="mb-3 text-xs font-semibold text-[var(--text-secondary)]"
            >
              Editor
            </h3>

            <div className="space-y-4">
              <div>
                <div className="mb-1.5 flex items-center justify-between text-sm">
                  <label htmlFor="editor-font-size" className="font-medium text-[var(--text-primary)]">
                    Editor Font Size
                  </label>
                  <span className="font-mono text-xs text-[var(--text-secondary)] tabular-nums">
                    {settings.editorFontSize}px
                  </span>
                </div>
                <input
                  id="editor-font-size"
                  type="range"
                  min={12}
                  max={22}
                  step={1}
                  value={settings.editorFontSize}
                  onChange={(e) => onUpdateSettings({ editorFontSize: Number(e.target.value) })}
                  className="w-full accent-[var(--accent)]"
                />
              </div>

              <div>
                <label
                  htmlFor="editor-font-family"
                  className="mb-1.5 block text-sm font-medium text-[var(--text-primary)]"
                >
                  Editor Font Family
                </label>
                <select
                  id="editor-font-family"
                  value={settings.editorFontFamily}
                  onChange={(e) =>
                    onUpdateSettings({ editorFontFamily: e.target.value as EditorFontFamily })
                  }
                  className="h-9 w-full rounded-md border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3 text-sm text-[var(--text-primary)] focus:border-[var(--accent)] focus:outline-none"
                >
                  <option value="jetbrains-mono">JetBrains Mono (Recommended)</option>
                  <option value="system-mono">System Monospace</option>
                  <option value="plus-jakarta">Plus Jakarta Sans</option>
                  <option value="source-serif">Source Serif 4</option>
                </select>
              </div>

              <div className="divide-y divide-[var(--border-hairline)] border-t border-[var(--border-hairline)]">
                <ToggleRow
                  id="toggle-line-numbers"
                  label="Line Numbers"
                  description="Display line numbers along the editor gutter"
                  checked={settings.showLineNumbers}
                  onChange={(val) => onUpdateSettings({ showLineNumbers: val })}
                />
                <ToggleRow
                  id="toggle-word-wrap"
                  label="Word Wrap"
                  description="Wrap long lines to fit the editor width"
                  checked={settings.wordWrap}
                  onChange={(val) => onUpdateSettings({ wordWrap: val })}
                />
                <ToggleRow
                  id="toggle-formatting-bar"
                  label="Formatting Toolbar"
                  description="Show quick Markdown syntax buttons above the editor"
                  checked={settings.showFormattingToolbar}
                  onChange={(val) => onUpdateSettings({ showFormattingToolbar: val })}
                />
              </div>
            </div>
          </section>

          {/* Preview Settings */}
          <section
            aria-labelledby="settings-preview-heading"
            className="border-t border-[var(--border-hairline)] pt-5"
          >
            <h3
              id="settings-preview-heading"
              className="mb-3 text-xs font-semibold text-[var(--text-secondary)]"
            >
              Live Preview
            </h3>

            <div className="space-y-4">
              <div>
                <div className="mb-1.5 flex items-center justify-between text-sm">
                  <label htmlFor="preview-font-size" className="font-medium text-[var(--text-primary)]">
                    Preview Font Size
                  </label>
                  <span className="font-mono text-xs text-[var(--text-secondary)] tabular-nums">
                    {settings.previewFontSize}px
                  </span>
                </div>
                <input
                  id="preview-font-size"
                  type="range"
                  min={13}
                  max={22}
                  step={1}
                  value={settings.previewFontSize}
                  onChange={(e) => onUpdateSettings({ previewFontSize: Number(e.target.value) })}
                  className="w-full accent-[var(--accent)]"
                />
              </div>

              <div>
                <span className="mb-1.5 block text-sm font-medium text-[var(--text-primary)]">
                  Preview Typography
                </span>
                <div className="grid grid-cols-3 gap-1.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-subtle)] p-1">
                  {(
                    [
                      { value: 'sans', label: 'Sans' },
                      { value: 'serif', label: 'Editorial Serif' },
                      { value: 'mono', label: 'Monospace' },
                    ] as { value: PreviewTypography; label: string }[]
                  ).map((option) => (
                    <button
                      key={option.value}
                      type="button"
                      onClick={() => onUpdateSettings({ previewTypography: option.value })}
                      className={`rounded-md px-2 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                        settings.previewTypography === option.value
                          ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-xs'
                          : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                      }`}
                    >
                      {option.label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <span className="mb-1.5 block text-sm font-medium text-[var(--text-primary)]">
                  Preview Reading Width
                </span>
                <div className="grid grid-cols-3 gap-1.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-subtle)] p-1">
                  {(
                    [
                      { value: 'comfortable', label: 'Comfortable' },
                      { value: 'wide', label: 'Wide' },
                      { value: 'full', label: 'Full Width' },
                    ] as { value: PreviewMaxWidth; label: string }[]
                  ).map((option) => (
                    <button
                      key={option.value}
                      type="button"
                      onClick={() => onUpdateSettings({ previewMaxWidth: option.value })}
                      className={`rounded-md px-2 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                        settings.previewMaxWidth === option.value
                          ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-xs'
                          : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                      }`}
                    >
                      {option.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </section>

          {/* Layout & Auto-Save */}
          <section
            aria-labelledby="settings-workspace-heading"
            className="border-t border-[var(--border-hairline)] pt-5"
          >
            <h3
              id="settings-workspace-heading"
              className="mb-3 text-xs font-semibold text-[var(--text-secondary)]"
            >
              Layout &amp; Persistence
            </h3>

            <div className="space-y-4">
              <div>
                <div className="mb-1.5 flex items-center justify-between text-sm">
                  <label htmlFor="default-split-ratio" className="font-medium text-[var(--text-primary)]">
                    Default Split Ratio
                  </label>
                  <span className="font-mono text-xs text-[var(--text-secondary)] tabular-nums">
                    {settings.defaultSplitRatio}% / {100 - settings.defaultSplitRatio}%
                  </span>
                </div>
                <input
                  id="default-split-ratio"
                  type="range"
                  min={30}
                  max={70}
                  step={5}
                  value={settings.defaultSplitRatio}
                  onChange={(e) => onUpdateSettings({ defaultSplitRatio: Number(e.target.value) })}
                  className="w-full accent-[var(--accent)]"
                />
                <div className="mt-1.5 flex items-center gap-1.5">
                  {[40, 50, 60].map((ratio) => (
                    <button
                      key={ratio}
                      type="button"
                      onClick={() => onUpdateSettings({ defaultSplitRatio: ratio })}
                      className={`rounded border px-2 py-0.5 text-xs tabular-nums transition-colors ${
                        settings.defaultSplitRatio === ratio
                          ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)] font-medium'
                          : 'border-[var(--border-hairline)] text-[var(--text-secondary)] hover:bg-[var(--bg-hover)]'
                      }`}
                    >
                      {ratio}/{100 - ratio}
                    </button>
                  ))}
                </div>
              </div>

              <div className="border-t border-[var(--border-hairline)]">
                <ToggleRow
                  id="toggle-autosave"
                  label="Auto-Save Drafts"
                  description="Automatically save edits to LocalStorage after brief inactivity"
                  checked={settings.autoSaveEnabled}
                  onChange={(val) => onUpdateSettings({ autoSaveEnabled: val })}
                />
              </div>

              {settings.autoSaveEnabled && (
                <div>
                  <label
                    htmlFor="autosave-delay"
                    className="mb-1.5 block text-sm font-medium text-[var(--text-primary)]"
                  >
                    Auto-Save Delay
                  </label>
                  <select
                    id="autosave-delay"
                    value={settings.autoSaveDelayMs}
                    onChange={(e) => onUpdateSettings({ autoSaveDelayMs: Number(e.target.value) })}
                    className="h-9 w-full rounded-md border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3 text-sm text-[var(--text-primary)] focus:border-[var(--accent)] focus:outline-none"
                  >
                    <option value={1000}>1 second</option>
                    <option value={1500}>1.5 seconds (Default)</option>
                    <option value={3000}>3 seconds</option>
                    <option value={5000}>5 seconds</option>
                  </select>
                </div>
              )}
            </div>
          </section>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between border-t border-[var(--border-hairline)] bg-[var(--bg-chrome)] px-5 py-3.5">
          <button
            type="button"
            onClick={onResetSettings}
            disabled={JSON.stringify(settings) === JSON.stringify(DEFAULT_SETTINGS)}
            className="inline-flex h-8 items-center gap-1.5 rounded-md border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3 text-xs font-medium text-[var(--text-secondary)] transition-colors hover:bg-[var(--bg-hover)] hover:text-[var(--text-primary)] disabled:cursor-not-allowed disabled:opacity-45"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Reset Defaults</span>
          </button>

          <button
            type="button"
            onClick={onClose}
            className="inline-flex h-8 items-center rounded-md bg-[var(--accent)] px-4 text-xs font-medium text-white transition-colors hover:bg-[var(--accent-hover)]"
          >
            Done
          </button>
        </div>
      </aside>
    </div>
  );
}
