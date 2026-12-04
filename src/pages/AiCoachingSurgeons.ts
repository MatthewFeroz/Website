import { Schema } from "effect"
import { Head } from "effect/ui"
import { Html, HtmlHead } from "effect/ui/html"
import { FaqMessage, toggleFaq } from "../components/Faq.ts"
import { Navbar } from "../components/Navbar.ts"
import { SiteFooter } from "../components/Footer.ts"
import { fontAwesome } from "../components/head.ts"

export const AiCoachingSurgeons = Html.component({
  name: "AiCoachingSurgeons",
  model: Schema.Struct({ openFaqs: Schema.Array(Schema.Number) }),
  message: FaqMessage
}).make({
  init: () => ({ openFaqs: [] }),
  update: { ToggledFaq: ($, { index }) => $.evolve({ openFaqs: toggleFaq($.model.openFaqs, index) }) },
  head: () => [
    HtmlHead.jsonLd({"@context": "https://schema.org", "@type": "Service", "name": "AI Coaching for Surgeons", "serviceType": "AI coaching and training for surgeons, doctors, and physicians", "provider": {"@type": "Person", "name": "Matt Feroz", "url": "https://matthewferoz.com/"}, "areaServed": "Worldwide", "description": "Private 1:1 AI coaching for surgeons and physicians covering clinical documentation, medical research, patient communication, and AI workflow automation with tools like ChatGPT and Claude."}),
    Head.title("AI Coaching for Surgeons | 1:1 AI Training for Doctors & Physicians | Matt Feroz"),
    HtmlHead.meta({ name: "description", content: "AI coaching for surgeons, doctors, and physicians. Learn how to use AI tools like ChatGPT and Claude for clinical documentation, research, and admin work with private 1:1 AI training from Matt Feroz." }),
    HtmlHead.meta({ name: "keywords", content: "AI coaching for surgeons, AI training for doctors, AI for physicians, AI for healthcare professionals, ChatGPT for doctors, Claude for medicine, AI medical documentation" }),
    HtmlHead.meta({ property: "og:title", content: "AI Coaching for Surgeons | 1:1 AI Training for Doctors & Physicians" }),
    HtmlHead.meta({ property: "og:description", content: "Private AI coaching for surgeons and physicians. Cut hours of clinical documentation and admin with practical AI workflows." }),
    HtmlHead.meta({ property: "og:type", content: "website" }),
    HtmlHead.meta({ property: "og:url", content: "https://matthewferoz.com/ai-coaching-for-surgeons" }),
    HtmlHead.link({ rel: "canonical", href: "https://matthewferoz.com/ai-coaching-for-surgeons" }),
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
              h.h1("AI Coaching for Surgeons & Physicians"),
              h.h2(
                "Private 1:1 AI Training for Doctors, Clinical Documentation, Medical Research, and Patient Communication Using ChatGPT and Claude"
              ),
              h.p(
                "Get hours back every week and reduce burnout. I help surgeons, physicians, and medical specialists learn how to use artificial intelligence to cut documentation time, speed up research, and stay focused on patients — not paperwork."
              ),
              h.div.class("button-row").children(h.a.class("primary-button").attr("href", "/coaching").children("BOOK A CONSULTATION"))
            )
          )
        ),
        h.section.class("about").children(
          h.div.class("about-inner").children(
            h.div.class("about-header").children(h.h2("What Is AI Coaching for Surgeons and Doctors?")),
            h.div.class("about-body").children(
              h.div.class("about-content").children(
                h.p(
                  "AI coaching for surgeons and physicians is private, hands-on training that teaches medical professionals how to use artificial intelligence tools — like ChatGPT, Claude, and clinical AI assistants — to handle documentation, research, and administrative work faster. Rather than generic tutorials, you get personalized 1:1 sessions built around your specialty and your real clinical workflow."
                ),
                h.p(
                  "As a software engineer with four years of hands-on AI experience, I make advanced AI practical and safe for busy clinicians. From drafting clinical notes and discharge summaries to digesting the latest research and simplifying patient communication, you'll learn how to offload the repetitive work to AI while keeping clinical judgment and patient safety firmly in your hands."
                )
              )
            )
          )
        ),
        h.section.class("help").children(
          h.div.class("help-inner").children(
            h.div.class("help-header").children(
              h.h2("How AI Saves Surgeons and Physicians Time Every Week"),
              h.p("Practical AI workflows for doctors, surgeons, and medical specialists.")
            ),
            h.div.class("help-cards").children(
              h.article.class("help-card").children(
                h.div.class("help-card-content").children(
                  h.h3("Faster Clinical Documentation"),
                  h.p(
                    "Draft notes, summaries, and referral letters in a fraction of the time so you can leave the charting behind and get home sooner."
                  )
                )
              ),
              h.article.class("help-card").children(
                h.div.class("help-card-content").children(
                  h.h3("Rapid Medical Research"),
                  h.p(
                    "Summarize studies, guidelines, and journal articles, then quickly find the evidence that matters for your patients."
                  )
                )
              ),
              h.article.class("help-card").children(
                h.div.class("help-card-content").children(
                  h.h3("Clearer Patient Communication"),
                  h.p(
                    "Turn complex medical information into plain-language explanations and educational materials patients actually understand."
                  )
                )
              )
            )
          )
        ),
        h.section.class("faq home-faq").children(
          h.div.class("faq-inner").children(
            h.div.class("faq-header").children(h.h2("AI Coaching for Surgeons & Doctors — FAQs")),
            h.div.class("faq-list").children(
              h.div.class("faq-item", model.openFaqs.includes(0) && "active").children(
                h.button.class("faq-question").attrs({ type: "button", "aria-expanded": model.openFaqs.includes(0) ? "true" : "false" }).on("click", FaqMessage.ToggledFaq({ index: 0 })).children(
                  h.span("Is AI safe to use with patient information?"),
                  " ",
                  h.span.class("faq-icon").attr("aria-hidden", "true").children("+")
                ),
                h.div.class("faq-answer").children(
                  h.p(
                    "Patient privacy comes first. A core part of my coaching is teaching clinicians how to use AI without exposing protected health information — including how to de-identify data, choose appropriate tools, and always verify AI output before it touches a chart. You stay accountable for clinical decisions; AI handles the busywork."
                  )
                )
              ),
              h.div.class("faq-item", model.openFaqs.includes(1) && "active").children(
                h.button.class("faq-question").attrs({ type: "button", "aria-expanded": model.openFaqs.includes(1) ? "true" : "false" }).on("click", FaqMessage.ToggledFaq({ index: 1 })).children(
                  h.span("Do I need any technical background?"),
                  " ",
                  h.span.class("faq-icon").attr("aria-hidden", "true").children("+")
                ),
                h.div.class("faq-answer").children(
                  h.p(
                    "None at all. Most physicians I coach have never used AI beyond a quick search. I meet you where you are and build simple, repeatable workflows around the tools you already have, so you save time from the very first session."
                  )
                )
              ),
              h.div.class("faq-item", model.openFaqs.includes(2) && "active").children(
                h.button.class("faq-question").attrs({ type: "button", "aria-expanded": model.openFaqs.includes(2) ? "true" : "false" }).on("click", FaqMessage.ToggledFaq({ index: 2 })).children(
                  h.span("Can you train a department or medical practice?"),
                  " ",
                  h.span.class("faq-icon").attr("aria-hidden", "true").children("+")
                ),
                h.div.class("faq-answer").children(
                  h.p(
                    "Yes. I offer both 1:1 coaching and group training for practices and departments that want to adopt AI consistently and safely across physicians and staff. Book a call and we'll design a plan that fits your team."
                  )
                )
              )
            )
          )
        ),
        h.section.class("help").children(
          h.div.class("help-inner").children(
            h.div.class("help-header").children(
              h.h2("Ready to Get Hours Back With AI?"),
              h.p("Book a free consultation and get a tailored AI plan for your medical practice.")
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


