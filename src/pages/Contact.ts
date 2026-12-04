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
    HtmlHead.meta({ name: "description", content: "Contact Matt Feroz. Coaching, resources, and insights for aspiring software engineers." }),
    fontAwesome
  ],
  view: (h) =>
    h.div.class("page").children(
      Navbar(h, { props: { desktop: [
              { _tag: "Link", label: "Events", href: "/events" },
              { _tag: "Link", label: "Coaching", href: "/coaching" },
              { _tag: "Dropdown", label: "Learning", items: [{ label: "100 Hours Back AI Roadmap", href: "/roadmap" }] },
              { _tag: "Link", label: "Community", href: "https://www.skool.com/feroz-academy-1644", target: "_blank", rel: "noopener" },
              { _tag: "Link", label: "YouTube", href: "https://www.youtube.com/@MattFeroz", target: "_blank" },
              { _tag: "Link", label: "Newsletter", href: "/newsletter" }
            ], mobile: [
              { _tag: "Link", label: "Events", href: "/events" },
              { _tag: "Link", label: "Coaching", href: "/coaching" },
              { _tag: "Dropdown", label: "Learning", items: [{ label: "100 Hours Back AI Roadmap", href: "/roadmap" }] },
              { _tag: "Link", label: "Community", href: "https://www.skool.com/feroz-academy-1644", target: "_blank", rel: "noopener" },
              { _tag: "Link", label: "YouTube", href: "https://www.youtube.com/@MattFeroz", target: "_blank" },
              { _tag: "Link", label: "Newsletter", href: "/newsletter" }
            ], cta: { href: "https://form.typeform.com/to/VrRYF3dQ", full: "BOOK A FREE CALL", short: "BOOK", mobile: "BOOK A FREE CALL", target: "_blank", rel: "noopener", typeform: { id: "VrRYF3dQ", medium: "site-cta" }, mobileTypeform: { id: "VrRYF3dQ", medium: "site-cta-mobile" } } } }),
      h.section.class("hero").children(
        h.div.class("hero-inner").children(
          h.div.class("hero-image-wrapper").children(
            h.span.class("hero-glow"),
            " ",
            h.img.class("hero-image").attrs({ src: "/images/profile/profilepicture.webp", alt: "Profile" })
          ),
          h.div.class("hero-content").children(
            h.h1("Contact"),
            h.p("Reach out for coaching inquiries, collaborations, or general questions."),
            h.div.class("button-row").children(
              h.a.class("primary-button").attrs({ href: "https://form.typeform.com/to/VrRYF3dQ", target: "_blank", rel: "noopener" }).onMount(TypeformPopup({"id":"VrRYF3dQ","medium":"hero-cta"})).children("WORK WITH ME")
            )
          )
        )
      ),
      SiteFooter(h, [
              { label: "Sponsorship", href: "/sponsorship" },
              { label: "YouTube", href: "https://www.youtube.com/@MattFeroz", target: "_blank" },
              { label: "Instagram", href: "https://www.instagram.com/mattferoz", target: "_blank" },
              { label: "Newsletter", href: "/newsletter" },
              { label: "Community", href: "https://www.skool.com/feroz-academy-1644", target: "_blank", rel: "noopener" },
              { label: "Terms & Conditions", href: "/terms" },
              { label: "Privacy Policy", href: "/privacy" }
            ])
    )
})
