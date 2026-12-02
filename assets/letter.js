/* Renders the metadata panel, header and notes of a letter page from its JSON block. */
(function () {
  'use strict';
  var el = document.getElementById('lec-metadata');
  if (!el) return;
  var m;
  try { m = JSON.parse(el.textContent); } catch (e) { return; }

  function h(tag, attrs, kids) {
    var n = document.createElement(tag);
    Object.keys(attrs || {}).forEach(function (k) {
      if (k === 'text') n.textContent = attrs[k]; else n.setAttribute(k, attrs[k]);
    });
    (kids || []).forEach(function (c) { if (c) n.appendChild(c); });
    return n;
  }
  function put(id, node) { var t = document.getElementById(id); if (t) t.appendChild(node); }

  document.title = m.title + ' — LEC';

  /* header */
  var head = document.getElementById('letter-head');
  if (head) {
    head.appendChild(h('h1', { text: m.title }));
    var sub = [m.writer && m.writer.name, m.place, m.date_display].filter(Boolean).join(' · ');
    head.appendChild(h('div', { 'class': 'sub', text: sub }));
    var msg = {
      excerpt: 'Excerpt — only the passages quoted in the archive entry are given here; this page is not a full transcription.',
      partial: 'Partial transcription — some pages or passages are not yet transcribed.',
      full: 'Full transcription of the pages listed. Square brackets mark editorial insertions.'
    }[m.transcription_status] || '';
    if (msg) head.appendChild(h('div', { 'class': 'status-banner ' + m.transcription_status, text: 'transcription_status: ' + m.transcription_status + '. ' + msg }));
  }

  /* metadata panel */
  var rows = [
    ['Writer', m.writer && (m.writer.name + (m.writer.signed_as && m.writer.signed_as !== m.writer.name ? ' (signed: ' + m.writer.signed_as + ')' : ''))],
    ['Recipient', m.recipient],
    ['Date', m.date_display + (m.date ? ' [' + m.date + ']' : '')],
    ['Place', m.place],
    ['Language', m.language],
    ['Hand/type', m.format],
    ['Collection', m.collection],
    ['Box', m.box],
    ['Folder', m.folder],
    ['Images', (m.images || []).map(function (i) { return i.img; }).join(', ')],
    ['Target terms', (m.target_terms || []).length ? m.target_terms.join(', ') : 'none'],
    ['Status', m.transcription_status]
  ];
  var dl = h('dl');
  rows.forEach(function (r) {
    if (!r[1]) return;
    dl.appendChild(h('dt', { text: r[0] }));
    dl.appendChild(h('dd', { text: r[1] }));
  });
  put('side-meta', h('section', { 'class': 'panel' }, [h('h2', { text: 'Metadata' }), dl]));

  put('side-meta', h('section', { 'class': 'panel' }, [
    h('h2', { text: 'Repository and credit' }),
    h('div', { 'class': 'cite', text: m.repository }),
    h('div', { 'class': 'small', text: m.credit }),
    h('div', { 'class': 'small', text: m.permissions_note })
  ]));

  /* scans: linked by relative path, never copied into the corpus */
  var wrap = h('div', { 'class': 'scans' });
  (m.images || []).forEach(function (im) {
    var fig = h('figure', { 'class': 'scan' });
    fig.appendChild(h('figcaption', { text: im.img + (im.note ? ' — ' + im.note : '') }));
    var a = h('a', { href: '../' + im.path, target: '_blank', rel: 'noopener' });
    var img = h('img', { src: '../' + im.path, alt: 'Scan ' + im.img, loading: 'lazy' });
    img.onerror = function () {
      var box = h('div', { 'class': 'missing' });
      box.appendChild(document.createTextNode('Scan not in this folder. Expected at '));
      box.appendChild(h('code', { text: im.path }));
      if (a.parentNode) a.parentNode.replaceChild(box, a);
    };
    a.appendChild(img);
    fig.appendChild(a);
    wrap.appendChild(fig);
  });
  put('side-scans', h('section', { 'class': 'panel' }, [h('h2', { text: 'Scans (linked, not included)' }), wrap]));

  /* notes */
  var notes = document.getElementById('notes');
  if (notes) {
    if (m.ancillary) {
      notes.appendChild(h('h2', { text: 'Ancillary findings' }));
      notes.appendChild(h('p', { text: m.ancillary }));
    }
    if ((m.notes || []).length) {
      notes.appendChild(h('h2', { text: 'Editorial notes' }));
      var ul = h('ul');
      m.notes.forEach(function (n) { ul.appendChild(h('li', { text: n })); });
      notes.appendChild(ul);
    }
  }

  /* link scan headings */
  Array.prototype.forEach.call(document.querySelectorAll('[data-img]'), function (n) {
    var path = (m.images || []).filter(function (i) { return i.img === n.getAttribute('data-img'); })[0];
    if (path) {
      var a = h('a', { 'class': 'scan-link', href: '../' + path.path, target: '_blank', rel: 'noopener', text: '[open scan]' });
      n.appendChild(a);
    }
  });
})();
