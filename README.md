# .dot

enjoy, and give creds if you steal please.

## Run locally

```sh
npm install
npm start
```

Use Node.js 20.19 or newer.

The server listens on port `3000` by default. Set `PORT` to use another port.
`npm start` builds the Scramjet browser assets before starting the server.
The Node server also starts a Wisp backend on loopback port `4142` (override
with `WISP_PORT`) and exposes it through `/wisp/` on the app server. Its
outbound connection policy blocks loopback/private destinations and common
administrative ports. The server must support WebSocket upgrades.

Ultraviolet and Scramjet are available from the home-page browser engine
selector; Scramjet is the default, and the selection is remembered on this
device. Both engines require HTTPS in production (localhost is suitable for
local development). Rammerhead is not enabled because this repository has no
Rammerhead client or server URL configured. Vercel's serverless runtime cannot
host the Bare or Wisp WebSocket backends; deploy the Node server on a host that
supports persistent WebSocket upgrades to use the proxy engines. See the
[Scramjet documentation](https://github.com/MercuryWorkshop/scramjet/wiki) for
upstream integration and troubleshooting notes.
GitHub Pages serves the checked-in Scramjet runtime from
`main/scramjet-assets/`; rebuild it with `npm run build:scramjet` when updating
Scramjet dependencies.

GitHub Pages serves the site pages from the repository root. Shared assets,
JavaScript, stylesheets, and the game library remain under `main/`; the page
references use paths such as `/main/img/` and `/main/js/`.
Docker, Render, Replit, and Heroku-style deployments run the Node server and
include the full site. Vercel runs the HTTP handler as a serverless function;
WebSocket proxy backends are not supported there, and its function bundle
intentionally omits the large game library. GitHub Pages is static-only, so
server APIs and WebSocket proxy backends are unavailable there.

The single-file portal in [`cdn/singlefile.html`](./cdn/singlefile.html)
embeds every site HTML page plus the portal pages' first-party CSS and
JavaScript. It routes between embedded pages, while game code and media load
from gcore.jsdelivr.net. Server APIs and service-worker features still require
the Node server. `cdn/index.svg` loads the single-file portal through gcore.
gcore serves `.html` files as plain text in some contexts, so the SVG loader
fetches the bundle and sets it as an iframe `srcdoc` document for the browser
to parse as HTML. GMShelf game pages are loaded the same way, with their
relative assets based at gcore. Rebuild it with `npm run build:singlefile`.
Open `https://srcxs.github.io/cdn/index.svg` for the latest loader, or use its
immutable CDN URL:
`https://gcore.jsdelivr.net/gh/srcxs/srcxs.github.io@d441db607d89863866cb9d042c5e99f0cda7a44a/cdn/index.svg`.
The immutable bundle is available at
`https://gcore.jsdelivr.net/gh/srcxs/srcxs.github.io@8a068d4bc5e1fb691738e9fea1cc547f7a140928/cdn/singlefile.html`.

## Single-file CDN portal

`cdn/singlefile.html` embeds the main portal page, its local CSS, and directly
loaded JavaScript. Images and game assets are served from this public repository
through gcore.jsdelivr.net. Rebuild the file with `npm run build:singlefile`.
Proxy engines and other server-backed features still require the Node server.
`cdn/index.svg` fetches the single-file portal from gcore.jsdelivr.net and
renders it as HTML inside an iframe.

The images supplied for .dot are in [`main/img/`](./main/img/). The chat's
`circle.svg` and `expand.svg` are from
[arihant-jain-09/discord-clone](https://github.com/arihant-jain-09/discord-clone)
under MIT; see `main/img/chat-assets/LICENSE-MIT.txt`.
The favicon is still the upstream file and can be replaced when the .dot
favicon is available.

## Appearances and settings

The Appearances page includes eight built-in backgrounds, background dimming,
interface size, and a glass effect control. Browser defaults let you choose the
proxy engine and search provider; settings are saved locally on this device.
Website navigation does not accept `blob:` or `data:` URLs.

## Firebase chat setup

The public `.dot` chat uses Firebase Anonymous Authentication and Cloud Firestore.

1. Create a Firebase project and register a Web app.
2. Enable **Anonymous** in Authentication > Sign-in method.
3. Create a Cloud Firestore database.
4. Add the Firebase web app's `apiKey`, `authDomain`, `projectId`, and `appId` to `main/js/firebase-config.js`. These web configuration values identify the project; they are not service-account credentials.
5. Add the site host (including `localhost` for local development) to Authentication's authorized domains.
6. Publish Firestore rules like these:

```text
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /messages/{messageId} {
      allow read: if request.auth != null;
      allow create: if request.auth != null
        && request.resource.data.keys().hasAll(['displayName', 'message', 'uid', 'createdAt'])
        && request.resource.data.keys().hasOnly(['displayName', 'message', 'uid', 'createdAt'])
        && request.resource.data.displayName is string
        && request.resource.data.displayName.size() > 0
        && request.resource.data.displayName.size() <= 32
        && request.resource.data.message is string
        && request.resource.data.message.size() > 0
        && request.resource.data.message.size() <= 500
        && request.resource.data.uid == request.auth.uid
        && request.resource.data.createdAt == request.time;
      allow update, delete: if false;
    }
  }
}
```

Guest messages are public to signed-in guests. Do not use Firebase Admin/service-account credentials in browser code. AI remains disabled until a server-side provider configuration is supplied; the linked Gist is not a script and should not be embedded as one.
