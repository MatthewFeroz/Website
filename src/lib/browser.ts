import { Effect, Schema } from "effect"
import { Command, Router } from "effect/ui"
import { AppRoute } from "../routes.ts"

// Push and replace for the site's own routes, so in-app moves stay in the
// single-page app.
export const AppNavigation = Router.navigable(AppRoute)

// Leaves the app for another site (Convex confirm links, Stripe, etc.).
export const ReplaceLocation = Command.make(
  "ReplaceLocation",
  { args: { url: Schema.String } },
  ({ url }) => Effect.sync(() => window.location.replace(url))
)

export const AssignLocation = Command.make(
  "AssignLocation",
  { args: { url: Schema.String } },
  ({ url }) => Effect.sync(() => window.location.assign(url))
)

// localStorage that never throws (private mode, blocked storage).
export const storage = {
  get: (key: string): string | null => {
    try {
      return window.localStorage.getItem(key)
    } catch {
      return null
    }
  },
  set: (key: string, value: string): void => {
    try {
      window.localStorage.setItem(key, value)
    } catch {
      // Storage can be disabled or full.
    }
  },
  remove: (key: string): void => {
    try {
      window.localStorage.removeItem(key)
    } catch {
      // Storage can be disabled.
    }
  }
}
