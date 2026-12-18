import { Schema } from "effect"
import { Head, UiSchema } from "effect/ui"
import { Html, HtmlHead } from "effect/ui/html"
import { Navbar } from "../components/Navbar.ts"
import { mattFeroz } from "../lib/site.ts"

const external = { target: "_blank", rel: "noopener" }

const person = HtmlHead.jsonLd({
  "@context": "https://schema.org",
  ...mattFeroz
})

export const Home = Html.component({
  name: "Home",
  model: Schema.Struct({}),
  message: UiSchema.TaggedEnum({})
}).make({
  init: () => ({}),
  update: {},
  head: () => [
    Head.title("Matt Feroz | AI coding videos from a T3 Code maintainer"),
    HtmlHead.meta({
      name: "description",
      content: "Matt Feroz makes videos about AI coding tools, maintains T3 Code, and builds tools for coding agents, including OpenEval and DocsHound."
    }),
    person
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
          h.p.class("home-workflows").children(
            "I’m Matt Feroz, a T3 Code maintainer. Watch me ",
            h.a.attrs({ href: "/t3-code#agent-handoff", target: "_top" }).children("switch from Claude Code to Codex"),
            " or ",
            h.a.attrs({ href: "/t3-code#pr-review", target: "_top" }).children("review an AI-written pull request"),
            "."
          ),
          h.nav.class("home-links").attr("aria-label", "Things I've built").children(
            h.a.attrs({ href: "https://www.youtube.com/@MattFeroz", ...external }).children("YouTube"),
            " ",
            h.a.attr("href", "/t3-code").children("My T3 Code workflows"),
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
        h.a.attr("href", "/sponsorship").children("sponsorships")
      )
    )
})
