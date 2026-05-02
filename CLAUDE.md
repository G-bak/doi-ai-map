# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Repository shape

Two self-contained HTML files plus an `assets/` folder of static images. No build system, no package.json, no bundler — each page ships its full HTML, CSS (Tailwind via CDN + a large inline `<style>` block), and JS (one inline `<script>` at the bottom) in a single file.

- `index.html` (~1350 lines) — public landing page for "DOI AI — 드론 AI 공간정보 플랫폼". Hero, features, drone-map background, marquee, FAQ, and a notify-me email form near the bottom.
- `console.html` (~1720 lines) — admin SPA: dashboard, subscribers, template composer, send history, settings. SPA-style section toggling via `goNav(name)` swapping `.section.active` (no router).
- `assets/` — `logo.svg`, two favicons, `drone_map_bg.png`, `quotes-thumb.jpeg`.

## Backend

The frontend is hosted statically but talks to a Cloudflare Worker that lives in **a separate repo** (not in this directory). The Worker URL is hardcoded in both HTML files:

- `index.html:1303` — `WORKER_URL` is `http://localhost:8787` on localhost/127.0.0.1, else `''` (same-origin in prod, i.e. the static site is served on the same hostname as the Worker route).
- `console.html:1000` — `WORKER_URL` is `http://localhost:8787` on localhost/127.0.0.1, else `https://landinghub-api.lanfinghub-kr.workers.dev` (note the `lanfinghub` typo — kept intentionally).

Endpoints in use (all called from `console.html` via the `api(method, path, body)` helper at line 1011, which adds the `Bearer ${TOKEN}` header):

- `POST /api/subscribe` — public, from `index.html` notify form.
- `POST /api/admin/login` → returns `{token}` stored in `localStorage.adminToken`. `DELETE /api/admin/logout`.
- `GET/PATCH/DELETE /api/admin/subscribers[/:id]`, `GET /api/admin/subscribers/export` (CSV).
- `GET/POST/PATCH/DELETE /api/admin/templates[/:id]`.
- `GET/POST /api/admin/campaigns[/:id]`, `POST /api/admin/campaigns/:id/send`, `GET /api/admin/campaigns/:id/logs`.
- `GET /api/admin/stats?recentSubscribers=N&recentCampaigns=N` — drives the dashboard.

A `401` from any admin call routes through `doLogout()` which wipes the token and shows the login screen. There is no refresh flow.

## Console SPA conventions

- Sections are plain `<div id="sec-{name}" class="section">`; `goNav(name)` toggles `.active` on the matching one and on the sidebar item with `data-nav={name}`. Nav names: `dashboard`, `subscribers`, `compose`, `history`, `settings`.
- Per-section loaders (`loadDashboard`, `loadSubscribers(page)`, `loadTemplates`, history loaders, etc.) re-fetch on entry. Subscriber search is debounced via `debounceSubSearch` (~380 ms).
- Toasts: `toast(msg, type)` with `type ∈ {success, error, info}` — appends to `#toast-stack`, auto-dismisses after 3.5 s.
- Confirm modal: `openConfirm(title, msg, cb, okLabel)` is the standard way to gate a destructive action; do not call `window.confirm`.
- Template editor: `saveToLocal()`/`restoreFromLocal()` use `localStorage` as a draft buffer; `updatePreview()` re-renders the preview pane on input.

## Local development

The user runs the static site through **VS Code Live Server** at `http://127.0.0.1:5500`. Do not start a separate static server (`python -m http.server`, etc.) — open the URL the user already has running. `.vscode/settings.json` excludes `.vscode/**` and `**/*.svg` from Live Server's reload watch.

For the Worker side, the local convention is `wrangler dev` on port `8787` (the login error message at `console.html:1076` literally says "wrangler dev가 실행 중인지 확인하세요"). The Worker source is in another repo; you can develop the frontend against the deployed prod Worker by simply not running localhost.

There is no test suite, linter, or build step. Edits to `.html` files are picked up by Live Server on save.

## Editing notes

- Both pages are single-file: HTML, CSS, and JS all live in the same `.html`. Keep them that way unless explicitly asked to split.
- Tailwind is loaded from `cdn.tailwindcss.com` with a custom `tailwind.config` (extra colors `bg/surface/s2/s3/accent/a2/cyan/pink/gold` and several keyframe animations) defined inline before the body. New utility classes that rely on those tokens must be added to that inline config, not a separate file.
- UI copy is Korean; preserve existing Korean strings unless asked to translate.
