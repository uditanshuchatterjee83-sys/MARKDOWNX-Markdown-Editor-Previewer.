import DOMPurify from 'dompurify';

const SAFE_LINK_PROTOCOLS = new Set(['http:', 'https:', 'mailto:']);
const SAFE_IMAGE_PROTOCOLS = new Set(['http:', 'https:']);
const SAFE_RASTER_DATA_IMAGE_REGEX = /^data:image\/(png|jpe?g|gif|webp|avif);base64,[a-z0-9+/=\s]+$/i;
const PROTOCOL_SCHEME_REGEX = /^[a-zA-Z][a-zA-Z0-9+.-]*:/;

export function escapeHtml(input: string): string {
  return input
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function isSafeLinkUrl(rawUrl: string): boolean {
  const trimmed = rawUrl.trim();
  if (!trimmed) {
    return false;
  }

  // Strip ASCII control characters and whitespace when checking protocol
  const normalized = trimmed.replace(/[\u0000-\u0020]+/g, '');

  // Fragment anchors and relative paths without a scheme are safe
  if (normalized.startsWith('#') || normalized.startsWith('/') || normalized.startsWith('./') || normalized.startsWith('../')) {
    return !normalized.startsWith('//');
  }

  if (!PROTOCOL_SCHEME_REGEX.test(normalized)) {
    return true;
  }

  try {
    const parsed = new URL(trimmed);
    return SAFE_LINK_PROTOCOLS.has(parsed.protocol.toLowerCase());
  } catch {
    return false;
  }
}

export function isExternalHttpUrl(rawUrl: string): boolean {
  const trimmed = rawUrl.trim();
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

export function isSafeImageUrl(rawUrl: string): boolean {
  const trimmed = rawUrl.trim();
  if (!trimmed) {
    return false;
  }

  const normalized = trimmed.replace(/[\u0000-\u0020]+/g, '');

  // Explicitly allow only safe raster data URIs (block svg+xml and html data URIs)
  if (/^data:/i.test(normalized)) {
    return SAFE_RASTER_DATA_IMAGE_REGEX.test(trimmed);
  }

  if (normalized.startsWith('/') || normalized.startsWith('./') || normalized.startsWith('../')) {
    return !normalized.startsWith('//');
  }

  if (!PROTOCOL_SCHEME_REGEX.test(normalized)) {
    return true;
  }

  try {
    const parsed = new URL(trimmed);
    return SAFE_IMAGE_PROTOCOLS.has(parsed.protocol.toLowerCase());
  } catch {
    return false;
  }
}

let hooksRegistered = false;

function ensureSanitizerHooks(): void {
  if (hooksRegistered || typeof window === 'undefined') {
    return;
  }
  hooksRegistered = true;

  DOMPurify.addHook('afterSanitizeAttributes', (node) => {
    if (node.tagName === 'A') {
      const href = node.getAttribute('href');
      if (!href || !isSafeLinkUrl(href)) {
        node.removeAttribute('href');
        node.removeAttribute('target');
        node.removeAttribute('rel');
        node.setAttribute('data-blocked-url', 'true');
      } else if (isExternalHttpUrl(href)) {
        node.setAttribute('target', '_blank');
        node.setAttribute('rel', 'noopener noreferrer nofollow');
      }
    }

    if (node.tagName === 'IMG') {
      const src = node.getAttribute('src');
      if (!src || !isSafeImageUrl(src)) {
        node.removeAttribute('src');
        node.setAttribute('data-blocked-image', 'true');
      }
      node.setAttribute('referrerpolicy', 'no-referrer');
      node.setAttribute('loading', 'lazy');
    }
  });
}

const ALLOWED_TAGS = [
  'h1',
  'h2',
  'h3',
  'h4',
  'h5',
  'h6',
  'p',
  'br',
  'hr',
  'strong',
  'b',
  'em',
  'i',
  'del',
  's',
  'u',
  'mark',
  'sub',
  'sup',
  'blockquote',
  'ul',
  'ol',
  'li',
  'pre',
  'code',
  'a',
  'img',
  'table',
  'thead',
  'tbody',
  'tfoot',
  'tr',
  'th',
  'td',
  'div',
  'span',
  'figure',
  'figcaption',
  'dl',
  'dt',
  'dd',
  'kbd',
  'abbr',
  'details',
  'summary',
];

const ALLOWED_ATTR = [
  'href',
  'title',
  'target',
  'rel',
  'src',
  'alt',
  'width',
  'height',
  'loading',
  'referrerpolicy',
  'class',
  'id',
  'align',
  'colspan',
  'rowspan',
  'start',
  'role',
  'aria-checked',
  'aria-label',
  'data-checked',
  'data-lang',
  'data-blocked-url',
  'data-blocked-image',
];

export function sanitizeHtml(dirtyHtml: string): string {
  ensureSanitizerHooks();
  return DOMPurify.sanitize(dirtyHtml, {
    ALLOWED_TAGS,
    ALLOWED_ATTR,
    ALLOW_DATA_ATTR: false,
    FORBID_TAGS: [
      'script',
      'style',
      'iframe',
      'object',
      'embed',
      'form',
      'input',
      'button',
      'textarea',
      'select',
      'option',
      'meta',
      'link',
      'base',
      'svg',
      'math',
      'template',
      'noscript',
    ],
    FORBID_ATTR: [
      'style',
      'srcdoc',
      'formaction',
      'xlink:href',
      'onerror',
      'onload',
      'onclick',
      'onmouseover',
      'onfocus',
    ],
    RETURN_TRUSTED_TYPE: false,
  });
}
