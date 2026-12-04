import { Effect, Queue, Stream } from "effect"
import { Mount } from "effect/ui"

// Reports when an <img> fails to load, including a failure that happened
// before the mount attached.
export const OnImageError = Mount.makeStream("OnImageError", {}, (img: HTMLImageElement) =>
  Stream.callback<void>(Effect.fnUntraced(function*(queue) {
    const failed = () => Queue.offerUnsafe(queue, undefined)
    if (img.complete && img.naturalWidth === 0 && img.getAttribute("src")) failed()
    yield* Effect.acquireRelease(
      Effect.sync(() => img.addEventListener("error", failed)),
      () => Effect.sync(() => img.removeEventListener("error", failed))
    )
  })))
