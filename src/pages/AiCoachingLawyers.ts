import { Schema } from "effect"
import { Head } from "effect/ui"
import { Html, HtmlHead } from "effect/ui/html"
import { FaqMessage, toggleFaq } from "../components/Faq.ts"
import { Navbar } from "../components/Navbar.ts"
import { SiteFooter } from "../components/Footer.ts"
import { fontAwesome } from "../components/head.ts"

export const AiCoachingLawyers = Html.component({
  name: "AiCoachingLawyers",
  model: Schema.Struct({ openFaqs: Schema.Array(Schema.Number) }),
  message: FaqMessage
}).make({
  init: () => ({ openFaqs: [] }),
  update: { ToggledFaq: ($, { index }) => $.evolve({ openFaqs: toggleFaq($.model.openFaqs, index) }) },
  head: () => [
    HtmlHead.jsonLd({"@context": "https://schema.org", "@type": "Service", "name": "AI Coaching for Lawyers", "serviceType": "AI coaching and training for attorneys and law firms", "provider": {"@type": "Person", "name": "Matt Feroz", "url": "https://matthewferoz.com/"}, "areaServed": "Worldwide", "description": "Private 1:1 AI coaching for lawyers and attorneys covering legal research, document drafting, contract review, and AI workflow automation with tools like ChatGPT and Claude."}),
    Head.title("AI Coaching for Lawyers | 1:1 AI Training for Attorneys | Matt Feroz"),
    HtmlHead.meta({ name: "description", content: "AI coaching for lawyers and attorneys. Learn how to use AI tools like ChatGPT and Claude for legal research, drafting, and document review with private 1:1 AI training from Matt Feroz." }),
    HtmlHead.meta({ name: "keywords", content: "AI coaching for lawyers, AI training for attorneys, AI for legal professionals, legal AI tools, ChatGPT for lawyers, Claude for law firms, AI coach for law firms" }),
    HtmlHead.meta({ property: "og:title", content: "AI Coaching for Lawyers | 1:1 AI Training for Attorneys" }),
    HtmlHead.meta({ property: "og:description", content: "Private AI coaching for lawyers and law firms. Save billable hours with AI for legal research, drafting, and contract review." }),
    HtmlHead.meta({ property: "og:type", content: "website" }),
    HtmlHead.meta({ property: "og:url", content: "https://matthewferoz.com/ai-coaching-for-lawyers" }),
    HtmlHead.link({ rel: "canonical", href: "https://matthewferoz.com/ai-coaching-for-lawyers" }),
    fontAwesome
  ],
  view: (h, model) =>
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
              h.h1("AI Coaching for Lawyers & Attorneys"),
              h.h2(
                "Private 1:1 AI Training for Law Firms, Legal Research, Contract Drafting, and Document Review Using ChatGPT and Claude"
              ),
              h.p(
                "Reclaim billable hours and gain an unfair advantage in the courtroom and the boardroom. I help attorneys, partners, and in-house counsel learn exactly how to put artificial intelligence to work in their legal practice — safely and effectively."
              ),
              h.div.class("button-row").children(h.a.class("primary-button").attr("href", "/coaching").children("BOOK A CONSULTATION"))
            )
          )
        ),
        h.section.class("about").children(
          h.div.class("about-inner").children(
            h.div.class("about-header").children(h.h2("What Is AI Coaching for Lawyers?")),
            h.div.class("about-body").children(
              h.div.class("about-content").children(
                h.p(
                  "AI coaching for lawyers is private, hands-on training that teaches attorneys how to use artificial intelligence tools — like ChatGPT, Claude, and legal AI assistants — to do high-value legal work faster and more accurately. Instead of generic online courses, you get personalized 1:1 sessions built around your real cases, your practice area, and your firm's workflows."
                ),
                h.p(
                  "As a software engineer with four years of hands-on AI experience, I translate complex AI concepts into practical, secure workflows that fit the realities of legal work. From legal research and case summaries to contract drafting, deposition prep, and discovery review, you'll learn how to delegate the repetitive work to AI while keeping your professional judgment firmly in control."
                )
              )
            )
          )
        ),
        h.section.class("help").children(
          h.div.class("help-inner").children(
            h.div.class("help-header").children(
              h.h2("How AI Saves Lawyers Time and Increases Billable Value"),
              h.p("Practical AI workflows for attorneys, partners, and in-house legal teams.")
            ),
            h.div.class("help-cards").children(
              h.article.class("help-card").children(
                h.div.class("help-card-content").children(
                  h.h3("Faster Legal Research"),
                  h.p(
                    "Summarize case law, statutes, and lengthy filings in minutes, then verify with confidence instead of reading hundreds of pages by hand."
                  )
                )
              ),
              h.article.class("help-card").children(
                h.div.class("help-card-content").children(
                  h.h3("Smarter Contract Drafting & Review"),
                  h.p(
                    "Draft, redline, and compare contracts and agreements with AI assistance while you focus on strategy and risk."
                  )
                )
              ),
              h.article.class("help-card").children(
                h.div.class("help-card-content").children(
                  h.h3("Discovery & Document Review"),
                  h.p(
                    "Use AI to organize, tag, and surface key facts across large document sets so nothing important slips through."
                  )
                )
              )
            )
          )
        ),
        h.section.class("faq home-faq").children(
          h.div.class("faq-inner").children(
            h.div.class("faq-header").children(h.h2("AI Coaching for Lawyers — FAQs")),
            h.div.class("faq-list").children(
              h.div.class("faq-item", model.openFaqs.includes(0) && "active").children(
                h.button.class("faq-question").attrs({ type: "button", "aria-expanded": model.openFaqs.includes(0) ? "true" : "false" }).on("click", FaqMessage.ToggledFaq({ index: 0 })).children(
                  h.span("Is AI safe and ethical to use in a legal practice?"),
                  " ",
                  h.span.class("faq-icon").attr("aria-hidden", "true").children("+")
                ),
                h.div.class("faq-answer").children(
                  h.p(
                    "Yes — when used correctly. A core part of my coaching is teaching attorneys how to use AI responsibly: protecting client confidentiality, avoiding the disclosure of privileged information, and always verifying AI output. You stay accountable for the final work product; AI just removes the busywork."
                  )
                )
              ),
              h.div.class("faq-item", model.openFaqs.includes(1) && "active").children(
                h.button.class("faq-question").attrs({ type: "button", "aria-expanded": model.openFaqs.includes(1) ? "true" : "false" }).on("click", FaqMessage.ToggledFaq({ index: 1 })).children(
                  h.span("Do I need to be technical to benefit from AI coaching?"),
                  " ",
                  h.span.class("faq-icon").attr("aria-hidden", "true").children("+")
                ),
                h.div.class("faq-answer").children(
                  h.p(
                    "Not at all. Most lawyers I work with have never written a line of code. I meet you where you are and build practical workflows around the tools you already use, so you see results from the very first session."
                  )
                )
              ),
              h.div.class("faq-item", model.openFaqs.includes(2) && "active").children(
                h.button.class("faq-question").attrs({ type: "button", "aria-expanded": model.openFaqs.includes(2) ? "true" : "false" }).on("click", FaqMessage.ToggledFaq({ index: 2 })).children(
                  h.span("Can you train my whole law firm or legal team?"),
                  " ",
                  h.span.class("faq-icon").attr("aria-hidden", "true").children("+")
                ),
                h.div.class("faq-answer").children(
                  h.p(
                    "Absolutely. I offer both 1:1 coaching and team training for firms that want to roll out AI consistently and securely across associates, partners, and support staff. Book a call and we'll scope what fits your firm."
                  )
                )
              )
            )
          )
        ),
        h.section.class("help").children(
          h.div.class("help-inner").children(
            h.div.class("help-header").children(
              h.h2("Ready to Bring AI Into Your Legal Practice?"),
              h.p("Book a free consultation and get a tailored AI plan for your law firm.")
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


