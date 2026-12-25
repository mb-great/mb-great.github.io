import { readFileSync } from "node:fs";
import { join } from "node:path";

// Two plain pages, /coupons and /privacy, look like the tool pages and need no React in the browser.
// Each is one file in this folder. The first lines hold its title and description, <style> and <script>
// go to their places in shell.html. The build writes them as out/coupons.html and out/privacy.html.
const read = (name: string) => readFileSync(join(process.cwd(), "site", name + ".html"), "utf8");
const take = (s: string, tag: string) => {
  const m = new RegExp(`<${tag}[^>]*>[\\s\\S]*?</${tag}>\\n?`).exec(s);
  return m ? { all: m[0], inner: m[0].replace(new RegExp(`^<${tag}[^>]*>\\n?|</${tag}>\\n?$`, "g"), "") } : { all: "", inner: "" };
};

export function page(slug: string, fill: Record<string, string> = {}): Response {
  const src = read(slug);
  const head = (k: string) => new RegExp(`<!-- ${k}: (.*?) -->`).exec(src)?.[1] ?? "";
  const css = take(src, "style");
  const js = take(src, "script");
  const body = src.replace(/<!-- (title|desc): .*? -->\n/g, "").replace(css.all, "").replace(js.all, "").trim();
  const all: Record<string, string> = { title: head("title"), desc: head("desc"), slug, css: css.inner, script: js.all, body, ...fill };
  // the body may hold marks of its own, so it goes in first
  const html = ["body", ...Object.keys(all).filter((k) => k !== "body")].reduce((h, k) => h.split(`{{${k}}}`).join(all[k]), read("shell"));
  const left = /\{\{\w+\}\}/.exec(html);
  if (left || !all.title || !all.desc) throw new Error(`site/${slug}.html: ${left ? left[0] + " was not filled in" : "title or description is missing"}`);
  return new Response(html, { headers: { "content-type": "text/html; charset=utf-8" } });
}

export const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
