# Deploying Star Tarot

Star Tarot is a local-first static PWA (`TS-02`, `TS-03`). It requires **no database**, **no backend API**, and **no runtime secrets**.

## Requirements

- **Docker** (or any static host such as Cloudflare Pages or GitHub Pages).
- **HTTPS** (required by mobile browsers and iOS Safari for Service Worker offline caching and `navigator.storage.persist()`).

## 1. Building the Docker image

From the repository root:

```sh
docker build -t star-tarot .
docker run --rm -p 3000:3000 star-tarot
```

- Listening port inside the container: `3000`
- Health check endpoint: `GET /healthz` (`200 ok`, `Cache-Control: no-store`)
- Caching policy (`deploy/nginx.conf`):
  - `index.html`, `sw.js`, `registerSW.js`, `manifest.webmanifest` use `Cache-Control: no-cache` so PWA updates apply cleanly;
  - `/assets/*` and `/decks/*` use `Cache-Control: public, max-age=31536000, immutable`.

## 2. Example: deploying on Dokploy

Create an Application pointed at this repository with these settings:

| Setting | Value |
| --- | --- |
| Build type | Dockerfile |
| Build path | `/` |
| Docker file | `Dockerfile` |
| Docker context path | `.` |
| Watch paths | `apps/**`, `packages/**`, `deploy/**`, `Dockerfile`, `package.json`, `bun.lock` |
| Port | `3000` |
| Health check | `/healthz` |
| Environment variables | None required |

Attach your custom domain (for example, `https://tarot.example.com`) with automatic HTTPS enabled. Keep real custom domains, server IPs, and hosting details in your deployment platform rather than in tracked repository files ([SECURITY.md](../../SECURITY.md)).

## 3. Verifying on iOS Safari

1. Open the deployed `https://` URL in Safari on iPhone.
2. Tap **Share → Add to Home Screen** to install as a standalone PWA (`FR-06.8`).
3. Open the installed app, enable Airplane Mode, and confirm Desk, Echo, Atlas, and all 78 Waite–Smith 1909 cards load offline (`Q-01`).
4. Optional: select another built-in deck (`dodal-1701` or `petit-lenormand-1895`) while online once so it caches for offline use (`TS-04`).
