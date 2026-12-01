import createServer from '@tomphttp/bare-server-node';
import http from 'http';
import nodeStatic from 'node-static';
const port = process.env.PORT || 3000;

const bare =  createServer('/bare/');
const serve = new nodeStatic.Server('main/');
const servePages = new nodeStatic.Server('./');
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
  '/settings.html',
  '/style.html',
  '/t.html'
]);
const server = http.createServer();

server.on('request', (req, res) => {
  if (bare.shouldRoute(req)) {
    bare.routeRequest(req, res);
  } else {
    const pathname = new URL(req.url, 'http://localhost').pathname;
    if (rootPages.has(pathname) || pathname.startsWith('/main/')) {
      servePages.serve(req, res);
    } else {
      serve.serve(req, res);
    }
  }
});

server.on('upgrade', (req, socket, head) => {
  if (bare.shouldRoute(req, socket, head)) {
    bare.routeUpgrade(req, socket, head);
  }else{
    socket.end();
  }
});

server.listen({
  port: port,
});

console.log(`Listening on http://localhost:${port}`)
