import { Effect, Schema } from "effect"
import { Component, Mount } from "effect/ui"

// Cal.com's inline booking embed. This is their loader snippet: it queues
// calls on `window.Cal` until https://app.cal.com/embed/embed.js loads.
type CalApi = ((...args: Array<unknown>) => void) & { ns: Record<string, (...args: Array<unknown>) => void>; loaded?: boolean; q?: Array<unknown> }

const installCal = (): CalApi => {
  const w = window as unknown as { Cal?: CalApi }
  if (w.Cal) return w.Cal
  const push = (api: { q: Array<unknown> }, args: unknown) => api.q.push(args)
  const cal = function(...args: Array<unknown>) {
    const self = cal as unknown as CalApi & { q: Array<unknown> }
    if (!self.loaded) {
      self.ns = {}
      self.q = self.q || []
      document.head.appendChild(document.createElement("script")).src = "https://app.cal.com/embed/embed.js"
      self.loaded = true
    }
    if (args[0] === "init") {
      const api = function(...a: Array<unknown>) {
        push(api as unknown as { q: Array<unknown> }, a)
      } as unknown as { q: Array<unknown> }
      const namespace = args[1]
      api.q = api.q || []
      if (typeof namespace === "string") {
        self.ns[namespace] = api as unknown as (...a: Array<unknown>) => void
        push(api, args)
      } else {
        push(self, args)
      }
      return
    }
    push(self, args)
  } as unknown as CalApi
  w.Cal = cal
  return cal
}

const initialized = new Set<string>()

export const CalInline = Mount.make(
  "CalInline",
  { args: { namespace: Schema.String, calLink: Schema.String } },
  (node: HTMLElement, { namespace, calLink }) =>
    Effect.acquireRelease(
      Effect.sync(() => {
        const cal = installCal()
        if (!initialized.has(namespace)) {
          cal("init", namespace, { origin: "https://cal.com" })
          initialized.add(namespace)
        }
        const api = cal.ns[namespace]!
        api("inline", { elementOrSelector: node, calLink })
        api("ui", {
          theme: "dark",
          styles: { branding: { brandColor: "#f85f00" } },
          hideEventTypeDetails: true,
          showTimezoneWhenEventDetailsHidden: true,
          layout: "month_view"
        })
      }),
      () => Effect.sync(() => node.replaceChildren())
    ).pipe(Effect.andThen(Effect.never), Effect.as(Component.noop))
)
