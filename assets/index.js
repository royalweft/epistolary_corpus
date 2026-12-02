(function () {
  'use strict';
  var data = window.LEC_DATA || [];
  var S = window.LECSearch;
  var $ = function (id) { return document.getElementById(id); };
  var q = $('q'), fw = $('f-writer'), ft = $('f-term'), fs = $('f-status'), fy1 = $('f-from'), fy2 = $('f-to');
  var list = $('results'), count = $('count');

  function uniq(a) { return a.filter(function (v, i) { return v && a.indexOf(v) === i; }); }
  function fillSelect(sel, values, label) {
    sel.innerHTML = '';
    var o = document.createElement('option'); o.value = ''; o.textContent = label; sel.appendChild(o);
    values.forEach(function (v) { var x = document.createElement('option'); x.value = v; x.textContent = v; sel.appendChild(x); });
  }
  fillSelect(fw, uniq(data.map(function (d) { return (d.writer || {}).sort; })).sort(), 'All writers');
  fillSelect(ft, uniq([].concat.apply([], data.map(function (d) { return d.target_terms || []; }))).sort(), 'Any / none');
  fillSelect(fs, uniq(data.map(function (d) { return d.transcription_status; })).sort(), 'All');

  function badge(text, cls) { var s = document.createElement('span'); s.className = 'badge ' + (cls || ''); s.textContent = text; return s; }

  function render() {
    var filters = {
      writer: fw.value, term: ft.value, status: fs.value,
      yearFrom: parseInt(fy1.value, 10) || 0, yearTo: parseInt(fy2.value, 10) || 0
    };
    var res = S.search(data, q.value, filters);
    var hasQuery = S.parseQuery(q.value).length > 0;
    res.sort(hasQuery
      ? function (a, b) { return b.score - a.score || (a.doc.date || '').localeCompare(b.doc.date || ''); }
      : function (a, b) { return (a.doc.date || '').localeCompare(b.doc.date || ''); });
    count.textContent = res.length + ' of ' + data.length + ' letter' + (data.length === 1 ? '' : 's');
    list.innerHTML = '';
    if (!res.length) {
      var li0 = document.createElement('li'); li0.className = 'empty';
      li0.textContent = 'No letters match. Searching ignores case and accents (Muller finds Müller); every word must occur in the same letter.';
      list.appendChild(li0); return;
    }
    res.forEach(function (r) {
      var d = r.doc, li = document.createElement('li'); li.className = 'card';
      var h2 = document.createElement('h2'), a = document.createElement('a');
      a.href = d.file; a.textContent = d.title; h2.appendChild(a); li.appendChild(h2);
      var line = document.createElement('div'); line.className = 'line';
      line.textContent = [d.box, d.folder, (d.images || []).length ? (d.images[0].img + (d.images.length > 1 ? '–' + d.images[d.images.length - 1].img.replace('IMG_', '') : '')) : ''].filter(Boolean).join(' · ');
      li.appendChild(line);
      var b = document.createElement('div'); b.className = 'badges';
      (d.target_terms || []).forEach(function (t) { b.appendChild(badge(t, 'term')); });
      b.appendChild(badge(d.transcription_status, 'status-' + d.transcription_status));
      if (d.language) b.appendChild(badge(d.language));
      li.appendChild(b);
      if (r.snippets.length) {
        var sn = document.createElement('div'); sn.className = 'snippets';
        r.snippets.forEach(function (h) { var p = document.createElement('p'); p.innerHTML = h; sn.appendChild(p); });
        li.appendChild(sn);
      } else if (d.ancillary) {
        var an = document.createElement('div'); an.className = 'ancillary'; an.textContent = d.ancillary; li.appendChild(an);
      }
      list.appendChild(li);
    });
  }

  [q, fw, ft, fs, fy1, fy2].forEach(function (n) { n.addEventListener('input', render); n.addEventListener('change', render); });
  $('reset').addEventListener('click', function () { q.value = ''; fw.value = ft.value = fs.value = ''; fy1.value = fy2.value = ''; render(); q.focus(); });
  render();
})();
