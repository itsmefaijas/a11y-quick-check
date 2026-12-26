const test = require('node:test');
const assert = require('node:assert/strict');
const { JSDOM } = require('jsdom');
const A = require('../a11y.js');
function run(html, silent) { const d = new JSDOM(html, { pretendToBeVisual: true }); return { res: A.run({ document: d.window.document, silent: silent !== false }), doc: d.window.document }; }
test('finds the usual problems', () => {
  const { res } = run('<html><head></head><body><h1>T</h1><h3>x</h3><img src="a/b.png"><input placeholder="Email"><a href="/x"></a><button></button><p id="d">a</p><p id="d">b</p><p style="color:#999;background:#fff">grey text</p><iframe src="about:blank"></iframe></body></html>');
  const m = res.map(r => r.kind + ': ' + r.msg);
  ['error: The page has no lang attribute.', 'error: The page has no title.', 'error: Image has no alt text: b.png', 'error: Form field has no label (a placeholder is not a label): "Email"', 'error: Link has no text a screen reader can read.', 'error: Button has no text a screen reader can read.', 'error: Duplicate id "d".', 'warning: Heading jumps from h1 to h3.', 'warning: Iframe has no title.'].forEach(x => assert.ok(m.includes(x), 'missing ' + x + '\n' + m.join('\n')));
  assert.ok(m.some(x => /^error: Low contrast 2\.85:1 \(needs 4\.5:1\): "grey text"/.test(x)), m.join('\n'));
});
test('clean page passes and panel toggles', () => {
  const html = '<html lang="en"><head><title>ok</title></head><body><h1>Hi</h1><h2>Sub</h2><img src="x.png" alt=""><label for="e">Email</label><input id="e"><label>Name <input></label><a href="/x"><img src="i.png" alt="Home"></a><button aria-label="Close">×</button><p style="color:#111;background:#fff">fine</p><p style="color:rgba(0,0,0,.9)">fine too</p></body></html>';
  const { res, doc } = run(html, false); assert.deepEqual(res, []);
  assert.ok(doc.getElementById('a11y-qc-panel').textContent.includes('No problems found'));
  A.run({ document: doc }); assert.equal(doc.getElementById('a11y-qc-panel'), null, 'second run closes');
});
test('bookmarklet is a javascript: url that runs', () => {
  const b = A.bookmarklet(); assert.ok(b.startsWith('javascript:')); assert.ok(b.length < 20000, 'length ' + b.length);
  const d = new JSDOM('<html><body><img src=x></body></html>', { runScripts: 'outside-only', pretendToBeVisual: true }); d.window.eval(decodeURIComponent(b.slice(11)));
  assert.ok(d.window.document.getElementById('a11y-qc-panel').textContent.includes('errors'));
});
