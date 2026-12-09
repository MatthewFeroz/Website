import type { Article, Block } from "../src/articles/types.ts"

// Builds llms-full.txt: the full text of every article as one Markdown file,
// so an AI tool can read all of it in a single fetch. llms.txt links here.
// Article text already uses Markdown links and code, so only site-relative
// links need the origin added.
export const llmsFullTxt = (origin: string, articles: ReadonlyArray<Article>): string => {
  const absolute = (text: string) => text.replace(/\]\((\/[^)\s]*)\)/g, `](${origin}$1)`)
  const block = (b: Block): string => {
    if (typeof b === "string") return absolute(b)
    if ("list" in b) return b.list.map((item) => `- ${absolute(item)}`).join("\n")
    if ("steps" in b) return b.steps.map((item, i) => `${i + 1}. ${absolute(item)}`).join("\n")
    return `> ${absolute(b.quote)}`
  }
  const article = (a: Article) => [
    `## ${a.title}`,
    [
      `URL: ${origin}/articles/${a.slug}`,
      `Video: https://www.youtube.com/watch?v=${a.video.id}`,
      `Published: ${a.published}`,
      `Author: Matt Feroz`
    ].join("\n"),
    absolute(a.summary),
    `### Key takeaways`,
    a.takeaways.map((t) => `- ${absolute(t)}`).join("\n"),
    ...a.sections.flatMap((s) => [`### ${s.heading}`, ...s.blocks.map(block)]),
    ...(a.faqs.length
      ? [`### FAQ`, ...a.faqs.map((f) => `**${f.question}**\n\n${absolute(f.answer)}`)]
      : [])
  ].join("\n\n")

  return [
    `# Matt Feroz: full articles`,
    `> Full text of every article on ${origin}/articles. Each one is a written version of one of Matt Feroz's YouTube videos about AI coding agents and T3 Code. The short index is at ${origin}/llms.txt.`,
    ...articles.map(article)
  ].join("\n\n") + "\n"
}
