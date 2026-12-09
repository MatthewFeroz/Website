import { describe, expect, test } from "bun:test"
import { llmsFullTxt } from "../lib/llms"
import { articles } from "../src/articles"
import type { Article } from "../src/articles/types"
import { SITE_URL } from "../src/lib/site"

const sample: Article = {
  slug: "sample",
  title: "Sample Title",
  description: "d",
  summary: "Short answer with [a page](/t3-code) and [GitHub](https://github.com).",
  published: "2026-01-02",
  video: { id: "abc123", title: "v", uploaded: "2026-01-01", durationSeconds: 60 },
  takeaways: ["One"],
  sections: [{ heading: "First part", blocks: ["Para", { list: ["a"] }, { steps: ["x", "y"] }, { quote: "q" }] }],
  faqs: [{ question: "Why?", answer: "Because." }]
}

describe("llms-full.txt", () => {
  test("writes each article as Markdown with absolute links", () => {
    const txt = llmsFullTxt(SITE_URL, [sample])
    expect(txt).toContain("## Sample Title")
    expect(txt).toContain("URL: https://matthewferoz.com/articles/sample")
    expect(txt).toContain("[a page](https://matthewferoz.com/t3-code)")
    expect(txt).toContain("[GitHub](https://github.com)")
    expect(txt).toContain("### First part\n\nPara\n\n- a\n\n1. x\n2. y\n\n> q")
    expect(txt).toContain("**Why?**\n\nBecause.")
  })

  test("includes every published article", () => {
    const txt = llmsFullTxt(SITE_URL, articles)
    for (const a of articles) expect(txt).toContain(`## ${a.title}`)
  })
})
