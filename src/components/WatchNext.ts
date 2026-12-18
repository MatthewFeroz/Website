import type { Html } from "effect/ui/html"
import { timestamp, workflows, youtubeUrl } from "../pages/t3code/content.ts"

export const WatchNext = <M>(h: Html.H<M>, videoId: string) => {
  const review = workflows.find((workflow) => workflow.id === "pr-review")
  const next = review?.article.video.id === videoId ? workflows.find((workflow) => workflow.id === "agent-handoff") : review
  if (!next) return null
  return h.a.attrs({
    href: youtubeUrl(next.article.video.id, next.at),
    target: "_blank",
    rel: "noopener",
    "data-next-video": next.article.video.id
  }).children(`Watch next → ${next.title} (${timestamp(next.at)})`)
}
