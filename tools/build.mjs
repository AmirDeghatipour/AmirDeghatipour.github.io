#!/usr/bin/env node
/*
  Prepares the site for publishing. No installs needed (Node 18+).

      node tools/build.mjs

  It creates a folder called "dist" with the finished site, and does two jobs automatically
  so you never have to do them by hand:

   1) sitemap.xml  - built from your pages. The <lastmod> date of each page is the date of its
                     last Git commit, so it is always correct.
   2) ?v=...       - the number after style.css / config.js / main.js in every page is replaced by a short
                     code made from the file's content. When you change a file, the code changes, so
                     visitors never see an old cached copy.

  GitHub runs this for you on every push (see .github/workflows/deploy.yml).
  Your own files are never modified: only the copy in "dist" is changed.
*/
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { cpSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const DIST = join(ROOT, "dist");

/* Folders and files that are NOT part of the website */
const SKIP = new Set([".git", ".github", ".gitignore", "node_modules", "dist", "tools", "docs", "originals", "README.md"]);

rmSync(DIST, { recursive: true, force: true });
mkdirSync(DIST, { recursive: true });
for (const name of readdirSync(ROOT)) {
  if (SKIP.has(name) || name === "sitemap.xml") continue;
  cpSync(join(ROOT, name), join(DIST, name), { recursive: true });
}

/* ---------- 1) cache-busting codes ---------- */
const hashCache = new Map();
function fileHash(rel) {
  if (!hashCache.has(rel)) {
    const file = join(ROOT, rel);
    hashCache.set(rel, existsSync(file) ? createHash("sha1").update(readFileSync(file)).digest("hex").slice(0, 8) : "0");
  }
  return hashCache.get(rel);
}
const pages = readdirSync(ROOT).filter((f) => f.endsWith(".html"));
for (const page of pages) {
  const file = join(DIST, page);
  const html = readFileSync(file, "utf8").replace(
    /((?:href|src)=["'])(\/?assets\/(?:css|js)\/[^"'?]+)\?v=[^"']*(["'])/g,
    (_, start, path, end) => `${start}${path}?v=${fileHash(path.replace(/^\//, ""))}${end}`
  );
  writeFileSync(file, html);
}

/* ---------- 2) sitemap.xml ---------- */
function canonicalOf(page) {
  const m = readFileSync(join(ROOT, page), "utf8").match(/<link rel="canonical" href="([^"]+)"/);
  return m ? m[1] : null;
}
function lastCommitDate(page) {
  const today = new Date().toISOString().slice(0, 10);
  if (!existsSync(join(ROOT, ".git"))) return today;
  try {
    const out = execFileSync("git", ["log", "-1", "--format=%cs", "--", page], {
      cwd: ROOT,
      encoding: "utf8",
      stdio: ["ignore", "pipe", "ignore"]
    }).trim();
    if (out) return out;
  } catch { /* Use today's date when Git history is unavailable. */ }
  return today;
}
const entries = pages
  .filter((p) => p !== "404.html")
  .map((p) => ({ loc: canonicalOf(p), lastmod: lastCommitDate(p) }))
  .filter((e) => e.loc)
  .sort((a, b) => (a.loc.length - b.loc.length) || a.loc.localeCompare(b.loc));   // home page first
const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${entries.map((e) => `  <url><loc>${e.loc}</loc><lastmod>${e.lastmod}</lastmod></url>`).join("\n")}
</urlset>
`;
writeFileSync(join(DIST, "sitemap.xml"), xml);

console.log(`Built ${pages.length} pages into dist/ (sitemap with ${entries.length} URLs).`);
