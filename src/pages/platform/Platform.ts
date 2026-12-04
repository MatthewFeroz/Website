import { Schema } from "effect"
import { Head } from "effect/ui"
import { Html, HtmlHead } from "effect/ui/html"
import { FaqMessage, toggleFaq } from "../../components/Faq.ts"
import { Navbar } from "../../components/Navbar.ts"
import { SiteFooter } from "../../components/Footer.ts"
import { fontAwesome } from "../../components/head.ts"

export const Platform = Html.component({
  name: "Platform",
  model: Schema.Struct({ openFaqs: Schema.Array(Schema.Number) }),
  message: FaqMessage
}).make({
  init: () => ({ openFaqs: [] }),
  update: { ToggledFaq: ($, { index }) => $.evolve({ openFaqs: toggleFaq($.model.openFaqs, index) }) },
  head: () => [
    Head.title("Quiz Platform | Matt Feroz"),
    HtmlHead.meta({ name: "description", content: "Access the ultimate quiz platform to prepare for your software engineering interviews." }),
    fontAwesome
  ],
  view: (h, model) =>
    h.div.class("page").children(
      Navbar(h, { props: { desktop: [
              { _tag: "Link", label: "Coaching", href: "/coaching" },
              { _tag: "Link", label: "YouTube", href: "https://www.youtube.com/@MattFeroz", target: "_blank" },
              { _tag: "Link", label: "Instagram", href: "https://www.instagram.com/alivecomp/", target: "_blank" },
              { _tag: "Link", label: "Contact", href: "/contact" }
            ], mobile: [
              { _tag: "Link", label: "Coaching", href: "/coaching" },
              { _tag: "Link", label: "YouTube", href: "https://www.youtube.com/@MattFeroz", target: "_blank" },
              { _tag: "Link", label: "Instagram", href: "https://www.instagram.com/alivecomp/", target: "_blank" },
              { _tag: "Link", label: "Contact", href: "/contact" }
            ], cta: { href: "https://form.typeform.com/to/VrRYF3dQ", full: "BOOK A FREE CALL", short: "BOOK", mobile: "BOOK A FREE CALL", target: "_blank", rel: "noopener", typeform: { id: "VrRYF3dQ", medium: "site-cta" }, mobileTypeform: { id: "VrRYF3dQ", medium: "site-cta-mobile" } } } }),
      h.main(
        h.section.class("hero").children(
          h.div.class("hero-inner").children(
            h.div.class("hero-content").attr("style", "flex: 1 1 100%; text-align: center;").children(
              h.h1("Quiz Platform Access"),
              h.p(
                "Get access to our comprehensive quiz platform designed to help you prepare for software engineering interviews. Practice with curated questions, track your progress, and build the confidence you need to succeed."
              ),
              h.div.class("button-row").attr("style", "justify-content: center;").children(
                h.a.class("primary-button").id("buy-now-hero").attr("href", "https://buy.stripe.com/4gM8wQcg06aqeI40gQ8og00").children("BUY NOW - $20")
              )
            )
          )
        ),
        h.section.class("what-you-get").children(
          h.div.class("what-inner").children(
            h.div.class("what-header").children(h.h1("What You'll Get"), h.p("Everything you need to ace your technical interviews")),
            h.div.class("what-cards").children(
              h.article.class("what-card").children(
                h.div.class("what-image-wrapper").children(h.i.class("fas fa-laptop-code").attr("style", "font-size: 4rem; color: var(--brand);")),
                h.h3("Practice Questions"),
                h.p("Hundreds of curated questions covering data structures, algorithms, and system design.")
              ),
              h.article.class("what-card").children(
                h.div.class("what-image-wrapper").children(h.i.class("fas fa-chart-line").attr("style", "font-size: 4rem; color: var(--brand);")),
                h.h3("Progress Tracking"),
                h.p("Monitor your improvement over time with detailed analytics and performance insights.")
              ),
              h.article.class("what-card").children(
                h.div.class("what-image-wrapper").children(h.i.class("fas fa-graduation-cap").attr("style", "font-size: 4rem; color: var(--brand);")),
                h.h3("Expert Explanations"),
                h.p("Learn from detailed explanations and walkthroughs for every question.")
              )
            )
          )
        ),
        h.section.class("faq").children(
          h.div.class("faq-inner").children(
            h.div.class("faq-header").children(h.h1("Frequently Asked Questions")),
            h.div.class("faq-list").children(
              h.div.class("faq-item", model.openFaqs.includes(0) && "active").children(
                h.button.class("faq-question").attrs({ type: "button", "aria-expanded": model.openFaqs.includes(0) ? "true" : "false" }).on("click", FaqMessage.ToggledFaq({ index: 0 })).children("How do I access the platform after purchase? ", h.span.class("faq-icon").children("+")),
                h.div.class("faq-answer").children(
                  h.p(
                    "After completing your purchase, you'll be redirected to a success page with instructions and a link to access the platform immediately."
                  )
                )
              ),
              h.div.class("faq-item", model.openFaqs.includes(1) && "active").children(
                h.button.class("faq-question").attrs({ type: "button", "aria-expanded": model.openFaqs.includes(1) ? "true" : "false" }).on("click", FaqMessage.ToggledFaq({ index: 1 })).children("Is this a one-time payment or subscription? ", h.span.class("faq-icon").children("+")),
                h.div.class("faq-answer").children(h.p("This is a one-time payment that gives you lifetime access to the quiz platform."))
              ),
              h.div.class("faq-item", model.openFaqs.includes(2) && "active").children(
                h.button.class("faq-question").attrs({ type: "button", "aria-expanded": model.openFaqs.includes(2) ? "true" : "false" }).on("click", FaqMessage.ToggledFaq({ index: 2 })).children("What payment methods are accepted? ", h.span.class("faq-icon").children("+")),
                h.div.class("faq-answer").children(
                  h.p(
                    "We accept all major credit cards, debit cards, and other payment methods through our secure Stripe checkout."
                  )
                )
              )
            )
          )
        ),
        h.section.class("help").attr("style", "text-align: center;").children(
          h.div.class("help-inner").children(
            h.div.class("help-header").children(
              h.h1("Ready to Level Up?"),
              h.p.attr("style", "color: #cbd5e1; max-width: 600px; margin: 0 auto 2rem;").children("Get instant access to the quiz platform and start preparing for your dream job today.")
            ),
            h.div.class("button-row").attr("style", "justify-content: center;").children(
              h.a.class("primary-button").id("buy-now-footer").attr("href", "https://buy.stripe.com/4gM8wQcg06aqeI40gQ8og00").children("GET ACCESS NOW")
            )
          )
        )
      ),
      SiteFooter(h, [
              { label: "Sponsorship", href: "/sponsorship" },
              { label: "YouTube", href: "https://www.youtube.com/@MattFeroz", target: "_blank" },
              { label: "Instagram", href: "https://www.instagram.com/alivecomp/", target: "_blank" },
              { label: "Contact", href: "/contact" },
              { label: "Terms & Conditions", href: "/terms" },
              { label: "Privacy Policy", href: "/privacy" }
            ])
    )
})

