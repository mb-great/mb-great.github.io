# How the tools go live

`public/tools` is made by the tools factory, never edited by hand. `data/tools.json` lists every page with its date and a mark of its content. The sitemap is made from that list.

1. A release comes as a pull request. **Tools check / before** opens every page in Chrome, phone and laptop: errors, width, reading and reach (axe), titles, dead links, and whether the tool reacts.
2. Merge only when it is green.
3. **Tools check / after** waits until the site serves the new version and compares every page with what was checked. If a page is broken while the site is up, the tools go back to the last good state by themselves. If all is well, Bing, Yandex, Naver and Seznam are told about the new pages.
4. **Tools check / nightly** looks at the live pages once a day.

Check by hand: `node scripts/tools/pages.js --root public --data data/tools.json` (needs `playwright-core` and `axe-core`).
Take a wave back by hand: revert the merge commit of its pull request.

The file with 32 letters and digits in `public` is the IndexNow key. It is public on purpose and proves that the pings come from this site.
