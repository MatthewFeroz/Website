import { Schema } from "effect"
import { Head } from "effect/ui"
import { Html, HtmlHead } from "effect/ui/html"
import { FaqMessage, toggleFaq } from "../components/Faq.ts"
import { Navbar } from "../components/Navbar.ts"
import { SiteFooter } from "../components/Footer.ts"
import { fontAwesome } from "../components/head.ts"

export const AiCoachingCeos = Html.component({
  name: "AiCoachingCeos",
  model: Schema.Struct({ openFaqs: Schema.Array(Schema.Number) }),
  message: FaqMessage
}).make({
  init: () => ({ openFaqs: [] }),
  update: { ToggledFaq: ($, { index }) => $.evolve({ openFaqs: toggleFaq($.model.openFaqs, index) }) },
  head: () => [
    HtmlHead.jsonLd({"@context": "https://schema.org", "@type": "Service", "name": "AI Coaching for CEOs and Executives", "serviceType": "AI coaching and training for CEOs, executives, and founders", "provider": {"@type": "Person", "name": "Matt Feroz", "url": "https://matthewferoz.com/"}, "areaServed": "Worldwide", "description": "Private 1:1 AI coaching for CEOs, executives, and founders covering AI strategy, executive productivity, decision-making, and company-wide AI adoption with tools like ChatGPT and Claude."}),
    Head.title("AI Coaching for CEOs & Executives | 1:1 AI Training for Business Leaders | Matt Feroz"),
    HtmlHead.meta({ name: "description", content: "AI coaching for CEOs, executives, and founders. Learn how to use AI tools like ChatGPT and Claude for strategy, decision-making, and productivity with private 1:1 AI training from Matt Feroz." }),
    HtmlHead.meta({ name: "keywords", content: "AI coaching for CEOs, AI training for executives, AI for business leaders, AI for founders, ChatGPT for executives, Claude for business, AI executive coaching, AI strategy coaching" }),
    HtmlHead.meta({ property: "og:title", content: "AI Coaching for CEOs & Executives | 1:1 AI Training for Business Leaders" }),
    HtmlHead.meta({ property: "og:description", content: "Private AI coaching for CEOs, executives, and founders. Use AI for strategy, productivity, and smarter decisions across your company." }),
    HtmlHead.meta({ property: "og:type", content: "website" }),
    HtmlHead.meta({ property: "og:url", content: "https://matthewferoz.com/ai-coaching-for-ceos" }),
    HtmlHead.link({ rel: "canonical", href: "https://matthewferoz.com/ai-coaching-for-ceos" }),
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
              h.h1("AI Coaching for CEOs & Executives"),
              h.h2(
                "Private 1:1 AI Training for Business Leaders, Founders, AI Strategy, Executive Productivity, and Company-Wide AI Adoption Using ChatGPT and Claude"
              ),
              h.p(
                "Lead your company into the AI era with confidence. I help CEOs, executives, and founders learn how to use artificial intelligence for sharper strategy, faster decisions, and a real competitive advantage — then roll it out across their teams."
              ),
              h.div.class("button-row").children(h.a.class("primary-button").attr("href", "/coaching").children("BOOK A CONSULTATION"))
            )
          )
        ),
        h.section.class("about").children(
          h.div.class("about-inner").children(
            h.div.class("about-header").children(h.h2("What Is AI Coaching for CEOs and Executives?")),
            h.div.class("about-body").children(
              h.div.class("about-content").children(
                h.p(
                  "AI coaching for CEOs and executives is private, hands-on training that teaches business leaders how to use artificial intelligence tools — like ChatGPT, Claude, and AI agents — to think faster, decide better, and lead an AI-ready organization. Instead of theoretical webinars, you get personalized 1:1 sessions built around your role, your company, and the decisions on your desk right now."
                ),
                h.p(
                  "As a software engineer with four years of hands-on AI experience, I cut through the hype and show you what AI can and can't do for your business. From drafting board memos and analyzing reports to pressure-testing strategy and building an AI adoption roadmap for your teams, you'll learn how to turn AI into measurable leverage across your company."
                )
              )
            )
          )
        ),
        h.section.class("help").children(
          h.div.class("help-inner").children(
            h.div.class("help-header").children(
              h.h2("How AI Gives CEOs and Executives a Competitive Edge"),
              h.p("Practical AI workflows for business leaders, founders, and senior executives.")
            ),
            h.div.class("help-cards").children(
              h.article.class("help-card").children(
                h.div.class("help-card-content").children(
                  h.h3("Smarter Strategy & Decisions"),
                  h.p(
                    "Use AI as a thinking partner to analyze data, model scenarios, and pressure-test big decisions before you make them."
                  )
                )
              ),
              h.article.class("help-card").children(
                h.div.class("help-card-content").children(
                  h.h3("Executive Productivity"),
                  h.p(
                    "Draft emails, memos, and board decks in minutes, prep for meetings instantly, and protect your most valuable resource — your time."
                  )
                )
              ),
              h.article.class("help-card").children(
                h.div.class("help-card-content").children(
                  h.h3("Company-Wide AI Adoption"),
                  h.p(
                    "Build a clear AI roadmap and lead adoption across departments so your whole organization moves faster, not just you."
                  )
                )
              )
            )
          )
        ),
        h.section.class("faq home-faq").children(
          h.div.class("faq-inner").children(
            h.div.class("faq-header").children(h.h2("AI Coaching for CEOs & Executives — FAQs")),
            h.div.class("faq-list").children(
              h.div.class("faq-item", model.openFaqs.includes(0) && "active").children(
                h.button.class("faq-question").attrs({ type: "button", "aria-expanded": model.openFaqs.includes(0) ? "true" : "false" }).on("click", FaqMessage.ToggledFaq({ index: 0 })).children(
                  h.span("I'm busy — how much time does this take?"),
                  " ",
                  h.span.class("faq-icon").attr("aria-hidden", "true").children("+")
                ),
                h.div.class("faq-answer").children(
                  h.p(
                    "Sessions are built around your schedule and designed to pay for themselves in saved time. Most executives see immediate wins in the first session and quickly recover hours each week that used to go to email, prep, and reporting."
                  )
                )
              ),
              h.div.class("faq-item", model.openFaqs.includes(1) && "active").children(
                h.button.class("faq-question").attrs({ type: "button", "aria-expanded": model.openFaqs.includes(1) ? "true" : "false" }).on("click", FaqMessage.ToggledFaq({ index: 1 })).children(
                  h.span("Do I need a technical background?"),
                  " ",
                  h.span.class("faq-icon").attr("aria-hidden", "true").children("+")
                ),
                h.div.class("faq-answer").children(
                  h.p(
                    "No. My job is to translate AI into plain business language and practical workflows. You don't need to code — you need to know what's possible, what's worth your attention, and how to lead your team through it."
                  )
                )
              ),
              h.div.class("faq-item", model.openFaqs.includes(2) && "active").children(
                h.button.class("faq-question").attrs({ type: "button", "aria-expanded": model.openFaqs.includes(2) ? "true" : "false" }).on("click", FaqMessage.ToggledFaq({ index: 2 })).children(
                  h.span("Can you help my leadership team adopt AI too?"),
                  " ",
                  h.span.class("faq-icon").attr("aria-hidden", "true").children("+")
                ),
                h.div.class("faq-answer").children(
                  h.p(
                    "Yes. Beyond 1:1 executive coaching, I help leadership teams and entire companies roll out AI safely and consistently — with a clear strategy, guardrails, and training. Book a call and we'll scope the right engagement for your organization."
                  )
                )
              )
            )
          )
        ),
        h.section.class("help").children(
          h.div.class("help-inner").children(
            h.div.class("help-header").children(
              h.h2("Ready to Lead With AI?"),
              h.p("Book a free consultation and get a tailored AI strategy for you and your company.")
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


