// The /hire links have been shared with people, so these paths must always exist and never redirect.
const test = require("node:test");
const assert = require("node:assert");
const fs = require("node:fs");
const path = require("node:path");
const root = path.join(__dirname, "..", "..", "..");
const read = (f) => (fs.existsSync(path.join(root, f)) ? fs.readFileSync(path.join(root, f), "utf8") : "");

test("/hire and every /hire/* page are served by their own routes", () => {
  assert.ok(fs.existsSync(path.join(root, "app/hire.html/route.ts")), "app/hire.html/route.ts is missing");
  assert.ok(fs.existsSync(path.join(root, "app/hire/[service]/route.ts")), "app/hire/[service]/route.ts is missing");
  assert.ok(fs.existsSync(path.join(root, "site/hire.html")), "site/hire.html is missing");
  const list = JSON.parse(read("site/hire.json"));
  const slugs = [...list.services.map((s) => s.slug), ...list.regions.map((r) => "remote-developer-" + r.slug)];
  assert.ok(slugs.length >= 14, "fewer hire pages than before");
  for (const s of slugs) assert.ok(fs.existsSync(path.join(root, "site/hire", s + ".html")), "site/hire/" + s + ".html is missing");
});

test("no host config redirects or rewrites /hire away", () => {
  for (const f of ["vercel.json", "netlify.toml", "public/_redirects", "next.config.js", "next.config.mjs", "next.config.ts"]) {
    const s = read(f);
    const bad = s.split("\n").filter((l) => /["'\s]\/hire(\/|["'\s]|$)/.test(l) && /redirect|source|from|destination/i.test(l));
    assert.deepStrictEqual(bad, [], f + " touches /hire: " + bad.join(" | "));
  }
});
