/*
 * LEC search core — no DOM, no dependencies.
 * Works in the browser (window.LECSearch) and in Node (module.exports) so it can be tested.
 *
 * Folding is strictly character-for-character (same string length), so match positions
 * found in the folded text can be used directly on the original text for highlighting.
 *   Müller -> muller,  Zürich -> zurich,  Straße -> strase (ß folds to a single "s")
 */
(function (root) {
  'use strict';

  var EXTRA = { 'ß': 's', 'ø': 'o', 'æ': 'a', 'œ': 'o', 'ł': 'l', 'đ': 'd', 'ı': 'i' };

  function foldChar(ch) {
    var lower = ch.toLowerCase();
    if (lower.length !== 1) return ch;          // keep length stable for odd characters
    if (EXTRA[lower]) return EXTRA[lower];
    var base = lower.normalize('NFD').charAt(0);
    return base || lower;
  }

  function fold(s) {
    s = String(s == null ? '' : s);
    var out = '';
    for (var i = 0; i < s.length; i++) out += foldChar(s.charAt(i));
    return out;
  }

  // "polysynthesis" "ganz Unrecht"  Müller   ->  [{text:'polysynthesis'}, {text:'ganz unrecht'}, {text:'muller'}]
  function parseQuery(q) {
    var terms = [];
    var re = /"([^"]+)"|(\S+)/g, m;
    q = String(q || '');
    while ((m = re.exec(q))) {
      var t = fold((m[1] || m[2]).trim());
      if (t) terms.push({ text: t });
    }
    return terms;
  }

  function countOccurrences(hay, needle) {
    var n = 0, i = 0;
    while ((i = hay.indexOf(needle, i)) !== -1) { n++; i += needle.length; }
    return n;
  }

  function escapeHtml(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  // Prepare fields once per document (cached on the object).
  function prepare(doc) {
    if (doc._p) return doc._p;
    var w = doc.writer || {};
    var head = [doc.title, w.name, w.signed_as, doc.place, (doc.target_terms || []).join(' '),
                (doc.target_forms || []).join(' '), doc.collection, doc.box, doc.folder].join(' \n ');
    doc._p = {
      head: fold(head),
      ancillary: fold(doc.ancillary || ''),
      text: fold(doc.text || '')
    };
    return doc._p;
  }

  function matchesFilters(doc, f) {
    f = f || {};
    var year = doc.date ? parseInt(String(doc.date).slice(0, 4), 10) : null;
    if (f.writer && (doc.writer || {}).sort !== f.writer) return false;
    if (f.term && (doc.target_terms || []).indexOf(f.term) === -1) return false;
    if (f.status && doc.transcription_status !== f.status) return false;
    if (f.yearFrom && (year === null || year < f.yearFrom)) return false;
    if (f.yearTo && (year === null || year > f.yearTo)) return false;
    return true;
  }

  // Build up to `max` highlighted snippets (HTML-escaped, <mark> around hits).
  function snippets(text, foldedText, terms, max, width) {
    max = max || 2; width = width || 170;
    var hits = [];
    terms.forEach(function (t) {
      var i = 0;
      while ((i = foldedText.indexOf(t.text, i)) !== -1) { hits.push({ s: i, e: i + t.text.length }); i += t.text.length; }
    });
    if (!hits.length) return [];
    hits.sort(function (a, b) { return a.s - b.s; });

    var windows = [];
    hits.forEach(function (h) {
      var last = windows[windows.length - 1];
      if (last && h.s < last.end - 20) return;            // already covered by previous window
      if (windows.length >= max) return;
      var start = Math.max(0, h.s - Math.floor(width / 2));
      var end = Math.min(text.length, h.e + Math.floor(width / 2));
      windows.push({ start: start, end: end });
    });

    return windows.map(function (w) {
      var inside = hits.filter(function (h) { return h.s >= w.start && h.e <= w.end; });
      var html = '', pos = w.start;
      inside.forEach(function (h) {
        if (h.s < pos) return;
        html += escapeHtml(text.slice(pos, h.s)) + '<mark>' + escapeHtml(text.slice(h.s, h.e)) + '</mark>';
        pos = h.e;
      });
      html += escapeHtml(text.slice(pos, w.end));
      return (w.start > 0 ? '… ' : '') + html.replace(/\s+/g, ' ').trim() + (w.end < text.length ? ' …' : '');
    });
  }

  /*
   * search(letters, query, filters) -> [{ doc, score, snippets: [html, …] }]
   * Every query term (or "quoted phrase") must occur somewhere in the letter (AND).
   * An empty query returns all letters that pass the filters, in the order given.
   */
  function search(letters, query, filters) {
    var terms = parseQuery(query);
    var out = [];
    letters.forEach(function (doc) {
      if (!matchesFilters(doc, filters)) return;
      if (!terms.length) { out.push({ doc: doc, score: 0, snippets: [] }); return; }
      var p = prepare(doc), score = 0, ok = true;
      for (var i = 0; i < terms.length; i++) {
        var t = terms[i].text;
        var h = countOccurrences(p.head, t), a = countOccurrences(p.ancillary, t), x = countOccurrences(p.text, t);
        if (!h && !a && !x) { ok = false; break; }
        score += h * 5 + a * 2 + x;
      }
      if (!ok) return;
      out.push({ doc: doc, score: score, snippets: snippets(doc.text || '', p.text, terms, 2, 170) });
    });
    return out;
  }

  var api = { fold: fold, parseQuery: parseQuery, search: search, escapeHtml: escapeHtml, matchesFilters: matchesFilters };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.LECSearch = api;
})(typeof window !== 'undefined' ? window : globalThis);
