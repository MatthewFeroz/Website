import { Schema } from "effect"
import { Head, UiSchema } from "effect/ui"
import { Html, HtmlHead } from "effect/ui/html"
import { Navbar } from "../components/Navbar.ts"
import { SiteFooter } from "../components/Footer.ts"
import { fontAwesome } from "../components/head.ts"

export const Privacy = Html.component({
  name: "Privacy",
  model: Schema.Struct({}),
  message: UiSchema.TaggedEnum({})
}).make({
  init: () => ({}),
  update: {},
  head: () => [
    Head.title("Privacy Policy | Matt Feroz"),
    HtmlHead.meta({ name: "description", content: "Privacy policy for the Matt Feroz website and related services." }),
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
            h.h1.class("legal-title").children("Privacy Policy"),
            h.p.class("legal-subtitle").children(
              "This policy explains the basic types of information this website may collect, how that information may be used, and the choices available to visitors."
            )
          )
        ),
        h.section.class("legal-content").children(
          h.div.class("legal-content-inner").children(
            h.article.class("legal-card").children(
              h.p.class("legal-meta").children("Last updated: April 23, 2026"),
              h.h2("Information collected"),
              h.p(
                "This website may collect information you voluntarily provide, such as your name, email address, phone number, form responses, payment-related metadata, or other details you submit through forms, bookings, purchases, or contact requests."
              ),
              h.h2("Automatically collected information"),
              h.p(
                "This website may also collect limited technical information automatically, including IP address, browser type, device information, referral source, page visits, and interaction data through analytics and similar tools."
              ),
              h.h2("How information may be used"),
              h.ul(
                h.li("To provide and improve the website, content, offers, and user experience."),
                h.li("To respond to inquiries, bookings, applications, or support requests."),
                h.li("To process purchases, provide access, and deliver related communications."),
                h.li("To understand traffic, engagement, and performance through analytics."),
                h.li("To send updates or marketing communications where permitted.")
              ),
              h.h2("Cookies and analytics"),
              h.p(
                "This website may use cookies, analytics tools, embedded forms, and similar technologies to understand how visitors use the site and to support core functionality."
              ),
              h.h2("Third-party services"),
              h.p(
                "This website may rely on third-party providers such as payment processors, analytics platforms, form providers, email services, video platforms, and hosting providers. Those providers may process data according to their own privacy policies."
              ),
              h.h2("Data sharing"),
              h.p(
                "Personal information is not sold. Information may be shared with service providers and tools necessary to operate the website, process transactions, deliver services, or comply with legal obligations."
              ),
              h.h2("Data retention"),
              h.p(
                "Information may be retained for as long as reasonably necessary to operate the website, provide services, maintain records, resolve disputes, and comply with legal requirements."
              ),
              h.h2("Your choices"),
              h.p(
                "You may choose not to submit personal information through the website. If you want to request updates or deletion of information you have provided, use the contact options on ",
                h.a.attr("href", "/contact").children("the contact page"),
                "."
              ),
              h.h2("Policy updates"),
              h.p(
                "This privacy policy may be updated from time to time. The latest version posted on this page will apply going forward."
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
