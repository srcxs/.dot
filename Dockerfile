FROM node:20.19.0-bookworm-slim AS build

WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci

COPY . .
RUN npm run build:scramjet

FROM node:20.19.0-bookworm-slim AS runtime
ENV NODE_ENV=production
WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci --omit=dev
COPY . .
COPY --from=build /app/main/scramjet-assets ./main/scramjet-assets

EXPOSE 3000

CMD ["node", "index.js"]
