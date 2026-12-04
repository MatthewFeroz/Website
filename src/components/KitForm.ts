import { Effect, Schema } from "effect"
import { Component, Mount } from "effect/ui"

// Kit (ConvertKit) forms render next to the <script data-uid> tag that loads
// them. A view can't run scripts, so the mount adds the tag to its element
// and clears the rendered form when the element goes away.
export const EmbedKitForm = Mount.make(
  "EmbedKitForm",
  { args: { uid: Schema.String, src: Schema.String } },
  (node: HTMLElement, { uid, src }) =>
    Effect.acquireRelease(
      Effect.sync(() => {
        const script = document.createElement("script")
        script.async = true
        script.dataset.uid = uid
        script.src = src
        node.appendChild(script)
      }),
      () => Effect.sync(() => node.replaceChildren())
    ).pipe(Effect.andThen(Effect.never), Effect.as(Component.noop))
)
