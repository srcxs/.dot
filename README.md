# .dot

.dot is made to be the best.

## Run locally

```sh
npm install
npm start
```

The server listens on port `8080` by default. Set `PORT` to use another port.

## Appwrite chat setup

The chat uses the public Appwrite Web SDK configuration in `main/js/appwrite-config.js`; it does not use an API key. In the configured Appwrite project:

1. Add a Web platform for the host serving `.dot` (for local development, add `localhost`).
2. Enable anonymous authentication.
3. Create database `dot-chat` and table `messages`.
4. Add required string columns `displayName` (maximum 32 characters) and `message` (maximum 500 characters).
5. Grant the `users` role read and create permissions on the table, with row security enabled. The client grants each message read access to `users`; leave update and delete disabled.

The `users` role includes Appwrite anonymous-session users. Guest messages are visible to other guests. If the database or table IDs differ, update `databaseId` and `tableId` in `main/js/appwrite-config.js`. Never put an Appwrite API key in browser code or a public Gist.
