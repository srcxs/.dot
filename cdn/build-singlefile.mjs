import { readdir, readFile, stat, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import path from "node:path";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const outputPath = path.join(root, "cdn/singlefile.html");
const siteUrl = "https://srcxs.github.io";
const assetUrl = "https://gcore.jsdelivr.net/gh/srcxs/srcxs.github.io@600bc99594c1aa4d97650b8f3cf45c3bec52f615";
const inlineScriptLimit = 100_000;

async function findHtmlFiles(directory, relativeDirectory = "") {
  const entries = await readdir(directory, { withFileTypes: true });
  const files = [];
  for (const entry of entries) {
    if (entry.name === "node_modules" || entry.name === ".git" || entry.name === "cdn") continue;
    const relativePath = path.posix.join(relativeDirectory, entry.name);
    if (entry.isDirectory()) {
      files.push(...await findHtmlFiles(path.join(directory, entry.name), relativePath));
    } else if (entry.isFile() && entry.name.endsWith(".html")) {
      files.push(relativePath);
    }
  }
  return files;
}

function getResourcePath(reference, pagePath) {
  const pageUrl = new URL(`${siteUrl}/${pagePath}`);
  const resourceUrl = new URL(reference, pageUrl);
  if (resourceUrl.origin !== siteUrl) return null;
  return `${resourceUrl.pathname.slice(1)}${resourceUrl.search}`;
}

function inlineSafe(source, closingTag) {
  const escapedTag = closingTag === "script" ? "<\\/script" : "<\\/style";
  return source.replace(new RegExp(`</${closingTag}`, "gi"), escapedTag);
}

function rewriteCssUrls(source, cssPath) {
  const cssBase = `${assetUrl}/${path.posix.dirname(cssPath)}/`;
  return source.replace(/url\((['"]?)([^'")]+)\1\)/gi, (match, quote, reference) => {
    const trimmed = reference.trim();
    if (/^(?:data:|https?:|\/\/|#)/i.test(trimmed)) return match;
    const url = trimmed.startsWith("/")
      ? `${assetUrl}${trimmed}`
      : new URL(trimmed, cssBase).href;
    return `url("${url}")`;
  });
}

async function preparePage(relativePath) {
  const pagePath = relativePath.split(path.sep).join("/");
  const isGamePage = pagePath.startsWith("main/gams/");
  let html = await readFile(path.join(root, relativePath), "utf8");

  html = await replaceAsync(html, /<link\b[^>]*>/gi, async tag => {
    const href = tag.match(/\bhref=["']([^"']+)["']/i)?.[1];
    if (!href) return tag;
    const resourcePath = getResourcePath(href, pagePath);
    if (!resourcePath || !resourcePath.startsWith("main/css/") || isGamePage) return tag;

    const localPath = resourcePath.split("?")[0];
    if (!(await fileExists(path.join(root, localPath)))) return tag;
    const css = rewriteCssUrls(await readFile(path.join(root, localPath), "utf8"), localPath);
    return `<style data-bundled-from="${localPath}">\n${inlineSafe(css, "style")}\n</style>`;
  });

  html = await replaceAsync(html, /<script\b([^>]*)>[\s\S]*?<\/script\s*>/gi, async (tag, attributes) => {
    const source = attributes.match(/\bsrc=["']([^"']+)["']/i)?.[1];
    if (!source) return tag;
    if (/^(?:https?:)?\/\//i.test(source)) {
      if (/arc\.io|googletagmanager|googlesyndication/i.test(source)) return "";
      return tag;
    }

    const resourcePath = getResourcePath(source, pagePath);
    if (!resourcePath) return tag;
    const localPath = resourcePath.split("?")[0];
    if (!(await fileExists(path.join(root, localPath)))) return tag;
    const fileSize = (await stat(path.join(root, localPath))).size;
    const canInline = !isGamePage && localPath.startsWith("main/js/") &&
      !localPath.startsWith("main/js/gams/") && fileSize <= inlineScriptLimit;
    if (canInline) {
      let script = await readFile(path.join(root, localPath), "utf8");
      script = script.replaceAll("/main/img/", `${assetUrl}/main/img/`);
      script = script.replace(
        'window.location.href = "/scramjet.html?url=" + encodeURIComponent(normalizedUrl);',
        'window.parent.singlefileNavigate("/scramjet.html?url=" + encodeURIComponent(normalizedUrl));',
      );
      script = script.replace(
        /window\.location\.assign\((["'])(\/[^"']+)\1\)/g,
        'window.parent.singlefileNavigate("$2")',
      );
      script = inlineSafe(script, "script");
      return `<script data-bundled-from="${localPath}">\n${script}\n</script>`;
    }

    const remoteSource = `${assetUrl}/${resourcePath}`;
    return tag.replace(source, remoteSource);
  });

  html = html.replace(/(\b(?:src|href|poster|data)=["'])\/main\//gi, `$1${assetUrl}/main/`);
  html = html.replace(/(\b(?:src|href|poster|data)=["'])main\//gi, `$1${assetUrl}/main/`);
  html = html.replace(/url\((['"]?)\/main\/([^'")]+)\1\)/gi, (match, quote, resource) =>
    `url("${assetUrl}/main/${resource}")`);
  html = html.replace(/(<style\b[^>]*>)([\s\S]*?)(<\/style\s*>)/gi, (match, open, css, close) =>
    `${open}${rewriteCssUrls(css, pagePath)}${close}`);
  return html;
}

async function replaceAsync(source, expression, transform) {
  const matches = [...source.matchAll(expression)];
  for (const match of matches.reverse()) {
    const replacement = await transform(match[0], ...match.slice(1));
    source = source.slice(0, match.index) + replacement +
      source.slice(match.index + match[0].length);
  }
  return source;
}

async function fileExists(filePath) {
  try {
    return (await stat(filePath)).isFile();
  } catch (error) {
    if (error.code === "ENOENT") return false;
    throw error;
  }
}

const pages = {};
for (const relativePath of (await findHtmlFiles(root)).sort()) {
  const route = `/${relativePath.split(path.sep).join("/")}`;
  if (route === "/index.html") continue;
  pages[route] = await preparePage(relativePath);
}
pages["/"] = pages["/main.html"];
pages["/index.html"] = pages["/main.html"];

const serializedPages = JSON.stringify(pages).replaceAll("<", "\\u003c");
const html = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="description" content="The .dot portal in a single HTML file.">
  <title>.dot - Single-file portal</title>
  <style>
    html, body { width: 100%; height: 100%; margin: 0; background: #081d28; }
    #page { display: block; width: 100%; height: 100%; border: 0; background: #081d28; }
    #notice { position: fixed; z-index: 2147483647; right: 8px; bottom: 8px; max-width: min(460px, calc(100vw - 32px)); padding: 8px 12px; border: 1px solid #536a74; border-radius: 8px; background: #102e3b; color: #e8f4f8; font: 12px/1.45 system-ui, sans-serif; }
    #notice a { color: #8edcff; }
  </style>
</head>
<body>
  <iframe id="page" title=".dot website"></iframe>
  <aside id="notice">Single-file portal: all site HTML is embedded; portal CSS/JavaScript is inline. Game code and media load from gcore.jsdelivr.net. HTML fetched from gcore is rendered with iframe srcdoc. Server APIs and service workers need the hosted Node app. <a href="${siteUrl}/" target="_blank" rel="noopener">Open hosted site</a></aside>
  <script id="singlefile-pages" type="application/json">${serializedPages}</script>
  <script>
    (function () {
      "use strict";
      var pages = JSON.parse(document.getElementById("singlefile-pages").textContent);
      var pageFrame = document.getElementById("page");
      var repoPrefix = "/gh/srcxs/srcxs.github.io@main/";

      function normalizeRoute(path) {
        if (path.startsWith(repoPrefix)) path = "/" + path.slice(repoPrefix.length);
        if (path === "/main/gams") path = "/main/gams/";
        if (path.endsWith("/")) path += "index.html";
        if (!path.includes(".")) path += ".html";
        if (!pages[path] && pages[path + "/index.html"]) path += "/index.html";
        return path;
      }

      function routeFromLocation() {
        return new URLSearchParams(location.search).get("page") || "/main.html";
      }

      function isGameRoute(path) {
        return path.startsWith("/main/gams/");
      }

      function setBase(html, path) {
        var base = isGameRoute(path)
          ? "${assetUrl}/" + path.slice(1, path.lastIndexOf("/") + 1)
          : "${siteUrl}/";
        var element = '<base href="' + base + '">';
        return html.replace(/<head\\b[^>]*>/i, function (head) { return head + element; });
      }

      function render(path, addHistory) {
        var route = normalizeRoute(path.split(/[?#]/, 1)[0]);
        var page = pages[route] || pages["/404.html"] || pages["/main.html"];
        if (!page) {
          pageFrame.srcdoc = "<!doctype html><title>.dot</title><p>Page not found.</p>";
          return;
        }
        if (addHistory) {
          try {
            history.pushState({}, "", "?page=" + encodeURIComponent(path));
          } catch (error) {
            console.warn("Browser history is unavailable in this embedded view.", error);
          }
        }
        pageFrame.onload = function () {
          var childDocument = pageFrame.contentDocument;
          if (!childDocument) return;
          childDocument.addEventListener("click", function (event) {
            if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
            var link = event.target.closest && event.target.closest("a[href]");
            if (!link || link.target && link.target !== "_self") return;
            var target;
            try { target = new URL(link.getAttribute("href"), childDocument.baseURI); }
            catch { return; }
            if (target.origin !== "${siteUrl}" && target.hostname !== "gcore.jsdelivr.net") return;
            var targetPath = normalizeRoute(target.pathname);
            if (!pages[targetPath]) return;
            event.preventDefault();
            render(targetPath + target.search + target.hash, true);
          }, true);
        };
        pageFrame.srcdoc = setBase(page, route);
      }

      window.singlefileNavigate = function (path) {
        var target;
        try { target = new URL(path, "${siteUrl}/"); }
        catch { return false; }
        var route = normalizeRoute(target.pathname);
        if (!pages[route]) return false;
        render(route + target.search + target.hash, true);
        return true;
      };

      window.addEventListener("popstate", function () { render(routeFromLocation(), false); });
      render(routeFromLocation(), false);
    })();
  </script>
</body>
</html>`;

await writeFile(outputPath, html.replace(/\r\n/g, "\n").replace(/[ \t]+$/gm, ""));
console.log(`Built ${path.relative(root, outputPath)} with ${Object.keys(pages).length - 1} embedded pages (${Buffer.byteLength(html)} bytes).`);
