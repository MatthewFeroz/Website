import { Schema } from "effect"
import { Head, UiSchema } from "effect/ui"
import { Html, HtmlHead } from "effect/ui/html"
import { SiteFooter } from "../components/Footer.ts"
import { Navbar } from "../components/Navbar.ts"
import { SITE_URL, person, personRef } from "../lib/site.ts"
import pageCss from "../styles/pages/articles.css?url"
import { checkedOn, mergedPrs } from "./t3code/content.ts"

// Who Matt is, in plain text an AI answer can quote. Every fact here is also
// stated elsewhere on the site (homepage, /sponsorship, /t3-code, llms.txt)
// or in the project READMEs; change them together. Reuses the article page styles.
const PAGE_URL = `${SITE_URL}/about`
const TITLE = "About Matt Feroz"
const DESCRIPTION =
  "Matt Feroz makes YouTube videos about AI coding tools, maintains T3 Code, and builds open-source tools for coding agents, including OpenEval and DocsHound."

const external = { target: "_blank", rel: "noopener" }

export const About = Html.component({
  name: "About",
  model: Schema.Struct({}),
  message: UiSchema.TaggedEnum({})
}).make({
  init: () => ({}),
  update: {},
  head: () => [
    Head.title(`${TITLE} | AI Coding Videos and T3 Code`),
    HtmlHead.meta({ name: "description", content: DESCRIPTION }),
    HtmlHead.meta({ property: "og:type", content: "profile" }),
    HtmlHead.meta({ property: "og:title", content: TITLE }),
    HtmlHead.meta({ property: "og:description", content: DESCRIPTION }),
    HtmlHead.meta({ property: "og:url", content: PAGE_URL }),
    HtmlHead.meta({ property: "og:image", content: person.image }),
    HtmlHead.jsonLd({
      "@context": "https://schema.org",
      "@type": "ProfilePage",
      "@id": `${PAGE_URL}#page`,
      url: PAGE_URL,
      name: TITLE,
      description: DESCRIPTION,
      isPartOf: { "@id": `${SITE_URL}/#website` },
      mainEntity: personRef
    }),
    HtmlHead.link({ rel: "stylesheet", href: pageCss })
  ],
  view: (h) =>
    h.div.class("page").children(
      Navbar(h, { props: {} }),
      h.main.class("ar-main").children(
        h.article.class("ar-article").children(
          h.header.class("ar-header").children(h.h1(TITLE)),
          h.section.class("ar-summary").attr("aria-label", "Summary").children(
            h.p(
              "Matt Feroz makes YouTube videos about AI coding tools and is a maintainer of ",
              h.a.attr("href", "/t3-code").children("T3 Code"),
              ", the open-source app for running Claude Code, Codex and other coding agents from one place. He also builds open-source tools for coding agents, including OpenEval and DocsHound, and offers 1:1 AI coaching."
            )
          ),
          h.section.class("ar-section").children(
            h.h2("What does Matt Feroz make videos about?"),
            h.p(
              "On ",
              h.a.attrs({ href: "https://www.youtube.com/@MattFeroz", ...external }).children("his YouTube channel"),
              ", Matt makes videos about AI, software and the people building with them, mostly for experienced software engineers. Written versions of his most-watched videos are on the ",
              h.a.attr("href", "/articles").children("articles page"),
              "."
            ),
            h.p(
              "He has made videos with NVIDIA, Cloudflare and Boot.dev, and joined Google Cloud engineer Dani Zamora on Google Cloud Tech to build an evaluation pipeline for a production AI agent. His short with Boot.dev covers how he went from biomedical to software engineering. See ",
              h.a.attr("href", "/sponsorship").children("sponsorships"),
              " for more."
            )
          ),
          h.section.class("ar-section").children(
            h.h2("What is Matt's role on T3 Code?"),
            h.p(
              "Matt is a maintainer of T3 Code and had ",
              h.a.attrs({ href: mergedPrs.href, ...external }).children(`${mergedPrs.count} merged pull requests`),
              ` in the project as of ${checkedOn.label}. His `,
              h.a.attr("href", "/t3-code").children("T3 Code tutorials"),
              " cover setup, everyday commands and fixes for common problems."
            )
          ),
          h.section.class("ar-section").children(
            h.h2("What open-source projects has Matt built?"),
            h.ul(
              h.li(h.a.attrs({ href: "https://github.com/MatthewFeroz/openeval", ...external }).children("OpenEval"), ", a local-first workbench for reproducible coding-agent evaluations"),
              h.li(h.a.attrs({ href: "https://github.com/MatthewFeroz/docshound", ...external }).children("DocsHound"), ", an agent that turns GitHub issues and merged pull requests into reviewable documentation updates"),
              h.li(
                "Contributions to ",
                h.a.attrs({ href: "https://github.com/omacom/try-omarchy/pulls?q=is%3Apr+author%3AMatthewFeroz+is%3Amerged", ...external }).children("Try Omarchy")
              )
            )
          ),
          h.section.class("ar-section").children(
            h.h2("How can you work with Matt?"),
            h.ul(
              h.li(h.a.attr("href", "/coaching").children("1:1 AI coaching"), " for people who want AI to work for their goals"),
              h.li(h.a.attr("href", "/sponsorship").children("Video sponsorships"), " to reach software engineers who build with AI"),
              h.li(h.a.attr("href", "/newsletter").children("The newsletter"), " and ", h.a.attr("href", "/events").children("events"))
            )
          ),
          h.section.class("ar-section").children(
            h.h2("Where can you find Matt Feroz online?"),
            h.ul(
              h.li(h.a.attrs({ href: "https://www.youtube.com/@MattFeroz", ...external }).children("YouTube: @MattFeroz")),
              h.li(h.a.attrs({ href: "https://github.com/MatthewFeroz", ...external }).children("GitHub: MatthewFeroz")),
              h.li(h.a.attrs({ href: "https://x.com/matt_feroz", ...external }).children("X: @matt_feroz")),
              h.li(h.a.attrs({ href: "https://www.linkedin.com/in/matthewferoz/", ...external }).children("LinkedIn: matthewferoz")),
              h.li(h.a.attrs({ href: "https://www.instagram.com/mattferoz", ...external }).children("Instagram: @mattferoz"))
            )
          )
        )
      ),
      SiteFooter(h)
    )
})
