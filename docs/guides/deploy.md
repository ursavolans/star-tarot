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
| Environment variables | Optional: `ACCESS_PASSCODE` for an in-app passcode gate |

Attach your custom domain (for example, `https://tarot.example.com`) with automatic HTTPS enabled. Keep real custom domains, server IPs, and hosting details in your deployment platform rather than in tracked repository files ([SECURITY.md](../../SECURITY.md)).

### Optional in-app passcode gate

If you want a lightweight passcode screen that works reliably with iOS Home Screen PWAs (instead of Traefik/Dokploy HTTP Basic Auth):

1. Remove any HTTP Basic Auth entries under Dokploy **Security** so the browser does not show a native Basic Auth dialog.
2. In Dokploy **Environment**, set `ACCESS_PASSCODE=your-passcode` and redeploy (or reload the container).
3. On container startup, `deploy/access-config.sh` writes only a SHA-256 hash to `/access-config.js` (`Cache-Control: no-store`). The plaintext passcode is never stored in git or built into the bundle.
4. Once unlocked on a device, the session stays unlocked offline until `ACCESS_PASSCODE` changes or you tap **Lock app** in the Console.

> This gate is a convenience screen for personal static deployments, not server-side authentication. If you need strict server-side access control, place a cookie-based proxy such as Cloudflare Access or Tinyauth in front of the container.

## 3. Verifying on iOS Safari

1. Open the deployed `https://` URL in Safari on iPhone.
2. Tap **Share → Add to Home Screen** to install as a standalone PWA (`FR-06.8`).
3. Open the installed app, enable Airplane Mode, and confirm Desk, Echo, Atlas, and all 78 Waite–Smith 1909 cards load offline (`Q-01`).
4. Optional: select another built-in deck (`dodal-1701` or `petit-lenormand-1895`) while online once so it caches for offline use (`TS-04`).
