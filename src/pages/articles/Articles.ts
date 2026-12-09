import { Schema } from "effect"
import { Head, UiSchema } from "effect/ui"
import { Html, HtmlHead } from "effect/ui/html"
import { articlePath, articles } from "../../articles/index.ts"
import { SiteFooter } from "../../components/Footer.ts"
import { Navbar } from "../../components/Navbar.ts"
import { fontAwesome } from "../../components/head.ts"
import pageCss from "../../styles/pages/articles.css?url"

const SITE = "https://matthewferoz.com"
const DESCRIPTION =
  "Written guides from Matt Feroz's YouTube videos on AI coding agents, T3 Code, and shipping software with AI."

export const Articles = Html.component({
  name: "Articles",
  model: Schema.Struct({}),
  message: UiSchema.TaggedEnum({})
}).make({
  init: () => ({}),
  update: {},
  head: () => [
    Head.title("Articles on AI Coding Agents | Matt Feroz"),
    HtmlHead.meta({ name: "description", content: DESCRIPTION }),
    HtmlHead.link({ rel: "canonical", href: `${SITE}/articles` }),
    HtmlHead.meta({ property: "og:type", content: "website" }),
    HtmlHead.meta({ property: "og:title", content: "Articles | Matt Feroz" }),
    HtmlHead.meta({ property: "og:description", content: DESCRIPTION }),
    HtmlHead.meta({ property: "og:url", content: `${SITE}/articles` }),
    HtmlHead.jsonLd({
      "@context": "https://schema.org",
      "@type": "CollectionPage",
      name: "Articles by Matt Feroz",
      url: `${SITE}/articles`,
      description: DESCRIPTION,
      author: { "@type": "Person", name: "Matt Feroz", url: `${SITE}/` },
      hasPart: articles.map((a) => ({ "@type": "Article", headline: a.title, url: `${SITE}${articlePath(a)}` }))
    }),
    fontAwesome,
    HtmlHead.link({ rel: "stylesheet", href: pageCss })
  ],
  view: (h) =>
    h.div.class("page").children(
      Navbar(h, { props: {} }),
      h.main.class("ar-main").children(
        h.header.class("ar-index-header").children(
          h.h1("Articles"),
          h.p("Written versions of my most-watched videos on AI coding agents and T3 Code, each with the video embedded.")
        ),
        h.ul.class("ar-cards").children(
          ...articles.map((a) =>
            h.li.class("ar-card").children(
              h.a.attr("href", articlePath(a)).children(
                h.img.attrs({
                  src: `https://i.ytimg.com/vi/${a.video.id}/hqdefault.jpg`,
                  alt: "",
                  width: "480",
                  height: "360",
                  loading: "lazy"
                }),
                h.div.class("ar-card-body").children(
                  h.h2(a.title),
                  h.p(a.description)
                )
              )
            )
          )
        )
      ),
      SiteFooter(h)
    )
})
