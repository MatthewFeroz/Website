import { Schema } from "effect"
import { Head, UiSchema } from "effect/ui"
import { Html, HtmlHead } from "effect/ui/html"
import { Navbar } from "../components/Navbar.ts"
import { SiteFooter } from "../components/Footer.ts"
import { TypeformPopup } from "../components/Typeform.ts"
import { fontAwesome } from "../components/head.ts"

export const Contact = Html.component({
  name: "Contact",
  model: Schema.Struct({}),
  message: UiSchema.TaggedEnum({})
}).make({
  init: () => ({}),
  update: {},
  head: () => [
    Head.title("Contact | Matt Feroz"),
    HtmlHead.meta({ name: "description", content: "Contact Matt Feroz for developer video sponsorships, coaching and general inquiries." }),
    fontAwesome
  ],
  view: (h) =>
    h.div.class("page").children(
      Navbar(h, { props: {} }),
      h.section.class("hero").children(
        h.div.class("hero-inner").children(
          h.div.class("hero-image-wrapper").children(
            h.span.class("hero-glow"),
            " ",
            h.img.class("hero-image").attrs({ src: "/images/profile/profilepicture.webp", alt: "Profile" })
          ),
          h.div.class("hero-content").children(
            h.h1("Contact"),
            h.p("For YouTube partnerships, see previous campaigns and request a quote. For coaching and general questions, use the contact form."),
            h.div.class("button-row").children(
              h.a.class("primary-button").attr("href", "/sponsorship").children("SPONSOR A VIDEO"),
              h.a.class("secondary-button").attrs({ href: "https://form.typeform.com/to/VrRYF3dQ", target: "_blank", rel: "noopener" }).onMount(TypeformPopup({"id":"VrRYF3dQ","medium":"hero-cta"})).children("CONTACT FORM")
            )
          )
        )
      ),
      SiteFooter(h)
    )
})
