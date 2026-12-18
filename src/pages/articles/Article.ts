import { Schema } from "effect"
import { Head, UiSchema } from "effect/ui"
import { Html, HtmlHead } from "effect/ui/html"
import { type Article as ArticleData, type Block, articlePath, findArticle } from "../../articles/index.ts"
import { SiteFooter } from "../../components/Footer.ts"
import { WatchNext } from "../../components/WatchNext.ts"
import { Navbar } from "../../components/Navbar.ts"
import { fontAwesome } from "../../components/head.ts"
import { mattFeroz, SITE_URL } from "../../lib/site.ts"
import pageCss from "../../styles/pages/articles.css?url"
import { NotFound } from "../NotFound.ts"

// `[label](url)` becomes a link and `` `x` `` becomes code; see articles/types.ts.
export const inline = <M>(h: Html.H<M>, text: string) =>
  text.split(/(\[[^\]]+\]\([^)\s]+\)|`[^`]+`)/).filter(Boolean).map((part) => {
    const link = part.match(/^\[([^\]]+)\]\(([^)\s]+)\)$/)
    if (link) {
      const [, label, href] = link
      if (href.startsWith("http")) return h.a.attrs({ href, target: "_blank", rel: "noopener" }).children(label)
      const crossPageFragment = href.startsWith("/") && href.includes("#")
      return h.a.attrs(crossPageFragment ? { href, target: "_top" } : { href }).children(label)
    }
    if (part.startsWith("`") && part.endsWith("`")) return h.code(part.slice(1, -1))
    return part
  })

const block = <M>(h: Html.H<M>, b: Block) => {
  if (typeof b === "string") return h.p(...inline(h, b))
  if ("list" in b) return h.ul(...b.list.map((item) => h.li(...inline(h, item))))
  if ("steps" in b) return h.ol(...b.steps.map((item) => h.li(...inline(h, item))))
  return h.blockquote(h.p(...inline(h, b.quote)))
}

const watchUrl = (id: string, at?: number) =>
  `https://www.youtube.com/watch?v=${id}${at ? `&t=${at}s` : ""}`

const clock = (seconds: number) => {
  const h = Math.floor(seconds / 3600)
  const m = Math.floor((seconds % 3600) / 60)
  const s = String(seconds % 60).padStart(2, "0")
  return h ? `${h}:${String(m).padStart(2, "0")}:${s}` : `${m}:${s}`
}

const isoDuration = (seconds: number) =>
  `PT${Math.floor(seconds / 60)}M${seconds % 60}S`

const readableDate = (iso: string) =>
  new Date(`${iso}T12:00:00Z`).toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric", timeZone: "UTC" })

const thumbnail = (id: string) => `https://i.ytimg.com/vi/${id}/maxresdefault.jpg`

const articleHead = (a: ArticleData) => {
  const url = `${SITE_URL}${articlePath(a)}`
  return [
    Head.title(`${a.title} | Matt Feroz`),
    HtmlHead.meta({ name: "description", content: a.description }),
    HtmlHead.link({ rel: "canonical", href: url }),
    HtmlHead.meta({ property: "og:type", content: "article" }),
    HtmlHead.meta({ property: "og:title", content: a.title }),
    HtmlHead.meta({ property: "og:description", content: a.description }),
    HtmlHead.meta({ property: "og:url", content: url }),
    HtmlHead.meta({ property: "og:image", content: thumbnail(a.video.id) }),
    HtmlHead.meta({ name: "twitter:card", content: "summary_large_image" }),
    HtmlHead.meta({ property: "article:published_time", content: a.published }),
    HtmlHead.jsonLd({
      "@context": "https://schema.org",
      "@type": "Article",
      headline: a.title,
      description: a.description,
      abstract: a.summary,
      datePublished: a.published,
      dateModified: a.modified ?? a.published,
      author: mattFeroz,
      publisher: { "@id": mattFeroz["@id"] },
      image: thumbnail(a.video.id),
      mainEntityOfPage: url,
      video: {
        "@type": "VideoObject",
        name: a.video.title,
        description: a.description,
        thumbnailUrl: thumbnail(a.video.id),
        uploadDate: a.video.uploaded,
        duration: isoDuration(a.video.durationSeconds),
        embedUrl: `https://www.youtube.com/embed/${a.video.id}`,
        contentUrl: watchUrl(a.video.id),
        hasPart: a.sections.filter((s) => s.at !== undefined).map((s) => ({
          "@type": "Clip",
          name: s.heading,
          startOffset: s.at ?? 0,
          url: watchUrl(a.video.id, s.at)
        }))
      }
    }),
    ...(a.faqs.length
      ? [HtmlHead.jsonLd({
        "@context": "https://schema.org",
        "@type": "FAQPage",
        mainEntity: a.faqs.map((f) => ({
          "@type": "Question",
          name: f.question,
          acceptedAnswer: { "@type": "Answer", text: f.answer }
        }))
      })]
      : []),
    fontAwesome,
    HtmlHead.link({ rel: "stylesheet", href: pageCss })
  ]
}

