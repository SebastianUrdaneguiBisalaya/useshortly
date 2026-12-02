<h3 align="center">The link shortener you host yourself.</h3>

Open source, self-hosted alternative to Bitly: a URL shortener you run on your own infrastructure and fully control.

## Table of contents

- [Table of contents](#table-of-contents)
- [Description](#description)
- [Stack](#stack)
- [Repository layout](#repository-layout)
- [Start project in development](#start-project-in-development)
  - [Backend](#backend)
    - [Requirements](#requirements)
    - [1. Get a Redis URL](#1-get-a-redis-url)
    - [2. Create your `.env`](#2-create-your-env)
    - [3. Create the database](#3-create-the-database)
    - [4. Run the API](#4-run-the-api)
    - [Alternative: everything in Docker with hot reload](#alternative-everything-in-docker-with-hot-reload)
  - [Frontend Web](#frontend-web)
    - [Google sign-in: Google Cloud Console setup](#google-sign-in-google-cloud-console-setup)
  - [MCP](#mcp)
- [Backend reference](#backend-reference)
  - [Environment variables](#environment-variables)
  - [Limits and lifetimes](#limits-and-lifetimes)
  - [Visitor pages](#visitor-pages)
  - [Database: local and Turso sync](#database-local-and-turso-sync)
  - [Concurrency and scaling](#concurrency-and-scaling)
  - [GeoIP](#geoip)
  - [Reverse proxy and `TRUST_PROXY`](#reverse-proxy-and-trust_proxy)
  - [MCP access](#mcp-access)
- [Start project in production](#start-project-in-production)
  - [Backend](#backend-1)
    - [What you need](#what-you-need)
    - [1. Configure `.env`](#1-configure-env)
    - [2. Deploy](#2-deploy)
    - [3. GeoIP](#3-geoip)
    - [4. Reverse proxy (nginx)](#4-reverse-proxy-nginx)
  - [Frontend Web](#frontend-web-1)
  - [MCP](#mcp-1)
- [Contributing](#contributing)

## Description

useshortly turns long URLs into short links (`https://go.example.com/aB3xY9z`) that you host yourself. Your
data stays in a SQLite file you own, optionally replicated to Turso Cloud.

What it does:

- **Short links** with random 7-character codes or **custom aliases**.
- **Expiration** by date and/or maximum number of clicks.
- **Click analytics**: time, referrer, country, device.
- **Password-protected links** with a customizable unlock page.
- **QR codes** per link.
- **Custom domains** per organization, verified with a DNS TXT record.
- **Accounts and organizations**: email + password (with email code verification) or Google sign-in, multiple
  members per organization.
- **API keys** (`read` / `write` scopes) and an **MCP server**, so scripts and AI assistants (Claude, Cursor, …)
  can manage links.

A visit to `GET /{code}` answers **302** (not 301), so every click reaches your server and can be counted.
Link preview bots (Slack, LinkedIn, WhatsApp…) are redirected without counting. A link with **max clicks**
answers a short page with a **Continue** button that posts to `POST /{code}/go`: only that post uses a click, so
mail scanners that open links with a browser's user agent (but do not submit forms) cannot use it up first.

## Stack

| Part | Technology |
| --- | --- |
| **Backend** (`/`, `cmd/api`, `internal`) | Go 1.26 · `gorilla/mux` (router) · SQLite through `tursogo` (optional Turso Cloud sync) · Redis (`go-redis`) · JWT (`golang-jwt`) · argon2id password hashing · Resend (email) · Google ID-token verification · DB-IP City Lite GeoIP (`geoip2-golang`) · `go-chi/httprate` (rate limits) · `godotenv` · OpenAPI 3.1 via `swag` · tests with `testify` |
| **Web app** (`apps/web`) | React 19 · React Router 8 (SSR) · Vite · Tailwind CSS 4 · TanStack Query and Table · Zustand · react-hook-form + Zod · Tiptap · Recharts · i18next · Axios + Orval (client generated from the OpenAPI spec) · Biome |
| **MCP server** (`apps/mcp`) | Node.js 24 · TypeScript · Hono · Better Auth (OAuth 2.1, CIMD) · MCP SDK · Kysely · SQLite (Turso / better-sqlite3) · Vitest |
| **Desktop app** (`apps/desktop`) | Electron · TypeScript (early scaffold) |
| **Landing site** (`apps/www`) | Next.js 16 · React 19 · Tailwind CSS 4 · GSAP · Recharts (mockups built from the `apps/web` components) |
| **Infrastructure** | Docker / Docker Compose · Redis · plain-SQL migrations applied with the `sqlite3` CLI |

## Repository layout

```
cmd/api/           Backend entry point (wires config, adapters and services)
internal/domain/   Business rules and ports (link, user, org, apikey, analytics, domain, ...)
internal/adapter/  HTTP, SQLite, Redis, JWT, GeoIP, email... implementations of those ports
migrations/        Versioned SQL migrations
apps/web/          Web dashboard
apps/mcp/          MCP server (has its own detailed README)
apps/desktop/      Desktop app (scaffold)
apps/www/          Landing site
```

The apps under `apps/` form one pnpm workspace with a single `pnpm-lock.yaml` and `biome.json` at the root.
From the root, `pnpm install` installs every app and these scripts run across all of them:

```sh
pnpm install        # every app, one lockfile
pnpm dev            # every app's dev server in parallel
pnpm build
pnpm test           # apps that have tests
pnpm typecheck
pnpm lint           # biome check apps
pnpm format         # biome format --write apps
pnpm --filter web dev   # one app only (web, www, desktop, @useshortly/mcp)
```

Running `pnpm <script>` inside an app folder still works on that app alone.

## Start project in development

### Backend

#### Requirements

| Tool | Why |
| --- | --- |
| Go 1.26+ | Builds and runs the API |
| A Redis database | The API refuses to start without it. Use [Upstash](https://upstash.com) (free tier) or a local Redis |
| `sqlite3` CLI and `make` | Apply the SQL migrations (`make migrate-up`) |
| `openssl` | Generates secrets (any random 32+ character string works) |

#### 1. Get a Redis URL

Redis stores one-time email codes, the link lookup cache and the password-attempt counters. Nothing in it needs
to survive a restart.

- **Upstash (recommended):** create a Redis database and copy its TLS URL, which looks like
  `rediss://default:<password>@<endpoint>.upstash.io:6379` (note the double `s`: TLS).
- **Local alternative:** `docker run -d --name useshortly-redis -p 6379:6379 redis:7` and use
  `redis://localhost:6379`.

#### 2. Create your `.env`

From the repository root. The `Makefile` reads `.env`, so create it before running any `make` target.

```sh
cp .env.example .env
```

Edit `.env` and set at least these values (everything else has a working default for development):

```sh
REDIS_URL=<the URL from step 1>
JWT_SECRET=<output of: openssl rand -base64 32>
OTP_SECRET=<another one: openssl rand -base64 32>
```

Leave `RESEND_API_KEY` empty: in development the API **prints emails in its log** instead of sending them, so
the 6-digit sign-up code appears in your terminal. All variables are described in
[Environment variables](#environment-variables).

#### 3. Create the database

```sh
make migrate-up
```

This creates `useshortly.db` in the repository root (`DATABASE_PATH`) and applies every file in `migrations/`.
Each migration runs once and is recorded in the `schema_migrations` table, so the command is safe to repeat; run
it again after pulling new migrations.

No container is needed for this step: `make migrate-up` runs on your machine with the `sqlite3` CLI and writes the
file directly. Where the file lives depends on how you run the API:

| How you run it | Database file | Migrations |
|----------------|---------------|------------|
| `make run` (no Docker) | `./useshortly.db` (`DATABASE_PATH` in `.env`) | You run `make migrate-up` |
| `./scripts/deploy.dev.sh` | `./data/useshortly.db`, mounted in the container | The script runs `make migrate-up DATABASE_PATH=data/useshortly.db` |
| `./scripts/deploy.prod.sh` | `data` Docker volume, `/data/useshortly.db` | The script applies them from a throwaway container |

The `.env` `DATABASE_PATH` only affects `make` and `make run` on the host; inside Docker, `docker-compose*.yml`
sets its own path. To migrate the Docker dev database by hand: `make migrate-up DATABASE_PATH=data/useshortly.db`.

#### 4. Run the API

```sh
make run
```

The API listens on `http://localhost:8080`. Check it:

```sh
curl -s localhost:8080/health      # OK
```

Other useful targets: `make test` (unit tests, no database or Redis needed) and `make openapi` (regenerates
`api/openapi/swagger.json`; needs `swag`: `go install github.com/swaggo/swag/v2/cmd/swag@latest`).

#### Alternative: everything in Docker with hot reload

If you prefer not to install Go, one script does it all: it creates the database in `./data`, removes the
previous containers, orphans and dev volumes, drops dangling images, and starts the API with
[air](https://github.com/air-verse/air) (rebuilds on save). It also starts the MCP server if `apps/mcp/.env`
exists. It still needs `make` and the `sqlite3` CLI on the host for the migrations, and a Redis URL that works
from inside a container (an Upstash URL does; `localhost` does not).

```sh
./scripts/deploy.dev.sh
```

Your data in `./data` is kept between runs.

### Frontend Web

Requires Node.js 24 and pnpm 12.15.0 (`npm install -g pnpm@12.15.0`), and the [backend](#backend) running on
port 8080.

```sh
cd apps/web
cp .env.example .env
pnpm install
pnpm dev
```

Open `http://localhost:5173`. The backend has no CORS: in development Vite forwards `/api` to
`VITE_API_PROXY_TARGET` (default `http://localhost:8080`), so leave `VITE_API_URL` empty.

With `VITE_API_URL` empty, `/api/v1` is a **relative** path, so the browser calls it on **its own origin**
(`localhost:5173` in development, the web host in production), never on the backend's origin directly. In
development Vite is the one listening on that origin, and it is also the proxy: it catches `/api` and forwards
it to `VITE_API_PROXY_TARGET`. In production nginx plays the same role (see
[Reverse proxy (nginx)](#4-reverse-proxy-nginx) for the web host). This is required because the backend has no
CORS (it would reject a request whose origin differs from its own) and because session cookies are scoped to a
domain: the web app and the API must look, to the browser, like the **same site**.

| Variable | Purpose |
| --- | --- |
| `VITE_API_URL` | Base URL of the backend. Empty = same origin (development proxy, or a reverse proxy in production). |
| `VITE_API_PROXY_TARGET` | Where Vite forwards `/api` in development. |
| `VITE_GOOGLE_CLIENT_ID` | Google OAuth client id for "Continue with Google". Same value as the backend `GOOGLE_CLIENT_ID`. Empty hides the button. |
| `VITE_GOOGLE_DESKTOP_CLIENT_ID` | "Desktop app" Google OAuth client id, used instead inside the desktop app. Same value as the backend `GOOGLE_DESKTOP_CLIENT_ID`. Empty hides the button there. |

To sign up, use the form: the confirmation code is printed in the **API's terminal log** (see step 2).

#### Google sign-in: Google Cloud Console setup

The web app uses Google Identity Services' **popup** flow (`GOOGLE_REDIRECT_URI=postmessage`): the button runs
entirely in the browser and never redirects to a callback URL, so there is no "redirect URI" to register.
What Google checks instead is the page's **origin** (scheme + host + port). In the
[Google Cloud Console](https://console.cloud.google.com/apis/credentials), on your OAuth 2.0 **Web application**
client, add every origin the button will run from under **Authorized JavaScript origins**:

| Environment | Origin to add |
| --- | --- |
| Development | `http://localhost:5173` (web dev server; `http://localhost:4173` too if you test `pnpm preview`) |
| Production | `https://app.example.com` (your real web host, **no port**: 443 is implicit with `https://`) |

Use the same client id for `VITE_GOOGLE_CLIENT_ID` (web) and `GOOGLE_CLIENT_ID`/`GOOGLE_CLIENT_SECRET` (backend,
[Environment variables](#environment-variables)) in each environment. Leave `GOOGLE_REDIRECT_URI` at its default
(`postmessage`) in both.

The **desktop app** cannot use that popup: Google refuses sign-in inside embedded browsers like Electron's. It opens
Google in the system browser instead and receives the code on a temporary loopback redirect
(`http://127.0.0.1:<random port>`, with PKCE), as [RFC 8252](https://www.rfc-editor.org/rfc/rfc8252) describes. That
needs a second OAuth client of type **Desktop app** (it accepts any loopback port, so there is nothing to register):
set its id and secret as `GOOGLE_DESKTOP_CLIENT_ID`/`GOOGLE_DESKTOP_CLIENT_SECRET` on the backend, and the same id as
`VITE_GOOGLE_DESKTOP_CLIENT_ID` on the web app. The backend only
accepts loopback redirect URIs for it and checks the id token against the client that issued the code.

Other scripts: `pnpm typecheck`, `pnpm lint`, `pnpm format`, and `pnpm api:generate` (regenerates the API client
from `api/openapi/swagger.json` after running `make openapi`).

In Docker with hot reload instead: `./apps/web/scripts/docker-dev.sh` (it reaches the API on the host through
`host.docker.internal:8080`; override with `VITE_API_PROXY_TARGET`).

The landing site (`apps/www`) is a Next.js app: `pnpm install && pnpm --filter www dev`
(`http://localhost:3000`).

### MCP

The MCP server lets AI assistants use your account through OAuth 2.1. It is a separate Node service that needs
the backend running. Full walkthrough, with every step and troubleshooting: [`apps/mcp/README.md`](./apps/mcp/README.md).
In short:

```sh
cd apps/mcp
pnpm install
pnpm keygen          # prints MCP_SIGNING_KEY and AUTH_SECRET (for apps/mcp/.env) and MCP_PUBLIC_KEY (for the root .env)
cp .env.example .env # paste MCP_SIGNING_KEY and AUTH_SECRET
```

Put `MCP_PUBLIC_KEY` in the backend's `.env` and **restart the backend**, then:

```sh
pnpm dev             # http://localhost:4001
curl -s localhost:4001/health
```

## Backend reference

Everything to know before relying on the API. Values come from the code and are the defaults.

### Environment variables

Configuration is read from the environment (a `.env` file is loaded only for local development). The API
**fails to start** with a clear message if a required value is missing or invalid.

| Variable | Default | Required | Description |
| --- | --- | --- | --- |
| `ENVIRONMENT` | `development` | no | `production` makes `RESEND_API_KEY` mandatory. The production compose file forces it. |
| `PORT` | `8080` | no | HTTP port. |
| `DATABASE_PATH` | `useshortly.db` | no | Local SQLite file. The compose files override it (`/data/useshortly.db`, `/app/data/useshortly.db`). |
| `TURSO_DATABASE_URL` | empty | no | Turso Cloud database URL. Empty = local only. See [Database](#database-local-and-turso-sync). |
| `TURSO_AUTH_TOKEN` | empty | with the URL | Turso token. Mandatory when `TURSO_DATABASE_URL` is set. |
| `SYNC_INTERVAL` | `30s` | no | How often the local file is pulled from / pushed to Turso. Go duration, > 0. |
| `REDIS_URL` | empty | **yes** | e.g. `redis://localhost:6379`. |
| `JWT_SECRET` | empty | **yes** | At least 32 characters. Signs access tokens (and derives the custom-domain verification value). Changing it signs everyone out. |
| `JWT_TTL` | `24h` | no | Lifetime of the access token. |
| `REFRESH_TTL` | `720h` (30 days) | no | Lifetime of the refresh token (the session). |
| `OTP_SECRET` | empty | **yes** | At least 32 characters. Protects the one-time email codes. |
| `APP_URL` | `http://localhost:8080` | no | Public URL short links are served from. Also used in emails and QR codes. With `https://`, session cookies are marked `Secure`. |
| `LINK_CACHE_TTL` | `5m` | no | How long a redirect lookup stays cached in Redis. |
| `RESEND_API_KEY` | empty | **in production** | [Resend](https://resend.com) key. Empty = emails are only logged. |
| `MAIL_FROM` | empty | with `RESEND_API_KEY` | Sender address on a domain verified in Resend. |
| `GOOGLE_CLIENT_ID` | empty | no | Enables Google sign-in. Must be set together with `GOOGLE_CLIENT_SECRET`. |
| `GOOGLE_CLIENT_SECRET` | empty | with the ID | Google OAuth client secret. |
| `GOOGLE_REDIRECT_URI` | `postmessage` | no | Keep `postmessage` for the web app's popup flow. |
| `GOOGLE_DESKTOP_CLIENT_ID` | empty | no | "Desktop app" OAuth client id for the desktop app's Google sign-in. Empty disables Google there. Needs `GOOGLE_CLIENT_ID`. |
| `GOOGLE_DESKTOP_CLIENT_SECRET` | empty | with the ID | Secret of that "Desktop app" client. |
| `GEOIP_DB_PATH` | empty | no | Path to a DB-IP City Lite `.mmdb` file. Empty = the country of clicks is not recorded. See [GeoIP](#geoip). |
| `TRUST_PROXY` | `false` | no | Read the visitor's IP from `X-Forwarded-For`. Only `true` behind a reverse proxy. See [Reverse proxy](#reverse-proxy-and-trust_proxy). |
| `RATE_LIMIT` | `true` | no | Turns the request limits on. Disable only if something in front already limits. |
| `ABUSE_EMAIL` | empty | no | Shows a "report this link" address on the unlock page. |
| `MCP_PUBLIC_KEY` | empty | no | Ed25519 public key of the MCP server. Empty disables MCP access. See [MCP access](#mcp-access). |

Durations use Go syntax: `30s`, `5m`, `24h`, `720h`.

### Limits and lifetimes

**Rate limits** (HTTP `429` with `Retry-After`; counters are per process):

| Scope | Limit | Applies to |
| --- | --- | --- |
| Per IP | 10 / minute | Register, verify, login, Google sign-in, forgot / reset password |
| Per IP | 30 / minute | Refresh and logout |
| Per IP | 20 / minute | Unlocking password-protected links |
| Per IP | 300 / minute | Public redirects `GET /{code}` and `POST /{code}/go` |
| Per user, per API key and per MCP user (each has its own budget) | 600 / minute | Every authenticated API call |

**Tokens and codes:**

| What | Lifetime / rule |
| --- | --- |
| Access token (JWT) | `JWT_TTL`, default 24 h. Sent as an httpOnly cookie or `Authorization: Bearer`. |
| Refresh token | `REFRESH_TTL`, default 30 days. Stored hashed; ends on logout and on password reset. |
| Session cookies | `access_token` (`SameSite=Lax`, path `/api/v1`) and `refresh_token` (`SameSite=Strict`, path `/api/v1/auth`). Both httpOnly; `Secure` when `APP_URL` is `https://`. |
| API key | Prefix `usl_` + 32 random bytes, shown **once**. Scope `read` or `write`. Optional expiry (must be in the future). Name up to 100 characters. |
| MCP token | Ed25519 JWT, **at most 5 minutes** (`exp - iat`), issuer `useshortly-mcp`, audience `useshortly-api`. |
| Email code (OTP) | Valid 10 min, 60 s cooldown between requests, 3 attempts. |
| Organization invitation | Valid 7 days. |
| Redirect cache | `LINK_CACHE_TTL`, default 5 min. |

**Content limits:**

| What | Limit |
| --- | --- |
| Long URL | 255 characters |
| Custom alias | 3–15 characters (random codes are 7 base62 characters) |
| Max clicks | must be greater than 0; visitors confirm with a Continue button before the click counts |
| Link password | 4–64 characters; after 3 free tries each wrong try adds a wait of 30 s, doubling up to 1 h, forgotten after 24 h |
| Account password | 8–128 characters (argon2id: 64 MiB, 3 passes, 2 threads) |
| Names and descriptions (user, organization) | 255 characters |
| Unlock page HTML | 64 KiB |
| Request body | 1 MiB |
| QR size | 64–1024 px (default 256) |
| Statistics range | default 30 days, maximum 366 days |
| Lists (pagination) | default 50, maximum 100 per page |
| Domain name | 253 characters, 63 per label |
| Request timeouts | read 10 s, write 15 s, idle 60 s; graceful shutdown waits up to 10 s |

**Custom domains** are verified with a DNS TXT record on `_useshortly-verify.<your-host>`; the API returns the
exact name and value to create (`POST /orgs/{orgID}/domains`). The domain must also point at your server and
your proxy must forward the original `Host` header, which is how the API knows which domain a request is for.

### Visitor pages

These are the HTML pages that a person who opens a short link can see. They are served by the API on the
link's own host (including custom domains), so they work without the web app. They follow the web app's look and
switch to dark mode with the system. API clients (requests without `text/html` in `Accept`) get the JSON error
instead.

| Page | File | Shown when | Status | Template variables |
| --- | --- | --- | --- | --- |
| Unlock | `internal/adapter/http/handler/unlock.html` | The link has a password (and after a wrong one or too many tries) | 401 / 429 | `{{.Action}}`, `{{.Error}}`, `{{.Code}}` |
| Confirm | `internal/adapter/http/handler/confirm.html` | The link has max clicks: the **Continue** button uses the click | 200 | `{{.Action}}`, `{{.Referrer}}` |
| Expired | `internal/adapter/http/handler/expired.html` | The link passed its date or used all its clicks | 410 | `{{.Code}}` |
| Not found | `internal/adapter/http/handler/notfound.html` | No link has that code on that host | 404 | `{{.Code}}` |

**Changing them:**

- **Unlock page:** each organization can replace it **from the platform**, without touching code. Use the
  link's unlock page dialog in the web app, or the API: `PUT /orgs/{orgID}/unlock-page` (whole organization) and
  `PUT /orgs/{orgID}/links/{linkID}/unlock-page` (one link). Every change is kept in
  `GET /orgs/{orgID}/unlock-page/history`. The HTML is limited to 64 KiB.
- **The other pages** are the same for the whole instance. To change them, edit the file and rebuild: the
  files are embedded in the binary (`go:embed`).

**Rules every page follows:**

- **No scripts.** Pages are sent with a sandbox `Content-Security-Policy`, so JavaScript never runs. The
  confirm page also must never submit its form by itself: a person's click is what makes it work.
- **Forms post to `{{.Action}}`.** An unlock page that does not use it is refused when you save it.
- **The footer stays.** Unlock, confirm and expired pages end with a footer saying which organization shared
  the link, plus a "Report abuse" link when `ABUSE_EMAIL` is set. It is added by the server, so a page cannot
  remove it. The not found page has no link, so it has no footer.
- **Not cached or indexed.** Pages send `Cache-Control: no-store` and `noindex`.
- Templates use Go's [`html/template`](https://pkg.go.dev/html/template), which escapes every variable.

### Database: local and Turso sync

- **Local only (default):** leave `TURSO_DATABASE_URL` and `TURSO_AUTH_TOKEN` empty. Everything lives in the
  file at `DATABASE_PATH`.
- **Local + Turso Cloud:** set both variables. The local file is still what the app reads and writes; every
  `SYNC_INTERVAL` it pulls remote changes and pushes local ones, and it does a final push on shutdown (10 s).
  Use a Turso database created for this app.
- Migrations are plain SQL in `migrations/`, applied with `make migrate-up`; roll one back with
  `make migrate-down file=migrations/<name>.down.sql`. Create a new pair with `make migrate-create name=<name>`.
- Back up by copying the SQLite file (or the Docker `data` volume) while the app is stopped, or rely on Turso.

### Concurrency and scaling

- The database uses **one connection** (SQLite has a single writer, and it keeps foreign keys on). Requests are
  safe to run concurrently; database work is serialized. This is plenty for a redirect-heavy workload because
  redirects are served from the Redis cache.
- **Run one API instance per database.** Rate-limit counters live in the process memory, so several instances
  would each apply their own limit. (Password-attempt counters and the redirect cache are in Redis and shared.)
- Clicks are recorded in the background through a buffer of **1024**; if it fills up, new clicks are dropped
  (and counted) rather than slowing down the redirect. The buffer is flushed on shutdown.
- Emails are sent in the background and never block or fail the request that triggered them (15 s timeout).
- Deleted organizations are purged in the background (every 30 s, in batches).

### GeoIP

Country analytics are optional and use the free [DB-IP IP to City Lite](https://db-ip.com/db/download/ip-to-city-lite)
database, which you download yourself (the file is ~120 MB and is not distributed with the project).
No account is needed. Any MaxMind-compatible Country/City `.mmdb` also works.

1. Download the **MMDB** format from [db-ip.com](https://db-ip.com/db/download/ip-to-city-lite)
   and unzip it (`gunzip dbip-city-lite-YYYY-MM.mmdb.gz`).
2. Put the file somewhere readable and set its path. Renaming it to a stable name
   (`dbip-city-lite.mmdb`) means monthly updates do not change the env var:

   ```sh
   GEOIP_DB_PATH=/path/to/dbip-city-lite.mmdb
   ```

3. Restart the API. If the path is wrong it fails at startup; if it is empty it logs
   `GEOIP_DB_PATH is not set` and clicks are stored without a country.

Behind a proxy you also need `TRUST_PROXY=true`, otherwise every click is geolocated from the proxy's address.

> [!IMPORTANT]
> **Update the database every month.** DB-IP publishes a new City Lite release at the start of each
> month. Download it, replace the file and restart the API; an old file keeps working but gets less
> accurate over time.

The database is licensed under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/): pages that show
results from it must link back to DB-IP (`<a href='https://db-ip.com'>IP Geolocation by DB-IP</a>`). The web
dashboard already does this next to country analytics; keep it if you fork the UI.

### Reverse proxy and `TRUST_PROXY`

The API takes the visitor's address from the TCP connection. Behind nginx, Caddy or a load balancer that is the
proxy's address, which breaks per-IP rate limits and the click country. Set `TRUST_PROXY=true` **only when the
API is reachable exclusively through your proxy**: it then trusts the **first** `X-Forwarded-For` entry, and a
visitor who can reach the API directly could forge any address.

Because the first entry is used, make your proxy **overwrite** the header with the real client address (nginx:
`proxy_set_header X-Forwarded-For $remote_addr;`) instead of appending to what the client sent.

### MCP access

`MCP_PUBLIC_KEY` is the Ed25519 public key of the MCP server, as the base64 of its raw 32 bytes on one line: the
`Makefile` includes `.env`, so a multi-line PEM fails with `missing separator`. The API only
**verifies** MCP tokens with it; it can never mint them. Empty disables MCP access.

Generate the pair with `pnpm keygen` in `apps/mcp` (any OS, needs Node and pnpm). It prints the values ready to
paste: `MCP_SIGNING_KEY` and `AUTH_SECRET` for `apps/mcp/.env`, `MCP_PUBLIC_KEY` for this `.env`.

Without Node, use OpenSSL 1.1.1 or newer. Pick the binary for your system, then run the same commands:

- **Linux:** `OPENSSL=openssl`
- **macOS:** the system `openssl` is LibreSSL and answers `Algorithm ED25519 not found`. Install Homebrew's OpenSSL
  and use it: `brew install openssl && OPENSSL="$(brew --prefix openssl)/bin/openssl"`
- **Windows:** open Git Bash, which ships OpenSSL: `OPENSSL=openssl`

```sh
"$OPENSSL" genpkey -algorithm ED25519 -out mcp-private.pem
echo "MCP_PUBLIC_KEY=$("$OPENSSL" pkey -in mcp-private.pem -pubout -outform DER | tail -c 32 | base64)"   # this .env
echo "MCP_SIGNING_KEY=$(base64 < mcp-private.pem | tr -d '\n')"                                          # apps/mcp/.env
echo "AUTH_SECRET=$("$OPENSSL" rand -base64 32)"                                                          # apps/mcp/.env
```

`AUTH_SECRET` is the MCP server's own Better Auth secret: generate a new one, it is not `JWT_SECRET` or `OTP_SECRET`.

`mcp-private.pem` is the private key: keep it out of the repository and in your secret manager.

MCP tokens are read/write-scoped like API keys and share the 600 / minute budget.

## Start project in production

Self-hosted. The backend runs as a container with a `data` volume holding the SQLite file; no database container
is started.

### Backend

#### What you need

- A server with Docker and Docker Compose, and a DNS name for the short links (for example `go.example.com`).
- A **Redis** database reachable from the server. The compose file does not include one: use
  [Upstash](https://upstash.com) or any managed/self-managed Redis.
- A [Resend](https://resend.com) account with a verified sender domain: in production the API refuses to start
  without `RESEND_API_KEY` and `MAIL_FROM`.
- A reverse proxy with TLS (nginx below).

#### 1. Configure `.env`

```sh
git clone <your-fork-or-this-repo> && cd useshortly
cp .env.example .env
```

Same variables as in [development](#environment-variables), with these differences:

```sh
APP_URL=https://go.example.com          # public https address of the short links
REDIS_URL=rediss://default:<password>@<endpoint>.upstash.io:6379   # your Upstash TLS URL
JWT_SECRET=<openssl rand -base64 32>
OTP_SECRET=<openssl rand -base64 32>
RESEND_API_KEY=<your key>
MAIL_FROM=useshortly <no-reply@example.com>
TRUST_PROXY=true                        # you will put a proxy in front
# Optional: GEOIP_DB_PATH, GOOGLE_*, ABUSE_EMAIL, MCP_PUBLIC_KEY, TURSO_*
```

You do not need to set `ENVIRONMENT`, `PORT` or `DATABASE_PATH`: `docker-compose.yml` sets them to `production`,
`8080` and `/data/useshortly.db`. Never commit `.env`.

#### 2. Deploy

```sh
./scripts/deploy.prod.sh
```

The script, in order: builds the image; applies the pending migrations to the `data` volume from a throwaway
container (the image has no `sqlite3`) and hands the files to the unprivileged user the API runs as; starts
(or replaces) the containers with `docker compose up -d --remove-orphans`; and drops dangling images. It also
starts the MCP server when `apps/mcp/.env` exists. Run it again for every upgrade (`git pull` first).

It deliberately **never removes volumes**: the `data` volume is your SQLite database, and `docker volume prune`
or `docker compose down -v` would delete it.

Check it:

```sh
docker compose logs -f app          # wait for: Http server listening on :8080
curl -s localhost:8080/health       # OK
```

Port 8080 is published on every interface of the host: firewall it so only your proxy reaches it.

#### 3. GeoIP

Download the database as described in [GeoIP](#geoip), then mount it read-only with a
`docker-compose.override.yml` next to `docker-compose.yml` (Compose merges it automatically):

```yaml
services:
  app:
    volumes:
      - ./geoip:/geoip:ro
```

Put `dbip-city-lite.mmdb` in `./geoip` (readable by everyone: `chmod 644`), set
`GEOIP_DB_PATH=/geoip/dbip-city-lite.mmdb` in `.env`, and run `./scripts/deploy.prod.sh` again.
Every month, replace the file with the new release and restart the app (`docker compose restart app`).

#### 4. Reverse proxy (nginx)

Terminate TLS in nginx (for example with certbot) and forward everything to the API. The two `proxy_set_header`
lines for the client address and `Host` matter: see [Reverse proxy](#reverse-proxy-and-trust_proxy) and
[Custom domains](#limits-and-lifetimes).

```nginx
server {
    listen 443 ssl;
    server_name go.example.com;           # APP_URL. Add each custom domain here too (or use a wildcard setup)
    # ssl_certificate / ssl_certificate_key ...

    location / {
        proxy_pass http://127.0.0.1:8080;
        proxy_set_header Host $host;
        proxy_set_header X-Forwarded-For $remote_addr;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```

For each custom domain a user adds, point its DNS at this server and add the domain (with its own certificate)
to nginx.

### Frontend Web

The web app is a Node server (React Router SSR). Its browser calls `/api` on **its own origin**, because the
backend has no CORS, so the proxy sends `/api/` to the backend. The web host and `APP_URL` must be on the **same
site** (for example `app.example.com` and `go.example.com`) so the session cookies work.

```sh
cd apps/web
cp .env.example .env     # leave VITE_API_URL empty; set VITE_GOOGLE_CLIENT_ID if you use Google sign-in
./scripts/docker-prod.sh # builds the image (VITE_* values are baked in from .env) and serves 127.0.0.1:3000
```

The script replaces the previous container and drops dangling images. Without Docker:
`pnpm install --frozen-lockfile && pnpm build && PORT=3000 pnpm start`.

The landing site is a Next.js app: deploy `apps/www` to any Next.js host (on Vercel, set the project's Root
Directory to `apps/www` and its Framework Preset to Next.js), or run it yourself with
`pnpm --filter www build && PORT=3001 pnpm --filter www start` behind your main domain's nginx (port 3001,
since the web app already uses 3000).

nginx for the web host:

```nginx
server {
    listen 443 ssl;
    server_name app.example.com;
    # ssl_certificate / ssl_certificate_key ...

    location /api/ {
        proxy_pass http://127.0.0.1:8080;
        proxy_set_header Host $host;
        proxy_set_header X-Forwarded-For $remote_addr;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
    location / {
        proxy_pass http://127.0.0.1:3000;
        proxy_set_header Host $host;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```

### MCP

Production needs TLS (OAuth clients reject plain `http`), a public name such as `https://mcp.example.com`, and
`MCP_PUBLIC_KEY` set on the backend. It runs from the same compose file under the `mcp` profile, which
`./scripts/deploy.prod.sh` enables automatically when `apps/mcp/.env` exists. That file needs `MCP_SIGNING_KEY`, `AUTH_SECRET`, `MCP_PUBLIC_URL` (https) and `TRUST_PROXY=true`. Complete
steps, nginx/Caddy examples, key rotation and checks: [`apps/mcp/README.md`](./apps/mcp/README.md#run-it-in-production).

## Contributing

Contributions are welcome. Please read [CONTRIBUTING.md](./CONTRIBUTING.md) before opening a pull
request. For security vulnerabilities, follow [SECURITY.md](./SECURITY.md) instead of filing a public
issue.

Useshortly is licensed under the [ISC](./LICENSE).
