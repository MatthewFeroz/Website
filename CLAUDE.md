# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

Personal portfolio and coaching website for Matt Feroz (matthewferoz.com). An [Effect UI](https://effect.website) app (`effect/ui`, experimental, pinned to `effect@4.2.0`) built with Vite, prerendered to static HTML and hydrated in the browser. Hosted on Cloudflare Pages; the backend is Convex.

## Development Commands

```bash
bun install
bun run start       # Vite dev server with SSR; also serves /youtube/videos and /blog/feed
bun run build       # prerenders every route into dist/ (one .html per path) plus client assets
bun run typecheck   # tsc, strict + exactOptionalPropertyTypes (required by Effect UI)
bun test            # unit tests (lib/)
bunx wrangler@4 pages dev dist   # serve the build like Cloudflare Pages (redirects, functions/)
bun run dev         # Convex dev deployment
```

Localhost always talks to the dev Clerk and Convex deployments (`src/lib/env.ts`), so local testing never writes production data.

## Architecture

### Rendering
- `src/routes.ts`: every page's route (`Route.union`), typed search params, and `prerenderPaths`. Paths have no trailing slash: `/coaching` builds `dist/coaching.html`. Cloudflare 308-redirects old `/coaching/` and `/quizzes/quiz.html` URLs, keeping the query string.
- `src/App.ts`: the root component. It matches the route and renders the page, keyed by path.
- `src/entry.server.ts`: the prerender entry. `src/entry.client.ts`: hydration, the router and analytics.
- In-site links navigate without a full page load. Each page adds its own stylesheet with `HtmlHead.link` (from a `?url` import), and the router swaps it on navigation.

### Pages and components
- `src/pages/`: one component per page, in subfolders for `courses/`, `newsletter/`, `platform/` and `quizzes/`.
- `src/components/`: shared UI.
  - `Navbar` and `SiteFooter`: one header and footer on every page (the homepage has its own small footer). `authSignOutUrl` adds the Clerk sign-in slot on course pages.
  - `AuthControls` (Clerk), `Typeform` popup, `CalInline`, `KitForm`, `Faq`
- `src/lib/`: browser-side helpers.
  - `convex.ts` (`ConvexHttpClient` with `anyApi`), `clerk.ts`, `env.ts`
  - `analytics.ts` (lazy posthog-js), `browser.ts` (`AppNavigation`, a storage wrapper that never throws)
  - `search.ts`
- `lib/`: server-side feed parsers (YouTube, Substack), used by `functions/` and the dev server.

### Rules that bite
- Prerendered HTML never contains the URL's search, and hydration keeps the prerendered page, so `init` doesn't see the real search. A page that reads search params uses `liveSearch` from `src/lib/search.ts`, and `update` ignores repeated values.
- `init` must produce the same model as the prerender. Read `localStorage`, `window` or Clerk only inside Commands, Mounts or Subscriptions; none of those run on the server.
- Third-party DOM work (GSAP, Clerk widgets, Cal.com, Kit, Typeform, `<video>`) goes in a `Mount`. Effect UI won't overwrite inline styles that other code changed.
- Models must stay encodable. Keep `File` objects and similar out of the model; see `CoursesAdmin`.

### Styling
- `src/styles/styles.css`: the global design system. Orange `#f85f00`, dark background `#171719`, Poppins font.
- `src/styles/pages/*.css`: per-page styles. `src/styles/quiz.css`: the quiz platform.
- `#app` and `.page` use `display: contents`, so the old `body > section` selectors still apply.
- Responsive text swaps between full and short versions (`*-full` / `*-short` classes).

### External Integrations
- Typeform forms (book a call: `VrRYF3dQ`), lazy-loaded from `@typeform/embed`
- Clerk (courses, account, admin), Convex (courses, quizzes, leads, newsletter, purchases), Stripe via Convex
- PostHog (pageviews on every history change), Ahrefs
- YouTube channel: @MattFeroz
