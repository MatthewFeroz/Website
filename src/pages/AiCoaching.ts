import { Schema } from "effect"
import { Head, UiSchema } from "effect/ui"
import { Html, HtmlHead } from "effect/ui/html"
import { Navbar } from "../components/Navbar.ts"
import { SiteFooter } from "../components/Footer.ts"
import { fontAwesome } from "../components/head.ts"

export const AiCoaching = Html.component({
  name: "AiCoaching",
  model: Schema.Struct({}),
  message: UiSchema.TaggedEnum({})
}).make({
  init: () => ({}),
  update: {},
  head: () => [
    Head.title("AI Coaching for Professionals | 1:1 AI Training by Industry | Matt Feroz"),
    HtmlHead.meta({ name: "description", content: "Private 1:1 AI coaching for high-performing professionals. Industry-specific AI training for lawyers, surgeons, CEOs, and executives with Matt Feroz." }),
    HtmlHead.meta({ name: "keywords", content: "AI coaching for professionals, AI coaching, 1:1 AI training, AI coaching for lawyers, AI coaching for surgeons, AI coaching for CEOs, AI coach" }),
    HtmlHead.meta({ property: "og:title", content: "AI Coaching for Professionals | 1:1 AI Training by Industry" }),
    HtmlHead.meta({ property: "og:description", content: "Industry-specific AI coaching for lawyers, surgeons, CEOs, and executives. Learn to use AI to save time and gain an unfair advantage." }),
    HtmlHead.meta({ property: "og:type", content: "website" }),
    HtmlHead.meta({ property: "og:url", content: "https://matthewferoz.com/ai-coaching" }),
    HtmlHead.link({ rel: "canonical", href: "https://matthewferoz.com/ai-coaching" }),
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
        h.section.class("hero hero-banner").children(
          h.img.class("hero-portrait hero-portrait--left").attrs({ src: "/images/profile/mattfull.webp", alt: "Matt Feroz" }),
          " ",
          h.img.class("hero-portrait hero-portrait--right").attrs({ src: "/images/profile/mattpresent.webp", alt: "Matt Feroz presenting" }),
          h.div.class("hero-inner").children(
            h.div.class("hero-content").children(
              h.h1("AI Coaching for Professionals"),
              h.h2(
                "Private 1:1 AI Training and Industry-Specific AI Coaching for Lawyers, Surgeons, CEOs, and High-Performing Executives Using ChatGPT and Claude"
              ),
              h.p(
                "Generic AI advice doesn't move the needle for high performers. I deliver personalized, industry-specific AI coaching that helps top professionals save time, make more money, and gain an unfair advantage in their field."
              ),
              h.div.class("button-row").children(h.a.class("primary-button").attr("href", "/coaching").children("BOOK A CONSULTATION"))
            )
          )
        ),
        h.section.class("about").children(
          h.div.class("about-inner").children(
            h.div.class("about-header").children(h.h2("What Is AI Coaching?")),
            h.div.class("about-body").children(
              h.div.class("about-content").children(
                h.p(
                  "AI coaching is private, hands-on training that teaches you how to use artificial intelligence tools — like ChatGPT, Claude, and AI agents — to do your most valuable work faster and better. Instead of generic courses, you get personalized 1:1 sessions built around your profession, your goals, and your real day-to-day workflow."
                ),
                h.p(
                  "As a software engineer with four years of hands-on AI experience, I help professionals cut through the hype and build practical, secure AI workflows that deliver results from the very first session."
                )
              )
            )
          )
        ),
        h.section.class("help").children(
          h.div.class("help-inner").children(
            h.div.class("help-header").children(
              h.h2("Ready to Get Started With AI Coaching?"),
              h.p("Book a free consultation and get a tailored AI plan for your profession.")
            ),
            h.div.class("button-row").attr("style", "justify-content: center;").children(h.a.class("primary-button").attr("href", "/coaching").children("BOOK A FREE CALL"))
          )
        )
      ),
      SiteFooter(h, [
              { label: "Sponsorship", href: "/sponsorship" },
              { label: "YouTube", href: "https://www.youtube.com/@MattFeroz", target: "_blank" },
              { label: "Instagram", href: "https://www.instagram.com/mattferoz", target: "_blank" },
              { label: "Community", href: "https://www.skool.com/feroz-academy-1644", target: "_blank", rel: "noopener" },
              { label: "Newsletter", href: "/newsletter" },
              { label: "Privacy Policy", href: "/privacy" },
              { label: "Terms", href: "/terms" }
            ])
    )
})
