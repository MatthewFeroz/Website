import { Schema } from "effect"
import { Head, UiSchema } from "effect/ui"
import { Html, HtmlHead } from "effect/ui/html"
import { Navbar } from "../components/Navbar.ts"
import { SiteFooter } from "../components/Footer.ts"
import { TypeformPopup } from "../components/Typeform.ts"
import { fontAwesome } from "../components/head.ts"

export const Guide = Html.component({
  name: "Guide",
  model: Schema.Struct({}),
  message: UiSchema.TaggedEnum({})
}).make({
  init: () => ({}),
  update: {},
  head: () => [
    Head.title("Learning | Matt Feroz"),
    HtmlHead.meta({ name: "description", content: "Learn coding interview patterns, Python fundamentals, and more with Matt Feroz. Stay consistent, get interview-ready." }),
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
            h.h1("Learning"),
            h.p(
              "My structured plan to help you stay consistent and get interview-ready. Practice with the Learning portal covering LeetCode patterns, Python fundamentals, and more."
            ),
            h.div.class("button-row").children(
              h.a.class("primary-button").attr("href", "/quizzes").children("ACCESS LEARNING PORTAL"),
              " ",
              h.a.class("secondary-button").attrs({ href: "https://form.typeform.com/to/VrRYF3dQ", target: "_blank", rel: "noopener" }).onMount(TypeformPopup({"id":"VrRYF3dQ","medium":"hero-cta"})).children("WORK WITH ME")
            )
          )
        )
      ),
      h.section.class("help").children(
        h.div.class("help-inner").children(
          h.div.class("help-header").children(
            h.h1("How AI Works"),
            h.p(
              "Explore howaiworks.io for a separate resource focused on understanding AI concepts in a clear, practical way."
            )
          ),
          h.div.class("button-row").attr("style", "justify-content: center;").children(
            h.a.class("primary-button").attrs({ href: "https://www.howaiworks.io/", target: "_blank", rel: "noopener" }).children("VISIT HOWAIWORKS.IO")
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
