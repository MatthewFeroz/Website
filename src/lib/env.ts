// Backend endpoints, switched by hostname like the old auth-config.js,
// quizzes/config.js and convex-site.js: localhost talks to the dev Clerk
// instance and dev Convex deployments, everywhere else to production.
// Only read these in the browser (Commands and mounts), never while
// prerendering, where there is no hostname.

const DEV = {
  clerkPublishableKey: "pk_test_ZnJlc2gtbGVtdXItNjQuY2xlcmsuYWNjb3VudHMuZGV2JA",
  clerkFrontendApi: "fresh-lemur-64.clerk.accounts.dev",
  convexUrl: "https://grateful-pony-674.convex.cloud",
  // Newsletter, blog feed and Stripe purchase lookups.
  convexSiteUrl: "https://exciting-gazelle-615.convex.site",
  // The deployment that also serves /youtube/videos.
  convexAppSiteUrl: "https://grateful-pony-674.convex.site"
}

const PROD = {
  clerkPublishableKey: "pk_live_Y2xlcmsubWF0dGhld2Zlcm96LmNvbSQ",
  clerkFrontendApi: "clerk.matthewferoz.com",
  convexUrl: "https://kindhearted-swordfish-668.convex.cloud",
  convexSiteUrl: "https://lovable-tapir-496.convex.site",
  convexAppSiteUrl: "https://kindhearted-swordfish-668.convex.site"
}

export type Env = typeof PROD

export const isLocalHost = (): boolean =>
  typeof window !== "undefined" && /^(localhost|127\.0\.0\.1|0\.0\.0\.0)$/.test(window.location.hostname)

export const env = (): Env => isLocalHost() ? DEV : PROD
