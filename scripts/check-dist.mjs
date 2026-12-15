// Post-build check for GitHub Pages: the site is served under a sub-path (astro `base`),
// so every root-absolute link or asset in the built HTML/CSS must start with that path and
// point at a file that exists in dist. Run after `astro build`: node scripts/check-dist.mjs [dist]
import { readFileSync, readdirSync, existsSync, statSync } from "node:fs";
import { join, extname } from "node:path";

const DIST = process.argv[2] ?? "dist";
const BASE = (process.env.SITE_BASE ?? "/portfolio").replace(/\/$/, "");

function walk(dir) {
  return readdirSync(dir).flatMap((name) => {
    const p = join(dir, name);
    return statSync(p).isDirectory() ? walk(p) : [p];
  });
}

const problems = [];
if (!existsSync(join(DIST, "index.html"))) problems.push("index.html is missing");
if (!existsSync(join(DIST, "404.html"))) problems.push("404.html is missing (Pages serves it for unknown paths)");

const attr = /(?:href|src|poster|data-src)=["']([^"'#?]+)/g;
const cssUrl = /url\(["']?([^)"'#?]+)/g;
const isLocalRoot = (u) => u.startsWith("/") && !u.startsWith("//");

function targetExists(url) {
  const t = join(DIST, url.slice(BASE.length).replace(/^\//, ""));
  if (existsSync(t)) return !statSync(t).isDirectory() || existsSync(join(t, "index.html"));
  return existsSync(t + ".html");
}

let checked = 0;
for (const file of walk(DIST).filter((f) => [".html", ".css"].includes(extname(f)))) {
  const text = readFileSync(file, "utf8");
  for (const re of [attr, cssUrl]) {
    for (const m of text.matchAll(re)) {
      const url = m[1];
      if (!isLocalRoot(url)) continue;
      checked++;
      if (url !== BASE && !url.startsWith(BASE + "/")) problems.push(`${file}: "${url}" is not under ${BASE}/`);
      else if (!targetExists(url)) problems.push(`${file}: "${url}" does not exist in ${DIST}`);
    }
  }
}

if (problems.length) {
  console.error(`check-dist: ${problems.length} problem(s)\n` + [...new Set(problems)].map((p) => " - " + p).join("\n"));
  process.exit(1);
}
console.log(`check-dist: ok (${checked} root-absolute references, all under ${BASE}/ and present)`);
