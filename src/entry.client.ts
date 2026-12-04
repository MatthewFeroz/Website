import { Effect, Layer } from "effect"
import { FetchHttpClient } from "effect/http"
import { type Renderer, Router } from "effect/ui"
import { BrowserRouter, HtmlHydrate } from "effect/ui/html"
import { App } from "./App.ts"
import { startAnalytics } from "./lib/analytics.ts"
import { AppRoute } from "./routes.ts"

startAnalytics()

// A browser can cache a failed chunk request; reload to recover.
window.addEventListener("vite:preloadError", () => location.reload())

const stateElement = document.getElementById("state")
const state: Renderer.State = stateElement?.textContent ? JSON.parse(stateElement.textContent) : undefined

HtmlHydrate.hydrate(App, Router.props(AppRoute), document.getElementById("app")!, state).pipe(
  Layer.provide([BrowserRouter.layer({
      routes: AppRoute,
      base: import.meta.env.BASE_URL,
      // Back and forward start each page fresh, as full page loads did. A
      // restored Model would bring back stale auth checks and loading states
      // whose requests are gone.
      restore: false
    }), FetchHttpClient.layer]),
  Layer.launch,
  Effect.runFork
)
