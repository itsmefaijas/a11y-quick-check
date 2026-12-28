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
  const html = '<html lang="en"><head><title>ok</title></head><body><main><h1>Hi</h1><h2>Sub</h2><img src="x.png" alt=""><label for="e">Email</label><input id="e"><label>Name <input></label><a href="/x"><img src="i.png" alt="Home"></a><button aria-label="Close">×</button><p style="color:#111;background:#fff">fine</p><p style="color:rgba(0,0,0,.9)">fine too</p></main></body></html>';
  const { res, doc } = run(html, false); assert.deepEqual(res, []);
  assert.ok(doc.getElementById('a11y-qc-panel').textContent.includes('No problems found'));
  A.run({ document: doc }); assert.equal(doc.getElementById('a11y-qc-panel'), null, 'second run closes');
});
test('bookmarklet is a javascript: url that runs', () => {
  const b = A.bookmarklet(); assert.ok(b.startsWith('javascript:')); assert.ok(b.length < 25000, 'length ' + b.length); assert.ok(!/[ #\n]/.test(b), 'no raw spaces, hashes or new lines');
  const d = new JSDOM('<html><body><img src=x></body></html>', { runScripts: 'outside-only', pretendToBeVisual: true }); d.window.eval(decodeURIComponent(b.slice(11)));
  assert.ok(d.window.document.getElementById('a11y-qc-panel').textContent.includes('errors'));
});
test('new checks, tips, report, outline and contrast helper', () => {
  const html = '<html lang="en"><head><title>T</title><meta name="viewport" content="width=device-width, user-scalable=no"></head><body><h1>Hi</h1><h2></h2><h2 role="heading">x</h2><img src="/a/IMG_123.jpg" alt="IMG_123.jpg"><img src="p.png" alt="image"><a href="/x">Click here</a><a href="/y">Read the price list</a><div aria-hidden="true"><a href="/z">z</a></div><span tabindex="3">t</span><video autoplay src="v.mp4"></video><video autoplay muted src="w.mp4"></video><table><tr><td>a</td></tr><tr><td>b</td></tr></table></body></html>';
  const { res, doc } = run(html), m = res.map(r => r.kind + ': ' + r.msg);
  ['error: The page blocks zooming (viewport width=device-width,user-scalable=no).', 'error: Heading h2 is empty.', 'warning: Alt text does not describe the image: "IMG_123.jpg"', 'warning: Alt text does not describe the image: "image"', 'warning: Link text "Click here" does not say where it goes.', 'error: Something people can tab to is hidden from screen readers (aria-hidden).', 'warning: tabindex="3" changes the tab order.', 'warning: Video plays sound by itself.', 'warning: Table has no header cells (th).', 'warning: The page has no main landmark.'].forEach(x => assert.ok(m.includes(x), 'missing ' + x + '\n' + m.join('\n')));
  assert.equal(m.filter(x => /plays sound/.test(x)).length, 1); assert.ok(!m.some(x => /price list/.test(x)));
  const z = res.find(r => r.code === 'zoom'); assert.equal(z.wcag, '1.4.4'); assert.match(z.tip, /user-scalable/);
  const rep = A.report(doc); assert.match(rep, /^A11y Quick Check: T\n/); assert.match(rep, /\d+ errors, \d+ warnings\n\n1\. \[error\] The page blocks zooming/); assert.match(rep, /   Fix: Remove user-scalable=no/);
  assert.deepEqual(A.outline(doc), [{ level: 1, text: 'Hi' }, { level: 2, text: '(empty)' }, { level: 2, text: 'x' }]);
  assert.equal(A.contrast('#999', '#fff'), 2.85); assert.equal(A.contrast('#000', '#fff'), 21); assert.equal(A.contrast('nope', '#fff'), null);
  assert.ok(!run('<html lang="en"><head><title>T</title><meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=5"></head><body><main><h1>a</h1></main></body></html>').res.some(r => r.code === 'zoom'));
});
test('panel filters, headings view, copy report and Esc', async () => {
  const d = new JSDOM('<html><head><title>P</title></head><body><h1>A</h1><h3>B</h3><img src="x.png"></body></html>', { pretendToBeVisual: true }), doc = d.window.document;
  let clip = ''; d.window.navigator.clipboard = { writeText: async s => { clip = s; } };
  A.run({ document: doc }); const p = doc.getElementById('a11y-qc-panel'), btn = t => [...p.querySelectorAll('button')].find(b => b.textContent === t);
  const items = () => p.querySelectorAll('ol li').length, all = items();
  btn('Warnings').click(); assert.ok(items() < all && items() > 0); btn('Errors').click(); assert.ok(items() > 0); btn('All').click(); assert.equal(items(), all);
  assert.match(p.textContent, /Fix: Add alt text/);
  btn('Headings').click(); assert.match(p.querySelector('ul').textContent, /h1 Ah3 B/);
  btn('Copy report').click(); await new Promise(r => setTimeout(r, 5)); assert.match(clip, /^A11y Quick Check: P/);
  btn('Move').click(); assert.equal(p.style.left, '12px');
  doc.dispatchEvent(new d.window.KeyboardEvent('keydown', { key: 'Escape' })); assert.equal(doc.getElementById('a11y-qc-panel'), null); assert.equal(doc.querySelectorAll('[data-a11y-qc]').length, 0);
});
