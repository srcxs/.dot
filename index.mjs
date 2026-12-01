import createServer from '@tomphttp/bare-server-node';
import http from 'http';
import nodeStatic from 'node-static';
import httpProxy from 'http-proxy';
const port = Number(process.env.PORT || 3000);
const wispPort = Number(process.env.WISP_PORT || 4142);

if (!Number.isInteger(port) || port < 1 || port > 65535) {
  throw new TypeError('PORT must be a valid TCP port.');
}

if (!Number.isInteger(wispPort) || wispPort < 1 || wispPort > 65535) {
  throw new TypeError('WISP_PORT must be a valid TCP port.');
}

if (process.env.VERCEL !== '1' && port === wispPort) {
  throw new TypeError('PORT and WISP_PORT must use different ports.');
}

const bare = createServer('/bare/');
const serve = new nodeStatic.Server('main/');
const servePages = new nodeStatic.Server('./');
const serveScramjetAssets = new nodeStatic.Server('main/scramjet-assets/');
const wispProxy = httpProxy.createProxyServer({
  target: `ws://127.0.0.1:${wispPort}`,
  ws: true,
});
let wispServer;
const rootPages = new Set([
  '/',
  '/index.html',
  '/404.html',
  '/main.html',
  '/apps.html',
  '/chat.html',
  '/clock.html',
  '/gams.html',
  '/go.html',
  '/p.html',
  '/scramjet.html',
  '/sw.js',
  '/scramjet-sw.js',
  '/settings.html',
  '/style.html',
  '/t.html'
]);
const server = http.createServer();

wispProxy.on('error', (error, req, socket) => {
  console.error('Wisp WebSocket proxy failed.', error);
  if (socket && !socket.destroyed) socket.end();
});

server.on('request', (req, res) => {
  if (bare.shouldRoute(req)) {
    bare.routeRequest(req, res);
  } else {
    const pathname = new URL(req.url, 'http://localhost').pathname;
    if (pathname.startsWith('/scramjet/') || pathname.startsWith('/controller/')) {
      const assetPath = pathname.slice(1);
      if (assetPath.endsWith('/') || assetPath.split('/').includes('..')) {
        res.writeHead(400);
        res.end('Invalid asset path');
        return;
      }
      serveScramjetAssets.servePath(assetPath, 200, {}, req, res, (status, headers) => {
        if (status >= 400 && !res.headersSent) {
          res.writeHead(status, headers);
          res.end();
        }
      });
    } else if (rootPages.has(pathname) || pathname.startsWith('/main/')) {
      servePages.serve(req, res);
    } else {
      serve.serve(req, res);
    }
  }
});

server.on('upgrade', (req, socket, head) => {
  const pathname = new URL(req.url, 'http://localhost').pathname;
  if (pathname.startsWith('/wisp/')) {
    if (wispServer) wispProxy.ws(req, socket, head);
    else socket.end('HTTP/1.1 503 Service Unavailable\r\n\r\n');
  } else if (bare.shouldRoute(req, socket, head)) {
    bare.routeUpgrade(req, socket, head);
  } else {
    socket.end();
  }
});

if (process.env.VERCEL !== '1') {
  const { EpoxyServer } = await import('epoxy-server-node');
  wispServer = new EpoxyServer({
    host: '127.0.0.1',
    port: wispPort,
    prefix: '/wisp',
    logLevel: 'warn',
    allowLoopback: false,
    allowNonGlobal: false,
    blockPorts: [22, 23, 25, 53, 445, 3389, 5432, 6379, 11211],
  });
  await wispServer.listen();
}

server.listen({ port }, () => {
  console.log(`Listening on http://localhost:${port}`);
});
