import { Schema } from "effect"
import { UiSchema } from "effect/ui"

// FAQ accordions: several answers can be open at once. Pages keep the open
// indexes in their Model and toggle them with this message.
export const FaqMessage = UiSchema.TaggedEnum({ ToggledFaq: { index: Schema.Number } })

export const toggleFaq = (open: ReadonlyArray<number>, index: number): ReadonlyArray<number> =>
  open.includes(index) ? open.filter((i) => i !== index) : [...open, index]
