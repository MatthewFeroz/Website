import { Schema } from "effect"
import { Head, UiSchema } from "effect/ui"
import { Html, HtmlHead } from "effect/ui/html"
import { Navbar } from "../components/Navbar.ts"
import { SiteFooter } from "../components/Footer.ts"
import { fontAwesome } from "../components/head.ts"

const external = { target: "_blank", rel: "noopener" }

export const Sponsorship = Html.component({
  name: "Sponsorship",
  model: Schema.Struct({}),
  message: UiSchema.TaggedEnum({})
}).make({
  init: () => ({}),
  update: {},
  head: () => [
    Head.title("Sponsorship | Matt Feroz"),
    HtmlHead.meta({ name: "description", content: "Sponsor a Matt Feroz video. Get in touch about your product, campaign, and timing." }),
    HtmlHead.link({ rel: "canonical", href: "https://matthewferoz.com/sponsorship" }),
    fontAwesome
  ],
  view: (h) =>
    h.div.class("page").children(
      Navbar(h, { props: {} }),
      h.main.class("sponsorship-page").children(
        h.article.class("sponsor-article").children(
          h.header.class("sponsor-header").children(h.h1("SPONSOR MATT"), h.p("Reach software engineers who build with AI.")),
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
          h.section(
            h.h2("WHY SPONSOR?"),
            h.p(
              "I make videos about AI, software, and the people building with them. My viewers are experienced software engineers, not beginners, and they're eager to learn, build, and ",
              h.em("try new tools"),
              "."
            )
          ),
          h.section(
            h.h2("WHAT I OFFER"),
            h.ul(
              h.li("Video sponsorships and integrations"),
              h.li("Social media promotion"),
              h.li("Long-term partnerships")
            )
          ),
          h.section(
            h.h2("SPONSOR WALL"),
            h.div.class("sponsor-wall").children(
              h.a.class("sponsor-short").attrs({ href: "https://www.youtube.com/watch?v=Aj461QwXe1U", ...external }).children(
                h.img.attrs({ src: "https://i.ytimg.com/vi/Aj461QwXe1U/maxresdefault.jpg", alt: "Train Your Own AI Model in 15 Mins, a video made with NVIDIA", width: "1280", height: "720", loading: "lazy", style: "object-position: 100% 50%" }),
                h.strong("NVIDIA")
              ),
              h.a.class("sponsor-short").attrs({ href: "https://www.youtube.com/shorts/SLct5ilqwUY", ...external }).children(
                h.img.attrs({ src: "https://i.ytimg.com/vi/SLct5ilqwUY/maxresdefault.jpg", alt: "Better outside in Vegas this December, a short made with Cloudflare", width: "1280", height: "720", loading: "lazy" }),
                h.strong("Cloudflare")
              ),
              h.a.class("sponsor-short").attrs({ href: "https://www.youtube.com/shorts/U0DlFMbRx2E", ...external }).children(
                h.img.attrs({ src: "https://i.ytimg.com/vi/U0DlFMbRx2E/oardefault.jpg", alt: "How Boot.dev Helped Me Go From Biomedical to Software Engineer, a short made with Boot.dev", width: "1080", height: "1920", loading: "lazy" }),
                h.strong("Boot.dev")
              )
            )
          ),
          h.section(
            h.h2("FEATURED ON GOOGLE CLOUD"),
            h.p(
              "I joined Google Cloud engineer Dani Zamora on ",
              h.em("AI Agent Clinic"),
              " to build an evaluation pipeline for a production AI agent."
            ),
            h.a.class("sponsor-feature").attrs({ href: "https://www.youtube.com/watch?v=wPdoZRbvaF4", target: "_blank", rel: "noopener" }).children(
              h.img.attrs({ src: "https://i.ytimg.com/vi/wPdoZRbvaF4/maxresdefault.jpg", alt: "Why Your AI Agent Fails in Production (And How to Catch It), on Google Cloud Tech", width: "1280", height: "720", loading: "lazy" }),
              " ",
              h.span("Why Your AI Agent Fails in Production (And How to Catch It) · Google Cloud Tech")
            )
          ),
          h.section(
            h.p(
              "Include your product, what you have in mind, and your campaign dates. You can also ",
              h.a.attrs({ href: "https://www.youtube.com/@MattFeroz/videos", target: "_blank", rel: "noopener" }).children("watch my videos"),
              " first."
            )
          ),
          h.div.class("sponsor-contact").children(
            "Email ",
            h.a.attr("href", "mailto:alivecompanybusiness@gmail.com?subject=Video%20sponsorship%20inquiry").children("alivecompanybusiness@gmail.com"),
            " for pricing and availability"
          )
        )
      ),
      SiteFooter(h)
    )
})
