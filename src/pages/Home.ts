import { Schema } from "effect"
import { Head, UiSchema } from "effect/ui"
import { Html, HtmlHead } from "effect/ui/html"
import { Navbar } from "../components/Navbar.ts"
import { PERSON_ID, SITE_URL, person } from "../lib/site.ts"

const external = { target: "_blank", rel: "noopener" }

// Who Matt is and what this site is, for search engines and AI answers. Every
// other page points at the Person node by its @id.
const structuredData = HtmlHead.jsonLd({
  "@context": "https://schema.org",
  "@graph": [
    person,
    {
      "@type": "WebSite",
      "@id": `${SITE_URL}/#website`,
      name: "Matt Feroz",
      url: `${SITE_URL}/`,
      inLanguage: "en",
      publisher: { "@id": PERSON_ID }
    }
  ]
})

export const Home = Html.component({
  name: "Home",
  model: Schema.Struct({}),
  message: UiSchema.TaggedEnum({})
}).make({
  init: () => ({}),
  update: {},
  head: () => [
    Head.title("Matt Feroz | I Make Videos About AI"),
    HtmlHead.meta({
      name: "description",
      content: "Matt Feroz makes videos about AI coding tools, maintains T3 Code, and builds tools for coding agents, including OpenEval and DocsHound."
    }),
    structuredData
  ],
  view: (h) =>
    h.div.class("page").children(
      Navbar(h, { props: {} }),
      h.main.class("home-fold").children(
        h.div.class("float-icons").attr("aria-hidden", "true").children(
          h.img.class("float-icon fi-1").attrs({ src: "/images/icons/t3code.png", alt: "", width: "245", height: "245" }),
          h.img.class("float-icon fi-2").attrs({ src: "/images/icons/youtube.png", alt: "", width: "490", height: "490" }),
          h.img.class("float-icon fi-3").attrs({ src: "/images/icons/planetscale.png", alt: "", width: "246", height: "247" }),
          h.img.class("float-icon fi-4").attrs({ src: "/images/icons/codex.png", alt: "", width: "245", height: "247" }),
          h.img.class("float-icon fi-5").attrs({ src: "/images/icons/x.png", alt: "", width: "490", height: "490" })
        ),
        h.div.class("home-intro").children(
          h.h1("I make videos about AI"),
          h.nav.class("home-links").attr("aria-label", "Things I've built").children(
            h.a.attrs({ href: "https://www.youtube.com/@MattFeroz", ...external }).children("YouTube"),
            " ",
            h.a.attr("href", "/t3-code").children("T3 Code"),
            " ",
            h.a.attrs({ href: "https://github.com/MatthewFeroz/openeval", ...external }).children("OpenEval"),
            " ",
            h.a.attrs({ href: "https://github.com/MatthewFeroz/docshound", ...external }).children("DocsHound"),
            " ",
            h.a.attrs({
              href: "https://github.com/omacom/try-omarchy/pulls?q=is%3Apr+author%3AMatthewFeroz+is%3Amerged",
              ...external
            }).children("Try Omarchy")
          )
        )
      ),
      h.footer.class("home-footer").children(
        h.a.attrs({ href: "https://github.com/MatthewFeroz", ...external }).children("gh"),
        h.a.attrs({ href: "https://x.com/matt_feroz", ...external, "aria-label": "X" }).children("x"),
        h.a.attrs({ href: "https://www.linkedin.com/in/matthewferoz/", ...external, "aria-label": "LinkedIn" }).children("in"),
        h.a.attrs({ href: "https://www.instagram.com/mattferoz", ...external }).children("ig"),
        h.a.attr("href", "/about").children("about"),
        h.a.attr("href", "/sponsorship").children("sponsors")
      )
    )
})
