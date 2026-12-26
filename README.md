# A11y Quick Check

A free bookmarklet that checks any web page for common accessibility problems in one click. It outlines each problem on the page and lists them in a small panel, so you can fix them before real users run into them.

**Live demo and install:** https://itsmefaijas.github.io/a11y-quick-check/

## What it checks

- **Errors:** images without `alt`, form fields without a label (a placeholder is not a label), links and buttons without a readable name, low text contrast (WCAG AA 4.5:1, or 3:1 for large text), duplicate `id`s, missing page `lang` or `<title>`
- **Warnings:** heading levels that skip (h2 → h4), no `<h1>`, iframes without a `title`

Errors are outlined in red and warnings in orange. Click a problem in the panel to scroll to it. Run the bookmarklet again to clear everything. Nothing leaves the page.

## Install

1. Open the demo page and drag the **A11y check** button to your bookmarks bar.
2. Visit any site and click the bookmark.

On a phone, copy the code with "Copy bookmarklet code", save any page as a bookmark, then edit it and paste the code as the address.

## Use it in your own code

```js
const A11yQuick = require('./a11y.js');
const problems = A11yQuick.run({ document, silent: true }); // [{ kind, msg, tag }]
```

## Limits

A quick check catches common mistakes only. It cannot tell you whether alt text is meaningful, or how the page works with a keyboard and a screen reader, so test those too. Contrast is skipped for text over background images.

## Development

`npm install` then `npm test` (tests run in jsdom).

## License

MIT © Faijas Thacharakkal
