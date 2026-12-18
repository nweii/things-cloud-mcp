# Things Cloud MCP

An MCP server that connects AI assistants to Things 3 via Things Cloud.

## About this fork

This is a fork of [wbopan/things-cloud-mcp](https://github.com/wbopan/things-cloud-mcp). It runs as a separate deployment and has no public endpoint. Upstream's hosted server is https://thingscloudmcp.com. The fork adds:

- **Calendar time zone.** `CALENDAR_TIME_ZONE` (an IANA name, default `UTC`) sets which day "today" and calendar dates fall on, so date tools match the Things apps outside UTC.
- **Sort index guard.** Every task commit leaves the task with a sort index of at least 1. Things crashes on every synced device when it processes a commit that leaves a task with an index of zero or below. Upstream clamps the index only when creating items, so editing or trashing an old item with a bad index can still trigger the crash.
- **Long legacy histories.** Accounts dating back to Things 2 load: the `Settings` record and `Contact` records are skipped, and the first sync applies history page by page instead of holding it all in memory. This is upstream's [pull request 41](https://github.com/wbopan/things-cloud-mcp/pull/41), not yet merged there.
- **Sign-in redirect.** After sign-in the browser goes straight back to the client instead of stopping on a success page.
- **CI and lint.** Pull requests run `npm run check` and `npm run lint` (Oxlint with Cloudflare's preset). The lint setup stays in this fork; rules that upstream's code breaks by design are turned off in `oxlint.config.ts`, each with its reason.

Deploy it with your own Wrangler config. The committed `wrangler.jsonc` keeps upstream's route and D1 ID. A private config can go in `wrangler.production.jsonc`, which is gitignored; pass it to Wrangler with `-c`.

Each user signs in with their own Things Cloud account.

## Features

- Streamable HTTP transport with OAuth 2.1 (dynamic registration, client ID metadata documents, PKCE) and Basic authentication
- 23 tools for reading and managing tasks, projects, headings, areas, tags and checklists
- Real-time sync with Things 3 on Mac, iPhone and iPad
- Output schemas and structured content for every tool
- Fail-closed sync, uncertain-write reconciliation without automatic retry, and explicit confirmation for permanent deletion

Clients such as Claude.ai and ChatGPT use the OAuth flow; CLI clients (Claude Code, Cursor, Windsurf) can also send a Basic `Authorization` header.

## How it runs

The server is a single Cloudflare Worker written in TypeScript. OAuth state lives in D1, and every Things account gets its own Durable Object that keeps the account's task graph in SQLite and serializes its reads and writes. Things passwords are stored encrypted (AES-GCM) and refresh tokens only as hashes.

## Self-hosting

```bash
npm install
npx wrangler d1 create things-mcp      # put the id into wrangler.jsonc
npx wrangler secret put JWT_SECRET      # any long random string
npx wrangler secret put CREDENTIALS_KEY # 32 random bytes, base64url
npm run deploy
```

Change or remove `routes` in `wrangler.jsonc` to use your own domain. For local development put the two secrets in `.dev.vars` and run `npm run dev`; `npm run check` runs the type check and tests.

This project writes through a reverse-engineered, unofficial Things Cloud protocol. Keep a restorable Things backup and use a disposable account when testing writes.

Protocol knowledge comes from [things-cloud-sdk](https://github.com/arthursoares/things-cloud-sdk).
