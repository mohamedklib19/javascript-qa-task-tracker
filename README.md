# Content QA Task Tracker — متتبع مهام مراجعة المحتوى

A bilingual (Arabic RTL / English LTR) web app for organizing content evaluation and
quality-review tasks: AI response evaluation, video/image review, Arabic audio QC and
transcription, document review, and data/Excel work.

تطبيق ويب ثنائي اللغة لتنظيم مهام تقييم ومراجعة المحتوى بالعربية والإنجليزية.

![Arabic RTL interface](screenshots/app-arabic-rtl.png)
![English LTR interface](screenshots/app-english-ltr.png)

## Features

- Add, edit, delete, complete and reopen review tasks
- Task fields: title, type, content language, priority, status, due date, notes
- Live search plus status/type filters and four sort orders
- Dashboard statistics: total, completed, in review, overdue, completion bar
- Overdue highlighting for unfinished past-due tasks
- CSV export with UTF-8 BOM so Arabic opens correctly in Excel
- One-click Arabic ⇄ English interface switch with full RTL/LTR mirroring
- Data persisted in `localStorage` — no server, no account, works offline
- Accessible: skip link, labelled controls, visible focus, `aria-live` toasts,
  progressbar semantics, reduced-motion support, responsive down to mobile

## Run it

No build step and no dependencies. Either open `index.html` directly in a browser, or
serve the folder:

```bash
python3 -m http.server 8000
# then open http://localhost:8000
```

## Tests

Pure logic (validation, filtering, sorting, statistics, CSV generation) lives in
`js/core.js`, shared between the browser and Node's built-in test runner:

```bash
node --test tests/core.test.js
# 7 tests: validation, normalization, filtering, sorting, stats, overdue, CSV escaping
```

## Project structure

```
index.html          Page structure and accessible form controls
css/styles.css      Responsive RTL/LTR styling (CSS logical properties)
js/core.js          Pure, testable logic (no DOM)
js/app.js           UI rendering, i18n dictionary, localStorage, CSV download
tests/core.test.js  Node test suite for core.js
screenshots/        Arabic RTL and English LTR interface captures
docs/               PDF project summary
```

## Tech

HTML5, CSS3 (grid, logical properties for RTL), vanilla JavaScript (ES6, no frameworks),
`localStorage`, Blob-based CSV export, Node.js built-in test runner.
