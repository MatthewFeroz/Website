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

export const startAnalytics = () => {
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
