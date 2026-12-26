/* A11y Quick Check: one self-contained function, used as a bookmarklet and as a script. MIT, Faijas Thacharakkal. */
(function (root) {
  'use strict';
  function a11yQuickCheck(opts) {
    opts = opts || {};
    var doc = opts.document || document, win = doc.defaultView, PANEL = 'a11y-qc-panel', issues = [];
    var old = doc.getElementById(PANEL); if (old) { old.remove(); Array.prototype.forEach.call(doc.querySelectorAll('[data-a11y-qc]'), function (e) { e.style.outline = e.getAttribute('data-a11y-qc-o') || ''; e.removeAttribute('data-a11y-qc'); e.removeAttribute('data-a11y-qc-o'); }); if (!opts.silent) return null; }
    function parse(c) { var m = /rgba?\(\s*([\d.]+)[,\s]+([\d.]+)[,\s]+([\d.]+)(?:[,\s/]+([\d.]+%?))?\s*\)/.exec(c || ''); if (!m) { if (/^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(c || '')) { var h = c.slice(1); if (h.length === 3) h = h.replace(/./g, '$&$&'); return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4), 16), 1]; } if (c === 'transparent') return [0, 0, 0, 0]; if (c === 'white') return [255, 255, 255, 1]; if (c === 'black') return [0, 0, 0, 1]; return null; } var a = m[4] == null ? 1 : /%$/.test(m[4]) ? parseFloat(m[4]) / 100 : +m[4]; return [+m[1], +m[2], +m[3], a]; }
    function lum(c) { var v = c.slice(0, 3).map(function (x) { x /= 255; return x <= 0.03928 ? x / 12.92 : Math.pow((x + 0.055) / 1.055, 2.4); }); return 0.2126 * v[0] + 0.7152 * v[1] + 0.0722 * v[2]; }
    function ratio(a, b) { var x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); }
    function over(top, bot) { var a = top[3]; return [top[0] * a + bot[0] * (1 - a), top[1] * a + bot[1] * (1 - a), top[2] * a + bot[2] * (1 - a), 1]; }
    function bg(el) { var stack = []; for (var e = el; e && e.nodeType === 1; e = e.parentElement) { var cs = win.getComputedStyle(e); if (cs.backgroundImage && cs.backgroundImage !== 'none') return null; var c = parse(cs.backgroundColor); if (c && c[3] > 0) { stack.push(c); if (c[3] >= 1) break; } } var out = [255, 255, 255, 1]; for (var i = stack.length - 1; i >= 0; i--) out = over(stack[i], out); return out; }
    function visible(el) { if (!el.getClientRects || !win.getComputedStyle) return true; var cs = win.getComputedStyle(el); return cs.display !== 'none' && cs.visibility !== 'hidden' && !el.closest('[hidden],[aria-hidden="true"]'); }
    function name(el) { var t = (el.getAttribute('aria-label') || '').trim(); if (t) return t; var lb = el.getAttribute('aria-labelledby'); if (lb) { t = lb.split(/\s+/).map(function (id) { var x = doc.getElementById(id); return x ? x.textContent : ''; }).join(' ').trim(); if (t) return t; } t = (el.textContent || '').trim(); if (t) return t; var img = el.querySelector && el.querySelector('img[alt]:not([alt=""]),svg[aria-label],[title]'); if (img) return img.getAttribute('alt') || img.getAttribute('aria-label') || img.getAttribute('title'); return (el.getAttribute('title') || el.value || '').trim(); }
    function add(el, kind, msg) { issues.push({ el: el, kind: kind, msg: msg }); }
    if (!(doc.documentElement.getAttribute('lang') || '').trim()) add(doc.documentElement, 'error', 'The page has no lang attribute.');
    if (!(doc.title || '').trim()) add(doc.documentElement, 'error', 'The page has no title.');
    Array.prototype.forEach.call(doc.querySelectorAll('img'), function (el) { if (!el.hasAttribute('alt') && el.getAttribute('role') !== 'presentation') add(el, 'error', 'Image has no alt text: ' + (el.getAttribute('src') || '').split('/').pop().slice(0, 60)); });
    Array.prototype.forEach.call(doc.querySelectorAll('input:not([type=hidden]):not([type=submit]):not([type=button]):not([type=reset]):not([type=image]),select,textarea'), function (el) { if (!visible(el)) return; var ok = el.getAttribute('aria-label') || el.getAttribute('aria-labelledby') || el.getAttribute('title') || el.closest('label') || (el.id && doc.querySelector('label[for="' + el.id.replace(/"/g, '\\"') + '"]')); if (!ok) add(el, 'error', 'Form field has no label' + (el.getAttribute('placeholder') ? ' (a placeholder is not a label): "' + el.getAttribute('placeholder') + '"' : '.')); });
    Array.prototype.forEach.call(doc.querySelectorAll('a[href],button,[role=button]'), function (el) { if (visible(el) && !name(el)) add(el, 'error', (el.tagName === 'A' ? 'Link' : 'Button') + ' has no text a screen reader can read.'); });
    Array.prototype.forEach.call(doc.querySelectorAll('iframe'), function (el) { if (!(el.getAttribute('title') || '').trim()) add(el, 'warning', 'Iframe has no title.'); });
    var seen = {}; Array.prototype.forEach.call(doc.querySelectorAll('[id]'), function (el) { if (el.id === PANEL) return; if (seen[el.id]) add(el, 'error', 'Duplicate id "' + el.id + '".'); seen[el.id] = 1; });
    var last = 0, h1 = 0; Array.prototype.forEach.call(doc.querySelectorAll('h1,h2,h3,h4,h5,h6'), function (el) { var lv = +el.tagName[1]; if (lv === 1) h1++; if (last && lv > last + 1) add(el, 'warning', 'Heading jumps from h' + last + ' to h' + lv + '.'); last = lv; });
    if (!h1) add(doc.documentElement, 'warning', 'The page has no h1 heading.');
    var checked = 0; Array.prototype.forEach.call(doc.querySelectorAll('p,li,a,button,label,span,td,th,h1,h2,h3,h4,h5,h6,small,strong,em,div'), function (el) {
      if (checked > 1500) return; var own = Array.prototype.some.call(el.childNodes, function (n) { return n.nodeType === 3 && n.textContent.trim(); }); if (!own || !visible(el)) return; checked++;
      var cs = win.getComputedStyle(el), fg = parse(cs.color), b = bg(el); if (!fg || !b) return; fg = over(fg, b);
      var size = parseFloat(cs.fontSize) || 16, bold = (parseInt(cs.fontWeight, 10) || 400) >= 700, large = size >= 24 || (bold && size >= 18.66), need = large ? 3 : 4.5, r = ratio(fg, b);
      if (r < need) add(el, 'error', 'Low contrast ' + r.toFixed(2) + ':1 (needs ' + need + ':1): "' + el.textContent.trim().slice(0, 40) + '"');
    });
    issues.forEach(function (it) { if (it.el !== doc.documentElement && it.el.style) { if (!it.el.hasAttribute('data-a11y-qc')) it.el.setAttribute('data-a11y-qc-o', it.el.style.outline || ''); it.el.setAttribute('data-a11y-qc', it.kind); it.el.style.outline = '3px solid ' + (it.kind === 'error' ? '#e3122d' : '#e68a00'); } });
    if (!opts.silent) {
      var p = doc.createElement('div'); p.id = PANEL; p.setAttribute('role', 'dialog'); p.setAttribute('aria-label', 'Accessibility quick check');
      p.style.cssText = 'position:fixed;top:12px;right:12px;width:min(380px,92vw);max-height:80vh;overflow:auto;z-index:2147483647;background:#fff;color:#111;font:14px/1.45 system-ui,sans-serif;border:2px solid #0B1F33;border-radius:10px;box-shadow:0 8px 30px rgba(0,0,0,.3);padding:10px 12px;text-align:left;direction:ltr';
      var err = issues.filter(function (i) { return i.kind === 'error'; }).length, h = doc.createElement('strong'); h.textContent = issues.length ? err + ' errors, ' + (issues.length - err) + ' warnings' : 'No problems found by the quick check 🎉'; p.appendChild(h);
      var x = doc.createElement('button'); x.textContent = 'Close'; x.style.cssText = 'float:right;font:inherit;cursor:pointer'; x.onclick = function () { a11yQuickCheck({ document: doc }); }; p.insertBefore(x, h);
      var ol = doc.createElement('ol'); ol.style.cssText = 'padding-left:1.3em;margin:.5em 0';
      issues.forEach(function (it) { var li = doc.createElement('li'), btn = doc.createElement('button'); btn.textContent = (it.kind === 'error' ? '⛔ ' : '⚠️ ') + it.msg; btn.style.cssText = 'all:unset;cursor:pointer;display:block;padding:2px 0'; btn.onclick = function () { if (it.el.scrollIntoView) it.el.scrollIntoView({ block: 'center' }); if (it.el.focus) try { it.el.focus({ preventScroll: true }); } catch (e) {} }; li.appendChild(btn); ol.appendChild(li); });
      p.appendChild(ol); var note = doc.createElement('small'); note.textContent = 'A quick check finds common problems only. Also test with a keyboard and a screen reader.'; p.appendChild(note); doc.body.appendChild(p);
    }
    return issues.map(function (i) { return { kind: i.kind, msg: i.msg, tag: i.el.tagName ? i.el.tagName.toLowerCase() : '' }; });
  }
  var api = { run: a11yQuickCheck, bookmarklet: function () { return 'javascript:' + encodeURIComponent('(' + a11yQuickCheck.toString() + ')()') + '%3Bvoid%200'; } };
  if (typeof module === 'object' && module.exports) module.exports = api; else root.A11yQuick = api;
})(typeof self !== 'undefined' ? self : this);
