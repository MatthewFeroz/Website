import { Schema } from "effect"
import { Head, UiSchema } from "effect/ui"
import { Html, HtmlHead } from "effect/ui/html"
import { EmbedKitForm } from "../components/KitForm.ts"
import { Navbar } from "../components/Navbar.ts"
import { SiteFooter } from "../components/Footer.ts"
import { TypeformPopup } from "../components/Typeform.ts"
import { fontAwesome } from "../components/head.ts"
import pageCss from "../styles/pages/resume.css?url"

export const Resume = Html.component({
  name: "Resume",
  model: Schema.Struct({}),
  message: UiSchema.TaggedEnum({})
}).make({
  init: () => ({}),
  update: {},
  head: () => [
    Head.title("Resume | Matt Feroz"),
    HtmlHead.meta({ name: "description", content: "Coaching with Matt Feroz. Engineering confidence and interview success for aspiring software engineers." }),
    fontAwesome,
    HtmlHead.link({ rel: "stylesheet", href: pageCss })
  ],
  view: (h) =>
    h.div.class("page").children(
      Navbar(h, { props: {} }),
      h.section.class("resume-hero").children(h.div.class("resume-hero-inner").children(h.div.class("kit-embed").onMount(EmbedKitForm({ uid: "e64fad7850", src: "https://alive-company.kit.com/e64fad7850/index.js" })))),
      h.section.class("help").children(
        h.div.class("help-inner").children(
          h.div.class("help-header").children(
            h.h2("Tired of feeling uncertain about your resume?"),
            h.p(
              "Stop second-guessing yourself. Get personalized feedback and a clear roadmap to a resume that actually gets you interviews."
            ),
            h.div.class("button-row").children(
              h.a.class("primary-button").attrs({ href: "https://form.typeform.com/to/VrRYF3dQ", target: "_blank", rel: "noopener" }).onMount(TypeformPopup({"id":"VrRYF3dQ","medium":"resume-help-cta"})).children("GET PERSONALIZED HELP")
            )
          )
        )
      ),
      SiteFooter(h)
    )
})