export const Article = Html.component({
  name: "Article",
  props: Schema.Struct({ slug: Schema.String }),
  model: Schema.Struct({ slug: Schema.String }),
  message: UiSchema.TaggedEnum({})
}).make({
  init: ($) => ({ slug: $.props.slug }),
  update: {},
  head: ({ model }) => {
    const a = findArticle(model.slug)
    return a ? articleHead(a) : [Head.title("Page not found | Matt Feroz"), HtmlHead.meta({ name: "robots", content: "noindex" })]
  },
  view: (h, model) => {
    const a = findArticle(model.slug)
    if (!a) return NotFound(h, { key: "missing-article" })
    return h.div.class("page").children(
      Navbar(h, { props: {} }),
      h.main.class("ar-main").children(
        h.article.class("ar-article").children(
          h.header.class("ar-header").children(
            h.a.class("ar-back").attr("href", "/articles").children("← All articles"),
            h.h1(a.title),
            h.p.class("ar-meta").children(
              "By ",
              h.a.attr("href", "/").children("Matt Feroz"),
              ` · ${readableDate(a.published)}`,
              a.modified ? ` · Updated ${readableDate(a.modified)}` : "",
              " · From the video ",
              h.a.attrs({ href: watchUrl(a.video.id), target: "_blank", rel: "noopener" }).children(`“${a.video.title}”`)
            )
          ),
          h.div.class("ar-video").children(
            h.iframe.attrs({
              src: `https://www.youtube-nocookie.com/embed/${a.video.id}`,
              title: a.video.title,
              loading: "lazy",
              allow: "accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share",
              allowfullscreen: "",
              referrerpolicy: "strict-origin-when-cross-origin"
            })
          ),
          h.section.class("ar-summary").attr("aria-label", "Summary").children(
            h.p(...inline(h, a.summary)),
            h.h2("Key takeaways"),
            h.ul(...a.takeaways.map((t) => h.li(...inline(h, t))))
          ),
          ...a.sections.map((s) =>
            h.section.class("ar-section").children(
              h.h2(s.heading),
              ...s.blocks.map((b) => block(h, b)),
              s.at !== undefined
                ? h.p.class("ar-watch").children(
                  h.a.attrs({ href: watchUrl(a.video.id, s.at), target: "_blank", rel: "noopener" })
                    .children(`Watch this part at ${clock(s.at)}`)
                )
                : null
            )
          ),
          a.faqs.length
            ? h.section.class("ar-faq").children(
              h.h2("FAQ"),
              ...a.faqs.map((f) =>
                h.details.class("ar-faq-item").children(
                  h.summary(f.question),
                  h.p(...inline(h, f.answer))
                )
              )
            )
            : null,
          h.aside.class("ar-cta").children(
            h.p(WatchNext(h, a.video.id)),
            h.div.children(
              h.a.attr("href", "/sponsorship").children("Sponsor a developer video"),
              h.a.attr("href", "/coaching").children("Book 1:1 AI coaching")
            )
          )
        )
      ),
      SiteFooter(h)
    )
  }
})
