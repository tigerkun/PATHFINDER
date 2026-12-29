/**
 * Deterministic, pure-JS HTML allowlist sanitizer safe for both Node SSR
 * (including Vercel serverless) and browsers — zero jsdom / isomorphic-dompurify.
 *
 * Allowed tags: <strong>, <em>, <u>, <a>
 * Allowed attributes on <a>: href (https:, http:, mailto: only), target, rel
 */

const ALLOWED_TAGS = new Set(['strong', 'em', 'u', 'a']);
const DROP_CONTENT_TAGS = new Set(['script', 'style', 'iframe', 'object', 'embed', 'svg', 'math']);

function escapeHtmlText(value: string): string {
  return value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

function escapeHtmlAttr(value: string): string {
  return escapeHtmlText(value).replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}

function decodeBasicEntities(value: string): string {
  return value
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/&#x([0-9a-f]+);/gi, (_, hex) => {
      const code = Number.parseInt(hex, 16);
      return Number.isFinite(code) ? String.fromCodePoint(code) : '';
    })
    .replace(/&#([0-9]+);/g, (_, dec) => {
      const code = Number.parseInt(dec, 10);
      return Number.isFinite(code) ? String.fromCodePoint(code) : '';
    });
}

function sanitizeHref(rawHref: string): string | null {
  const decoded = decodeBasicEntities(rawHref).trim();
  if (!decoded) return null;
  // Strip ASCII control characters and whitespace before scheme inspection
  const compact = decoded.replace(/[\u0000-\u0020\u007f]+/g, '');
  const lower = compact.toLowerCase();
  if (lower.startsWith('https://') || lower.startsWith('http://') || lower.startsWith('mailto:')) {
    return decoded;
  }
  // Allow relative paths / anchors? Keep strict per plan: https:, http:, mailto: only
  return null;
}

function parseAnchorAttrs(attrString: string): string {
  const attrRegex =
    /([a-zA-Z_:][-a-zA-Z0-9_:.]*)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+)))?/g;
  const kept: string[] = [];
  let hasTargetBlank = false;
  let relValue: string | null = null;
  let match: RegExpExecArray | null;

  while ((match = attrRegex.exec(attrString)) !== null) {
    const name = match[1].toLowerCase();
    const rawValue = match[2] ?? match[3] ?? match[4] ?? '';

    if (name === 'href') {
      const safeHref = sanitizeHref(rawValue);
      if (safeHref) {
        kept.push(`href="${escapeHtmlAttr(safeHref)}"`);
      }
    } else if (name === 'target') {
      const target = rawValue.trim().toLowerCase();
      if (target === '_blank' || target === '_self') {
        kept.push(`target="${target}"`);
        if (target === '_blank') hasTargetBlank = true;
      }
    } else if (name === 'rel') {
      const tokens = rawValue
        .split(/\s+/)
        .map((t) => t.trim().toLowerCase())
        .filter((t) => t === 'noopener' || t === 'noreferrer' || t === 'nofollow' || t === 'ugc');
      if (tokens.length > 0) {
        relValue = Array.from(new Set(tokens)).join(' ');
      }
    }
  }

  if (hasTargetBlank) {
    const relSet = new Set((relValue ? relValue.split(' ') : []).filter(Boolean));
    relSet.add('noopener');
    relSet.add('noreferrer');
    relValue = Array.from(relSet).join(' ');
  }

  if (relValue) {
    kept.push(`rel="${escapeHtmlAttr(relValue)}"`);
  }

  return kept.length > 0 ? ` ${kept.join(' ')}` : '';
}

/**
 * Sanitizes HTML content using a strict pure-JS allowlist parser/serializer.
 * Only allows bold, italic, underline, and safe link formatting.
 *
 * @param dirty - The unsanitized HTML string
 * @returns Sanitized HTML string safe for SSR and browser rendering
 */
export function sanitizeHtml(dirty: string): string {
  if (!dirty) return '';

  const tokenRegex = /<!--[\s\S]*?-->|<\/?([a-zA-Z][a-zA-Z0-9-]*)((?:\s+[^<>]*?)?)\s*(\/?)>/g;
  const output: string[] = [];
  const openStack: string[] = [];
  let skipDepthTag: string | null = null;
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = tokenRegex.exec(dirty)) !== null) {
    if (!skipDepthTag && match.index > lastIndex) {
      output.push(escapeHtmlText(decodeBasicEntities(dirty.slice(lastIndex, match.index))));
    }
    lastIndex = tokenRegex.lastIndex;

    // HTML comment
    if (match[0].startsWith('<!--')) {
      continue;
    }

    const isClosing = match[0].startsWith('</');
    const tag = match[1].toLowerCase();
    const attrString = match[2] ?? '';
    const isSelfClosing = match[3] === '/';

    if (skipDepthTag) {
      if (isClosing && tag === skipDepthTag) {
        skipDepthTag = null;
      }
      continue;
    }

    if (!isClosing && DROP_CONTENT_TAGS.has(tag)) {
      if (!isSelfClosing) {
        skipDepthTag = tag;
      }
      continue;
    }

    if (!ALLOWED_TAGS.has(tag)) {
      continue;
    }

    if (isClosing) {
      const idx = openStack.lastIndexOf(tag);
      if (idx !== -1) {
        while (openStack.length > idx) {
          output.push(`</${openStack.pop()}>`);
        }
      }
    } else if (!isSelfClosing) {
      if (tag === 'a') {
        output.push(`<a${parseAnchorAttrs(attrString)}>`);
      } else {
        output.push(`<${tag}>`);
      }
      openStack.push(tag);
    }
  }

  if (!skipDepthTag && lastIndex < dirty.length) {
    output.push(escapeHtmlText(decodeBasicEntities(dirty.slice(lastIndex))));
  }

  while (openStack.length > 0) {
    output.push(`</${openStack.pop()}>`);
  }

  return output.join('');
}
