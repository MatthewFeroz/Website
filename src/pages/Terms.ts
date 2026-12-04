import { Schema } from "effect"
import { Head, UiSchema } from "effect/ui"
import { Html, HtmlHead } from "effect/ui/html"
import { Navbar } from "../components/Navbar.ts"
import { SiteFooter } from "../components/Footer.ts"
import { fontAwesome } from "../components/head.ts"

export const Terms = Html.component({
  name: "Terms",
  model: Schema.Struct({}),
  message: UiSchema.TaggedEnum({})
}).make({
  init: () => ({}),
  update: {},
  head: () => [
    Head.title("Terms & Conditions | Matt Feroz"),
    HtmlHead.meta({ name: "description", content: "Terms and conditions for using the Matt Feroz website and related services." }),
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
      h.main(
        h.section.class("legal-hero").children(
          h.div.class("legal-hero-inner").children(
            h.span.class("legal-kicker").children("Legal"),
            h.h1.class("legal-title").children("Terms & Conditions"),
            h.p.class("legal-subtitle").children(
              "These terms govern your use of this website and any information, coaching-related content, downloads, or services made available through it."
            )
          )
        ),
        h.section.class("legal-content").children(
          h.div.class("legal-content-inner").children(
            h.article.class("legal-card").children(
              h.p.class("legal-meta").children("Last updated: April 23, 2026"),
              h.h2("Use of this website"),
              h.p(
                "By accessing this website, you agree to use it only for lawful purposes and in a way that does not harm the website, its visitors, or its services."
              ),
              h.h2("Content and information"),
              h.p(
                "The material on this website is provided for general informational and educational purposes. It is not a guarantee of results, employment, compensation, or any specific outcome."
              ),
              h.h2("Intellectual property"),
              h.p(
                "Unless otherwise stated, the content on this website, including text, branding, graphics, downloads, videos, and other materials, is owned by or licensed to Matt Feroz and may not be copied, redistributed, or reused without permission."
              ),
              h.h2("User submissions"),
              h.p(
                "If you submit information through a form, email, purchase flow, or similar channel, you agree that the information you provide is accurate and that you have the right to provide it."
              ),
              h.h2("Third-party services"),
              h.p(
                "This website may link to or rely on third-party services such as payment processors, analytics providers, embedded forms, email platforms, and social platforms. Those services operate under their own terms and privacy practices."
              ),
              h.h2("Purchases and coaching services"),
              h.p(
                "If products, downloads, memberships, or coaching services are offered through this website, all sales, availability, pricing, access terms, and refund terms may be updated at any time. Additional terms may apply to specific offers."
              ),
              h.h2("No warranty"),
              h.p(
                "This website and its contents are provided on an \"as is\" and \"as available\" basis without warranties of any kind, to the fullest extent permitted by law."
              ),
              h.h2("Limitation of liability"),
              h.p(
                "To the fullest extent permitted by law, Matt Feroz will not be liable for any indirect, incidental, special, consequential, or punitive damages arising out of your use of this website or reliance on its content."
              ),
              h.h2("Changes to these terms"),
              h.p(
                "These terms may be updated from time to time. Continued use of the website after changes are posted means you accept the updated terms."
              ),
              h.h2("Contact"),
              h.p(
                "If you have questions about these terms, please use the contact options available on ",
                h.a.attr("href", "/contact").children("the contact page"),
                "."
              )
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
