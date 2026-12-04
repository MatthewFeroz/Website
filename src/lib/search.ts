import { Effect, Stream } from "effect"
import { Router, Subscription } from "effect/ui"
import { AppRoute } from "../routes.ts"

/**
 * Delivers what a page reads from the URL's search, in the browser only.
 *
 * Pages are prerendered without a search, and hydration keeps the
 * prerendered child (its key is the path), so `init` never sees the real
 * search. This Subscription reads the live route from the Router when it
 * starts, which is right on the first client render. Keying it on the
 * search props restarts it when an in-app move changes only the search
 * (`?slug=a` to `?slug=b`). It can deliver the same value twice, so
 * `update` should ignore a value it already acted on.
 */
export const liveSearch = <Msg>(deps: Subscription.Deps, read: (route: typeof AppRoute.Type) => Msg) =>
  Subscription.make("liveSearch", deps, () => Stream.fromEffect(Router.currentRoute(AppRoute).pipe(Effect.map(read))))
