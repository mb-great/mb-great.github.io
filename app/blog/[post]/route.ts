import { pageFrom } from "@/site/page";
import { all, find, aliasOf, body, ld, alias, catOf } from "@/site/compare";

export const dynamic = "force-static";
export const dynamicParams = false;

// One page per file in site/compare, plus a short page for each pair in the other order. The host serves x.html as /blog/x
export const generateStaticParams = () => all().flatMap((c) => [c.slug, ...(c.aliases || [])]).map((s) => ({ post: s + ".html" }));

export async function GET(_: Request, { params }: { params: Promise<{ post: string }> }) {
  const slug = (await params).post.replace(/\.html$/, "");
  const c = find(slug);
  if (c) return pageFrom(body(c), "blog/" + slug, {}, [["Blog", "blog"], [catOf(c).name, catOf(c).path]], ld(c));
  const a = aliasOf(slug);
  if (!a) throw new Error("no comparison for " + slug);
  return pageFrom(alias(a), "blog/" + slug, {}, [["Blog", "blog"]]);
}
