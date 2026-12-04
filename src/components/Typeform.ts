import { Effect, Schema } from "effect"
import { Component, Mount } from "effect/ui"

// Opens a Typeform popup when the element is clicked. The element stays a
// plain link to the form, so it still works before the page hydrates or
// without JavaScript. This replaces embed.typeform.com's `data-tf-popup`
// scanning, which can't see links rendered after page load.
const OpenTypeformOnClick = Mount.make(
  "OpenTypeformOnClick",
  { args: { id: Schema.String, medium: Schema.String } },
  (node: HTMLElement, { id, medium }) =>
    Effect.gen(function*() {
      if (id === "") return Component.noop
      const { createPopup } = yield* Effect.promise(() => import("@typeform/embed"))
      yield* Effect.promise(() => import("@typeform/embed/build/css/popup.css"))
      const popup = yield* Effect.acquireRelease(
        Effect.sync(() => createPopup(id, { medium, size: 70, opacity: 100 })),
        (popup) => Effect.sync(() => popup.unmount())
      )
      const open = (event: Event) => {
        event.preventDefault()
        popup.open()
      }
      yield* Effect.acquireRelease(
        Effect.sync(() => node.addEventListener("click", open)),
        () => Effect.sync(() => node.removeEventListener("click", open))
      )
      return yield* Effect.never
    })
)

export const TypeformPopup = (typeform: { readonly id: string; readonly medium: string } | undefined) =>
  OpenTypeformOnClick(typeform ?? { id: "", medium: "" })
