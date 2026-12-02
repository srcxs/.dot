import { readFile, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import path from "node:path";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const outputPath = path.join(root, "cdn/singlefile.html");
const siteUrl = "https://srcxs.github.io";
const assetUrl = "https://raw.githubusercontent.com/srcxs/srcxs.github.io/main";
const styleFiles = new Map([
  ["/main/css/style.css", "main/css/style.css"],
  ["/main/css/nav.css", "main/css/nav.css"],
  ["/main/css/launcher.css", "main/css/launcher.css"],
]);
const scriptFiles = new Map([
  ["/main/js/all.js", "main/js/all.js"],
  ["/main/js/preferences.js", "main/js/preferences.js"],
  ["/main/js/ub/nav.js", "main/js/ub/nav.js"],
  ["/main/js/launchpad.js", "main/js/launchpad.js"],
  ["/main/js/go.js", "main/js/go.js"],
  ["/main/uv/uv.bundle.js", "main/uv/uv.bundle.js"],
  ["/main/uv/uv.config.js", "main/uv/uv.config.js"],
]);

function inlineSafe(source, closingTag) {
  const escapedTag = closingTag === "script" ? "<\\/script" : "<\\/style";
  return source.replace(new RegExp(`</${closingTag}`, "gi"), escapedTag);
}

async function replaceInOrder(source, expression, transform) {
  const matches = [...source.matchAll(expression)];
  for (const match of matches.reverse()) {
    source = source.slice(0, match.index) + await transform(match[0]) +
      source.slice(match.index + match[0].length);
  }
  return source;
}

let html = await readFile(path.join(root, "main.html"), "utf8");

for (const [link, file] of styleFiles) {
  const expression = new RegExp(`<link\\b(?=[^>]*href=["']${link.replaceAll("/", "\\/")}["'])[^>]*>`, "gi");
  html = await replaceInOrder(html, expression, async tag => {
    let css = await readFile(path.join(root, file), "utf8");
    css = css.replaceAll("/main/img/", `${assetUrl}/main/img/`);
    return `<style data-bundled-from="${file}">\n${inlineSafe(css, "style")}\n</style>`;
  });
}

html = await replaceInOrder(html, /<script\b([^>]*)>[\s\S]*?<\/script\s*>/gi, async tag => {
  const sourceAttribute = tag.match(/\bsrc=["']([^"']+)["']/i);
  if (!sourceAttribute) {
    if (/window\.dataLayer|adsbygoogle/.test(tag)) return "";
    return tag;
  }

  const sourceUrl = sourceAttribute[1];
  if (/^(?:https?:)?\/\//i.test(sourceUrl)) return "";
  const sourcePath = new URL(sourceUrl, "https://bundle.invalid").pathname;
  const file = scriptFiles.get(sourcePath);
  if (!file) throw new Error(`No single-file bundle source is configured for ${sourceUrl}.`);

  let script = await readFile(path.join(root, file), "utf8");
  script = script.replaceAll("/main/img/", `${assetUrl}/main/img/`);
  return `<script data-bundled-from="${file}">\n${inlineSafe(script, "script")}\n</script>`;
});

html = html.replace(/<link\b[^>]*>/gi, tag => {
  const href = tag.match(/\bhref=["']([^"']+)["']/i)?.[1];
  if (!href) return "";
  if (href === "/main/favicon.ico") {
    return tag.replace(href, `${assetUrl}/main/favicon.ico`);
  }
  return "";
});

html = html.replace(/<ins\b[^>]*class=["'][^"']*adsbygoogle[^"']*["'][^>]*>[\s\S]*?<\/ins\s*>/gi, "");
html = html.replace(/(<(?:img|source)\b[^>]*\bsrc=["'])\/main\/(img\/[^"']+|favicon\.ico)/gi, `$1${assetUrl}/main/$2`);
html = html.replace(/(<a\b[^>]*\bhref=["'])\/(?!\/)([^"']*)/gi, `$1${siteUrl}/$2`);

const notice = `<aside class="cdn-copy-note" role="note">This single-file portal embeds the page HTML, CSS, and JavaScript. Images load from raw.githubusercontent.com. Proxy engines and other server-backed features require the Node server and are not available from this static CDN copy. <a href="${siteUrl}/" target="_blank" rel="noopener">Open the hosted site</a></aside>`;
html = html.replace("<body>", `<body>\n${notice}`);
html = html.replace("</head>", `<style>.cdn-copy-note{position:relative;z-index:20;padding:9px 14px;background:#102e3b;color:#e8f4f8;font:13px/1.5 system-ui,sans-serif;text-align:center}.cdn-copy-note a{color:#8edcff}</style>\n</head>`);
html = html.replace("<title>.dot</title>", "<title>.dot - Single-file CDN Portal</title>");

if (/<(?:script|link)\b[^>]+(?:src|href)=["']\/main\//i.test(html)) {
  throw new Error("The generated page still contains a local JavaScript, CSS, or asset reference.");
}

html = html.replace(/\r\n/g, "\n").replace(/[ \t]+$/gm, "");
await writeFile(outputPath, html);
console.log(`Built ${path.relative(root, outputPath)} (${Buffer.byteLength(html)} bytes).`);
