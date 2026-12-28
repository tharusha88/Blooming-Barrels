import { appendPlainText } from './plainText';

// Articles are written by staff but shown to everyone, so only plain formatting is let through.
const ALLOWED = new Set(['P', 'BR', 'H2', 'H3', 'H4', 'UL', 'OL', 'LI', 'STRONG', 'B', 'EM', 'I', 'U', 'BLOCKQUOTE', 'A', 'IMG', 'FIGURE', 'FIGCAPTION', 'HR', 'TABLE', 'THEAD', 'TBODY', 'TR', 'TH', 'TD']);
const DROPPED = new Set(['SCRIPT', 'STYLE', 'IFRAME', 'OBJECT', 'EMBED', 'TEMPLATE', 'NOSCRIPT', 'SVG', 'MATH', 'FORM']);
const KEPT_ATTRIBUTES = { A: ['href', 'title'], IMG: ['src', 'alt'], TH: ['colspan', 'rowspan'], TD: ['colspan', 'rowspan'] };
const isSafeUrl = (value) => {
  try {
    return ['http:', 'https:', 'mailto:'].includes(new URL(value, window.location.origin).protocol);
  } catch {
    return false;
  }
};

const clean = (parent) => {
  [...parent.childNodes].forEach((node) => {
    if (node.nodeType === Node.TEXT_NODE) return;
    const tag = node.nodeName.toUpperCase();
    if (node.nodeType !== Node.ELEMENT_NODE || DROPPED.has(tag)) { node.remove(); return; }
    clean(node);
    if (!ALLOWED.has(tag)) { node.replaceWith(...node.childNodes); return; }
    [...node.attributes].forEach(({ name, value }) => {
      const keep = KEPT_ATTRIBUTES[tag]?.includes(name) && (!['href', 'src'].includes(name) || isSafeUrl(value));
      if (!keep) node.removeAttribute(name);
    });
  });
};

/** Returns article text as safe HTML. Plain text becomes paragraphs, headings and lists. */
export function safeHtml(content) {
  const source = String(content || '');
  const doc = new DOMParser().parseFromString('', 'text/html');
  if (/<[a-z][^>]*>/i.test(source)) {
    const parsed = new DOMParser().parseFromString(source, 'text/html');
    clean(parsed.body);
    return parsed.body.innerHTML;
  }
  appendPlainText(doc, doc.body, source);
  return doc.body.innerHTML;
}
