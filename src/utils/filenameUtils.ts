const INVALID_FILENAME_CHARS = /[<>:"/\\|?*\u0000-\u001F]/g;
const RESERVED_WINDOWS_NAMES = /^(con|prn|aux|nul|com[0-9]|lpt[0-9])$/i;
const MAX_FILENAME_LENGTH = 100;
const MAX_TITLE_LENGTH = 120;

export function sanitizeFilename(rawTitle: string, extension: string): string {
  const cleaned = rawTitle
    .trim()
    .replace(INVALID_FILENAME_CHARS, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^[.-]+|[.-]+$/g, '')
    .slice(0, MAX_FILENAME_LENGTH);

  const safeBase =
    !cleaned || RESERVED_WINDOWS_NAMES.test(cleaned) ? 'untitled-document' : cleaned;

  const cleanExt = extension.startsWith('.') ? extension : `.${extension}`;
  return `${safeBase}${cleanExt}`;
}

export function titleFromFilename(filename: string): string {
  const withoutExtension = filename.replace(/\.(md|markdown)$/i, '');
  const normalized = withoutExtension
    .replace(/[_-]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, MAX_TITLE_LENGTH);

  return normalized || 'Imported Document';
}

export function validateDocumentTitle(title: string): { valid: boolean; sanitized: string; error?: string } {
  const trimmed = title.replace(/[\u0000-\u001F]/g, '').trim();
  if (!trimmed) {
    return {
      valid: false,
      sanitized: '',
      error: 'Document title cannot be empty.',
    };
  }
  if (trimmed.length > MAX_TITLE_LENGTH) {
    return {
      valid: false,
      sanitized: trimmed.slice(0, MAX_TITLE_LENGTH),
      error: `Document title must be ${MAX_TITLE_LENGTH} characters or fewer.`,
    };
  }
  return {
    valid: true,
    sanitized: trimmed,
  };
}
