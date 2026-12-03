export type ThemeMode = 'light' | 'dark';

export type EditorFontFamily = 'jetbrains-mono' | 'system-mono' | 'plus-jakarta' | 'source-serif';

export type PreviewTypography = 'sans' | 'serif' | 'mono';

export type PreviewMaxWidth = 'comfortable' | 'wide' | 'full';

export interface EditorSettings {
  editorFontSize: number;
  editorFontFamily: EditorFontFamily;
  previewFontSize: number;
  previewTypography: PreviewTypography;
  previewMaxWidth: PreviewMaxWidth;
  showLineNumbers: boolean;
  wordWrap: boolean;
  showFormattingToolbar: boolean;
  defaultSplitRatio: number;
  autoSaveEnabled: boolean;
  autoSaveDelayMs: number;
}

export const DEFAULT_SETTINGS: EditorSettings = {
  editorFontSize: 14,
  editorFontFamily: 'jetbrains-mono',
  previewFontSize: 16,
  previewTypography: 'sans',
  previewMaxWidth: 'comfortable',
  showLineNumbers: true,
  wordWrap: true,
  showFormattingToolbar: true,
  defaultSplitRatio: 50,
  autoSaveEnabled: true,
  autoSaveDelayMs: 1500,
};

export const EDITOR_FONT_STACKS: Record<EditorFontFamily, string> = {
  'jetbrains-mono': '"JetBrains Mono", ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace',
  'system-mono': 'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono", monospace',
  'plus-jakarta': '"Plus Jakarta Sans", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
  'source-serif': '"Source Serif 4", Georgia, Cambria, "Times New Roman", serif',
};

export const PREVIEW_FONT_STACKS: Record<PreviewTypography, string> = {
  sans: '"Plus Jakarta Sans", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
  serif: '"Source Serif 4", Georgia, Cambria, "Times New Roman", serif',
  mono: '"JetBrains Mono", ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace',
};
