// Turns plain article text into paragraphs, headings and lists.
// Everything goes in as text, never as HTML, so nothing in an article can run on the page.
const HEADING = /^(#{1,6})\s+(.+?)\s*#*$/;
const BULLET = /^[-*•]\s+(.+)$/;
const NUMBERED = /^(\d+)[.)]\s+(.+)$/;
const RULE = /^([-*_])\1{2,}$/;
const EMPHASIS = /\*\*(.+?)\*\*|\*(?!\s)([^*]+?)\*/g;

const addInline = (doc, parent, text) => {
  let from = 0;
  for (const match of text.matchAll(EMPHASIS)) {
    parent.append(text.slice(from, match.index));
    const mark = doc.createElement(match[1] ? 'strong' : 'em');
    mark.textContent = match[1] || match[2];
    parent.append(mark);
    from = match.index + match[0].length;
  }
  parent.append(text.slice(from));
};

export function appendPlainText(doc, body, source) {
  let list = null;
  const add = (tag, text, parent = body) => {
    const element = doc.createElement(tag);
    if (text) addInline(doc, element, text);
    parent.append(element);
    return element;
  };
  const addItem = (tag, text, number) => {
    // Blank lines between items do not end a list.
    if (list?.tagName !== tag.toUpperCase()) {
      list = add(tag);
      if (number > 1) list.setAttribute('start', number);
    }
    add('li', text, list);
  };

  source.split(/\r?\n/).map((line) => line.trim()).filter(Boolean).forEach((line) => {
    const heading = line.match(HEADING);
    const bullet = line.match(BULLET);
    const numbered = line.match(NUMBERED);
    if (bullet && !RULE.test(line)) { addItem('ul', bullet[1]); return; }
    if (numbered) { addItem('ol', numbered[2], Number(numbered[1])); return; }
    list = null;
    if (RULE.test(line)) add('hr');
    else if (heading) add(heading[1].length > 2 ? 'h3' : 'h2', heading[2]);
    else add('p', line);
  });
}
