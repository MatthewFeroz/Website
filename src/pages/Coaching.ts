import { Schema } from "effect"
import { Head, UiSchema } from "effect/ui"
import { Html, HtmlHead } from "effect/ui/html"
import { Navbar } from "../components/Navbar.ts"
import { SiteFooter } from "../components/Footer.ts"
import { fontAwesome } from "../components/head.ts"
import pageCss from "../styles/pages/coaching.css?url"

export const Coaching = Html.component({
  name: "Coaching",
  model: Schema.Struct({}),
  message: UiSchema.TaggedEnum({})
}).make({
  init: () => ({}),
  update: {},
  head: () => [
    Head.title("1:1 AI Coaching | Matt Feroz"),
    HtmlHead.meta({ name: "description", content: "Book a 1:1 AI coaching call with Matt Feroz. Pick a time and get personalized guidance on building, learning, and shipping with AI." }),
    fontAwesome,
    HtmlHead.link({ rel: "stylesheet", href: pageCss })
  ],
  view: (h) =>
    h.div.class("page").children(
      Navbar(h, { props: {} }),
      h.main(
        h.section.class("typeform-intro").children(
          h.div.class("typeform-intro-inner").children(
            h.h1("Book a 1:1 AI Coaching Call"),
            h.p(
              "Pick a time that works for you. We'll talk through what you're building, where you're stuck, and how to make AI actually work for your goals."
            )
          )
        ),
        h.section.class("cal-section").id("book").children(
          h.iframe.class("cal-embed").attrs({ src: "https://cal.com/matthew-feroz/15min", title: "Book a 15-minute AI Coaching Call", loading: "lazy" })
        )
      ),
      SiteFooter(h)
    )
})
