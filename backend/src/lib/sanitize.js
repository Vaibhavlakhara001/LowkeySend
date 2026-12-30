/**
 * Strip ASCII control characters (preserving newline \n and tab \t in multiline text)
 * and normalize line endings so stored user text stays clean and predictable.
 */
export function sanitizeText(value, { multiline = false } = {}) {
  if (typeof value !== 'string') return '';
  let out = value.replace(/\r\n/g, '\n').replace(/\r/g, '\n');
  if (multiline) {
    out = out.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '');
  } else {
    out = out.replace(/[\u0000-\u001F\u007F]/g, ' ');
  }
  return out.trim();
}
