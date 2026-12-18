import { Effect, Schema } from "effect"
import { Command } from "effect/ui"
import type { PostHog } from "posthog-js"

// Same project and settings as the old inline snippet. The site now
// navigates without full page loads, so PostHog records a pageview on
// every history change instead of on load only.
//
// posthog-js is loaded lazily, like the old snippet's async script, so it
// stays out of the bundle that hydrates the page.
let loading: Promise<PostHog> | undefined

const loadPosthog = () =>
  (loading ??= import("posthog-js").then(({ default: posthog }) => {
    posthog.init("phc_NYfQd50P3VMosArZ6rMnOUWB4RDO7nfFG4XJFCOpSog", {
      api_host: "https://us.i.posthog.com",
      person_profiles: "identified_only",
      capture_pageview: "history_change"
    })
    return posthog
  }))

const captureCreatorClick = (event: MouseEvent) => {
  const link = event.target instanceof Element ? event.target.closest("a") : null
  if (!(link instanceof HTMLAnchorElement)) return
  const source_path = location.pathname
  const placement = link.dataset.sponsorEmail ?? (link.closest("footer") ? "footer" : link.closest("nav") ? "navigation" : "content")
  const capture = (name: string, video_id?: string) =>
    loadPosthog().then((posthog) => posthog.capture(name, { source_path, placement, video_id })).catch(() => {})

  if (link.dataset.sponsorEmail) return capture("sponsor_email_click")
  if (link.origin === location.origin && link.pathname === "/sponsorship") return capture("sponsor_link_click")
  if (link.hostname !== "www.youtube.com") return
  if (link.dataset.nextVideo) return capture("next_video_click", link.dataset.nextVideo)
  if (link.pathname === "/@MattFeroz" || link.pathname === "/@MattFeroz/videos") return capture("youtube_channel_click")
  const id = link.pathname === "/watch" ? new URL(link.href).searchParams.get("v") : link.pathname.match(/^\/shorts\/([^/]+)/)?.[1]
  if (id) return capture("youtube_video_click", id)
}

export const startAnalytics = () => {
  document.addEventListener("click", captureCreatorClick, true)
  loadPosthog().catch((error) => console.warn("PostHog failed to load", error))
}

// Runs `f` once PostHog is ready. Analytics never fails the caller.
export const withPosthog = (f: (posthog: PostHog) => void) =>
  Effect.tryPromise(loadPosthog).pipe(
    Effect.flatMap((posthog) => Effect.try(() => f(posthog))),
    Effect.ignore
  )

// Records a PostHog event from `update`, as the old pages did inline.
export const CaptureEvent = Command.make(
  "CaptureEvent",
  { args: { event: Schema.String, properties: Schema.Record(Schema.String, Schema.Unknown) } },
  ({ event, properties }) => withPosthog((posthog) => posthog.capture(event, properties))
)
