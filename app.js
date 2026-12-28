(function () {
  'use strict';
  var A = window.A11yQuick, $ = function (id) { return document.getElementById(id); }, code = A.bookmarklet();
  $('bm').href = code;
  $('bm').addEventListener('click', function (e) { e.preventDefault(); $('msg').textContent = 'Drag the button to your bookmarks bar instead of clicking it here. To try it now, use "Try it on this page".'; });
  $('copy').onclick = function () { (navigator.clipboard ? navigator.clipboard.writeText(code) : Promise.reject()).then(function () { $('msg').textContent = 'Bookmarklet code copied (' + code.length + ' characters).'; }, function () { $('msg').textContent = 'Could not copy. Right-click the button and copy the link address instead.'; }); };
  $('runHere').onclick = function () { var r = A.run(); $('msg').textContent = r ? 'Found ' + r.length + ' problems on this page. The panel at the top right lists them.' : 'Check closed.'; };
})();

(function () {
  'use strict';
  var A = window.A11yQuick, $ = function (id) { return document.getElementById(id); }, lastDoc = null, KEY = 'a11y-qc-html';
  try { $('html').value = localStorage.getItem(KEY) || ''; } catch (e) {}
  $('checkHtml').onclick = function () {
    var src = $('html').value; try { localStorage.setItem(KEY, src.slice(0, 200000)); } catch (e) {}
    if (!src.trim()) { $('pmsg').hidden = false; $('pmsg').textContent = 'Paste some HTML first.'; return; }
    var doc = new DOMParser().parseFromString(src, 'text/html'), res = A.run({ document: doc, silent: true }), tb = $('pres').querySelector('tbody'); lastDoc = doc; tb.textContent = '';
    var err = res.filter(function (r) { return r.kind === 'error'; }).length;
    $('pmsg').hidden = false; $('pmsg').textContent = res.length ? err + ' errors and ' + (res.length - err) + ' warnings.' : 'No problems found by the quick check. Check the colours with the bookmarklet on the real page.';
    res.forEach(function (r) { var tr = document.createElement('tr'); [(r.kind === 'error' ? '⛔ ' : '⚠️ ') + r.msg, r.tip, r.wcag].forEach(function (v) { var td = document.createElement('td'); td.textContent = v; tr.appendChild(td); }); tb.appendChild(tr); });
    $('pres').hidden = !res.length; $('copyRep').disabled = false;
    var ol = A.outline(doc), ul = $('outline'); ul.textContent = ''; ol.forEach(function (o) { var li = document.createElement('li'); li.style.marginInlineStart = (o.level - 1) + 'rem'; li.textContent = 'h' + o.level + ' ' + o.text; ul.appendChild(li); }); $('pout').hidden = !ol.length;
  };
  $('copyRep').onclick = function () { if (!lastDoc) return; (navigator.clipboard ? navigator.clipboard.writeText(A.report(lastDoc)) : Promise.reject()).then(function () { $('pmsg').textContent = 'Report copied.'; }, function () { $('pmsg').textContent = 'Could not copy the report.'; }); };
  function hex(v) { v = String(v).trim(); if (/^#?[0-9a-f]{3}$/i.test(v)) v = '#' + v.replace('#', '').replace(/./g, '$&$&'); if (/^[0-9a-f]{6}$/i.test(v)) v = '#' + v; return /^#[0-9a-f]{6}$/i.test(v) ? v.toLowerCase() : ''; }
  function contrast() {
    var f = hex($('fg').value), b = hex($('bgv').value); if (f) $('fgc').value = f; if (b) $('bgc').value = b;
    var r = f && b ? A.contrast(f, b) : null, box = $('cres'); box.textContent = '';
    $('sample').style.color = f || ''; $('sample').style.background = b || '';
    if (r == null) { box.textContent = 'Type colours like #1e9fe6.'; return; }
    [['Ratio', r.toFixed(2) + ':1', null], ['Normal text AA', r >= 4.5], ['Large text AA', r >= 3], ['Normal text AAA', r >= 7], ['Large text AAA', r >= 4.5]].forEach(function (x) { var d = document.createElement('div'), s = document.createElement('span'), v = document.createElement('b'); s.textContent = x[0]; v.textContent = typeof x[1] === 'boolean' ? (x[1] ? 'Pass' : 'Fail') : x[1]; if (x[1] === false) d.className = 'bad'; else if (x[1] === true) d.className = 'good'; d.appendChild(v); d.appendChild(s); box.appendChild(d); });
  }
  ['fg', 'bgv'].forEach(function (id) { $(id).addEventListener('input', contrast); });
  $('fgc').addEventListener('input', function () { $('fg').value = this.value; contrast(); }); $('bgc').addEventListener('input', function () { $('bgv').value = this.value; contrast(); });
  $('swap').onclick = function () { var t = $('fg').value; $('fg').value = $('bgv').value; $('bgv').value = t; contrast(); };
  contrast();
})();
