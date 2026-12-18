import { Schema } from "effect"
import { Head, UiSchema } from "effect/ui"
import { Html, HtmlHead } from "effect/ui/html"
import { Navbar } from "../components/Navbar.ts"
import { SiteFooter } from "../components/Footer.ts"
import { fontAwesome } from "../components/head.ts"
import { mattFeroz, SITE_URL } from "../lib/site.ts"

const external = { target: "_blank", rel: "noopener" }

const title = "Sponsor Matt Feroz on YouTube | AI coding tools for developers"
const description = "Sponsor a developer video with Matt Feroz, a T3 Code maintainer. See NVIDIA and Boot.dev examples and ask about pricing and availability."
const url = `${SITE_URL}/sponsorship`
const email = "alivecompanybusiness@gmail.com"
const brief = [
  "Product and link: ",
  "Who it's for: ",
  "What you'd like developers to try: ",
  "Campaign dates: ",
  "Budget range (optional): ",
  "How you found me (optional): "
].join("\n")
const mailto = `mailto:${email}?subject=Video%20sponsorship%20inquiry&body=${encodeURIComponent(brief)}`

export const Sponsorship = Html.component({
  name: "Sponsorship",
  model: Schema.Struct({}),
  message: UiSchema.TaggedEnum({})
}).make({
  init: () => ({}),
  update: {},
  head: () => [
    Head.title(title),
    HtmlHead.meta({ name: "description", content: description }),
    HtmlHead.meta({ property: "og:title", content: title }),
    HtmlHead.meta({ property: "og:description", content: description }),
    HtmlHead.meta({ property: "og:url", content: url }),
    HtmlHead.meta({ property: "og:image", content: mattFeroz.image }),
    HtmlHead.jsonLd({
      "@context": "https://schema.org",
      "@type": "Service",
      name: "YouTube sponsorships with Matt Feroz",
      url,
      description,
      serviceType: ["Video sponsorships", "Developer tool integrations", "Social media promotion"],
      provider: { ...mattFeroz, contactPoint: { "@type": "ContactPoint", contactType: "Sponsorships", email, url } }
    }),
    fontAwesome
  ],
  view: (h) =>
    h.div.class("page").children(
      Navbar(h, { props: {} }),
      h.main.class("sponsorship-page").children(
        h.article.class("sponsor-article").children(
          h.header.class("sponsor-header").children(
            h.div.class("sponsor-byline").children(
              h.img.attrs({ src: "/images/profile/profilepicture.webp", alt: "", width: "42", height: "42" }),
              h.a.attrs({ href: "https://www.youtube.com/@MattFeroz", ...external }).children("Matt Feroz on YouTube")
            ),
            h.h1("Sponsor a developer video"),
            h.p(
              "I’m Matt Feroz. I maintain ",
              h.a.attr("href", "/t3-code").children("T3 Code"),
              " and make videos for engineers who use Claude Code and Codex. I show your tool on a real project, from the first command to the pull request."
            ),
            h.a.class("primary-button").attrs({ href: mailto, "data-sponsor-email": "header" }).children("Request a quote ↗"),
            h.a.class("sponsor-inbox").attrs({ href: mailto, "data-sponsor-email": "address" }).children(email)
          ),
          h.section.class("sponsor-reach").children(
            h.h2("Channel reach"),
            h.p(
              h.strong("11,100"),
              " median views per video"
            ),
            h.p(
              "My ten latest ",
              h.a.attrs({ href: "https://www.youtube.com/@MattFeroz/videos", ...external }).children("YouTube videos"),
              " ranged from 1,139 to 73,046 lifetime views as of December 18, 2026. This rounded median excludes Shorts. Views vary by topic and time since publication."
            )
          ),
          h.section(
            h.h2("Sponsored videos"),
            h.div.class("sponsor-wall").children(
              h.a.attrs({ href: "https://www.youtube.com/watch?v=Aj461QwXe1U", ...external }).children(
                h.img.attrs({ src: "https://i.ytimg.com/vi/Aj461QwXe1U/maxresdefault.jpg", alt: "", width: "1280", height: "720" }),
                h.strong("NVIDIA"),
                "Training an AI model with nanochat"
              ),
              h.a.attrs({ href: "https://www.youtube.com/shorts/U0DlFMbRx2E", ...external }).children(
                h.img.attrs({ src: "https://i.ytimg.com/vi/U0DlFMbRx2E/oardefault.jpg", alt: "", width: "1080", height: "1920" }),
                h.strong("Boot.dev"),
                "My path into software engineering"
              )
            )
          ),
          h.section(
            h.h2("What we could make"),
            h.p("I offer sponsored walkthroughs, integrations in existing video formats, social promotion and ongoing partnerships."),
            h.ul(
              h.li(
                h.strong("Code review. "),
                "Replay ",
                h.a.attrs({ href: "https://github.com/pingdotgg/t3code/pull/33221", ...external }).children("a timing bug I fixed"),
                " and show which checks caught it and what required a screen recording."
              ),
              h.li(
                h.strong("Coding agents. "),
                "Try your tool on the same task in Claude Code and Codex, then ",
                h.a.attr("href", "/articles/t3-code-orchestrator-v2").children("hand off the conversation"),
                " and check what carried over."
              )
            )
          ),
          h.section(
            h.h2("Guest appearance on Google Cloud Tech"),
            h.p(
              "I joined Google Cloud engineer Dani Zamora on ",
              h.em("AI Agent Clinic"),
              " to build an evaluation pipeline for DocsHound, an open-source AI agent."
            ),
            h.a.class("sponsor-feature").attrs({ href: "https://www.youtube.com/watch?v=wPdoZRbvaF4", target: "_blank", rel: "noopener" }).children(
              h.img.attrs({ src: "https://i.ytimg.com/vi/wPdoZRbvaF4/maxresdefault.jpg", alt: "Why Your AI Agent Fails in Production (And How to Catch It), on Google Cloud Tech", width: "1280", height: "720", loading: "lazy" }),
              " ",
              h.span("Why Your AI Agent Fails in Production (And How to Catch It) · Google Cloud Tech")
            )
          ),
          h.blockquote.class("sponsor-quote").children(
            h.p(
              "Appreciate the close collab on this one! … ",
              h.span("we're highly impressed by how awesome you are"),
              "."
            ),
            h.footer(
              h.svg.class("sponsor-quote-logo").attrs({ viewBox: "0 0 48 48", "aria-hidden": "true" }).children(
                h.path.attrs({ fill: "#EA4335", d: "M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z" }),
                h.path.attrs({ fill: "#4285F4", d: "M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z" }),
                h.path.attrs({ fill: "#FBBC05", d: "M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z" }),
                h.path.attrs({ fill: "#34A853", d: "M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z" })
              ),
              h.div(
                h.cite("Google Cloud engineer"),
                h.a.attrs({ href: "https://www.youtube.com/watch?v=wPdoZRbvaF4", target: "_blank", rel: "noopener" }).children("Google")
              )
            )
          ),
          h.section.class("sponsor-contact").attr("id", "contact").children(
            h.h2("Pricing and availability"),
            h.p("I quote each campaign individually. Send your product, who it’s for, what you want developers to try and when you’re launching."),
            h.a.attrs({ href: mailto, "data-sponsor-email": "contact" }).children(email)
          )
        )
      ),
      SiteFooter(h)
    )
})
