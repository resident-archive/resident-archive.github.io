# residentarchive.com

The website of [Resident Archive](https://github.com/resident-archive/core): React + Vite, prerendered to one static HTML file per page and served by GitHub Pages.

```
npm install
npm run dev        # http://localhost:5173, from the committed data
npm test
npm run build      # dist/: every page as HTML, sitemap.xml, llms.txt
npm run preview    # serve dist/ on http://localhost:4173
```

Pages: `/` (live totals and the last track found) and `/2006/` to `/2020/` (year recaps), plus `404.html`.

Data:
- `src/data/years/*.json`: year recaps, written by core's `make year-pages` (reads DynamoDB). Commit them, then push.
- Live totals come from `ra-stats.json` on S3: fetched at build time for the HTML, then again in the browser. `src/data/stats.json` is the fallback snapshot.

Pushing to master builds and deploys (`.github/workflows/pages.yml`); a daily run refreshes the totals baked into the HTML.
