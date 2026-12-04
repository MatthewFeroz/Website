import { Schema } from "effect"
import { Head, UiSchema } from "effect/ui"
import { Html, HtmlHead } from "effect/ui/html"
import { CalInline } from "../components/CalInline.ts"
import { Navbar } from "../components/Navbar.ts"
import { SiteFooter } from "../components/Footer.ts"
import { fontAwesome } from "../components/head.ts"
import pageCss from "../styles/pages/events.css?url"

export const Events = Html.component({
  name: "Events",
  model: Schema.Struct({}),
  message: UiSchema.TaggedEnum({})
}).make({
  init: () => ({}),
  update: {},
  head: () => [
    Head.title("Live AI Events | Matt Feroz"),
    HtmlHead.meta({ name: "description", content: "Workshops, masterclasses, and hackathons for AI founders and builders, co-hosted by Matt Feroz with the Pioneering Minds AI Group in NYC." }),
    fontAwesome,
    HtmlHead.link({ rel: "stylesheet", href: pageCss })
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
            ], cta: { href: "#book-event-call", full: "BOOK A FREE CALL", short: "BOOK", mobile: "BOOK A FREE CALL" } } }),
      h.main.class("ev-main").children(
        h.section.class("ev-hero").children(
          h.h1("Bring practical AI education to your audience."),
          h.p(
            "I help companies, communities, accelerators, schools, and conferences put on live AI workshops, founder sessions, hackathons, and technical talks that turn curiosity into action."
          ),
          h.a.class("primary-button").attr("href", "#book-event-call").children("HOST AN EVENT WITH ME")
        ),
        h.section.class("ev-social-proof").attr("aria-labelledby", "event-testimonials-title").children(
          h.div.class("ev-social-proof-head").children(h.h2.id("event-testimonials-title").children("What people are saying:")),
          h.picture.class("ev-social-proof-img").children(
            h.source.attrs({ media: "(max-width: 768px)", srcset: "/images/events/testimonials-mobile.webp" }),
            h.img.attrs({ src: "/images/events/testimonials-desktop.webp", alt: "Attendee testimonials from Chidera Kingsley-Emu, Eden Diana Yaya, Esat Bayar, and Klaven Jones praising the hands-on Claude Code workshop.", loading: "lazy" })
          )
        ),
        h.section.class("ev-gallery").children(
          h.div.class("ev-gallery-grid").children(
            h.div.class("ev-photo").attrs({ style: "background-image:url('/images/events/matt-with-robot.webp');", role: "img", "aria-label": "Matt smiling next to a small robot" }).children(
              h.span.class("ev-photo-cap").children(h.b("Save Time"), "Get hours back by cutting busywork")
            ),
            h.div.class("ev-photo").attrs({ style: "background-image:url('/images/events/talk-norra-engagement.webp');", role: "img", "aria-label": "Audience seated for a workshop at Narra Collective" }).children(
              h.span.class("ev-photo-cap").children(h.b("Live Workshops"), "Get your team moving 10x faster")
            ),
            h.div.class("ev-photo").attrs({ style: "background-image:url('/images/events/talk-why-we-are-here.webp');", role: "img", "aria-label": "Matt presenting the 'Why We Are Here' slide" }).children(
              h.span.class("ev-photo-cap").children(h.b("AI Momentum"), "Turn skeptics into builders across every team")
            )
          )
        ),
        h.section.class("ev-list").children(
          h.div.class("ev-list-head").children(h.h2("Recent Events")),
          h.div.class("ev-grid").children(
            h.article.class("ev-card").children(
              h.a.class("ev-card-img").attrs({ href: "https://luma.com/p51du8b2", target: "_blank", rel: "noopener", "aria-label": "View event on Luma", style: "background-image:url('https://images.lumacdn.com/cdn-cgi/image/format=auto,fit=cover,dpr=2,background=white,quality=75,width=800,height=450/event-covers/zs/508d0382-6efd-490c-8639-8903a050cd1b.jpg');" }).children(h.span.class("ev-card-tag").children("Workshop")),
              h.div.class("ev-card-body").children(
                h.h3("PMAI: Claude Code for Beginners"),
                h.p(
                  "A hands-on workshop teaching non-technical founders, students, and operators how to set up Claude Code, prompt effectively, and ship a real project by the end of the session."
                ),
                h.div.class("ev-meta").children(
                  h.span.class("ev-meta-item").children(h.i.class("fa-solid fa-location-dot"), " Jersey City"),
                  " ",
                  h.span.class("ev-meta-item").children(h.i.class("fa-solid fa-users"), " 114 attendees")
                ),
                h.a.class("ev-card-link").attrs({ href: "https://luma.com/p51du8b2", target: "_blank", rel: "noopener" }).children("View on Luma ", h.i.class("fa-solid fa-arrow-up-right-from-square"))
              )
            ),
            h.article.class("ev-card").children(
              h.a.class("ev-card-img").attrs({ href: "https://luma.com/aaviuh6y", target: "_blank", rel: "noopener", "aria-label": "View event on Luma", style: "background-image:url('https://images.lumacdn.com/cdn-cgi/image/format=auto,fit=cover,dpr=2,background=white,quality=75,width=800,height=450/event-covers/hi/c3347193-d2e1-4d63-aa3e-4722b8eb426e.png');" }).children(h.span.class("ev-card-tag").children("Masterclass")),
              h.div.class("ev-card-body").children(
                h.h3("Pitching for Founders Masterclass"),
                h.p(
                  "Live pitch coaching with Anthony Rose (former CTO, BBC iPlayer). Selected founders pitched, took feedback in front of the room, and re-pitched in real time."
                ),
                h.div.class("ev-meta").children(
                  h.span.class("ev-meta-item").children(h.i.class("fa-solid fa-location-dot"), " New York"),
                  " ",
                  h.span.class("ev-meta-item").children(h.i.class("fa-solid fa-users"), " 132 attendees")
                ),
                h.a.class("ev-card-link").attrs({ href: "https://luma.com/aaviuh6y", target: "_blank", rel: "noopener" }).children("View on Luma ", h.i.class("fa-solid fa-arrow-up-right-from-square"))
              )
            ),
            h.article.class("ev-card").children(
              h.a.class("ev-card-img").attrs({ href: "https://luma.com/h6g357th", target: "_blank", rel: "noopener", "aria-label": "View event on Luma", style: "background-image:url('https://images.lumacdn.com/cdn-cgi/image/format=auto,fit=cover,dpr=2,background=white,quality=75,width=800,height=450/event-covers/7o/bd88a497-8813-4f08-971f-f9a0ddbf2c80.png');" }).children(h.span.class("ev-card-tag").children("Hackathon")),
              h.div.class("ev-card-body").children(
                h.h3("PMAI x Grayscale Hackathon"),
                h.p(
                  "A one-day AI hackathon in collaboration with CAST USA and Fordham Gabelli. Four tracks: Attention, Truth, Access, and Open, culminating in live pitches and judging."
                ),
                h.div.class("ev-meta").children(
                  h.span.class("ev-meta-item").children(h.i.class("fa-solid fa-location-dot"), " New York"),
                  " ",
                  h.span.class("ev-meta-item").children(h.i.class("fa-solid fa-users"), " 230 attendees")
                ),
                h.a.class("ev-card-link").attrs({ href: "https://luma.com/h6g357th", target: "_blank", rel: "noopener" }).children("View on Luma ", h.i.class("fa-solid fa-arrow-up-right-from-square"))
              )
            ),
            h.article.class("ev-card").children(
              h.a.class("ev-card-img").attrs({ href: "https://luma.com/xayu7zom", target: "_blank", rel: "noopener", "aria-label": "View event on Luma", style: "background-image:url('https://images.lumacdn.com/cdn-cgi/image/format=auto,fit=cover,dpr=2,background=white,quality=75,width=800,height=450/event-covers/bb/0eb98f7b-28f6-4ef2-8670-5fce0ff073cf.jpg');" }).children(h.span.class("ev-card-tag").children("Panel")),
              h.div.class("ev-card-body").children(
                h.h3("VC Hot Seat: Green Flags, Red Flags & Real Signals"),
                h.p(
                  "An interactive evening with Hsing-Hsing Li (COO, Aceler8) and Adam Sah (GP, Zero Capital) decoding VC language, fundraising signals, and what founders get wrong."
                ),
                h.div.class("ev-meta").children(
                  h.span.class("ev-meta-item").children(h.i.class("fa-solid fa-location-dot"), " New York"),
                  " ",
                  h.span.class("ev-meta-item").children(h.i.class("fa-solid fa-users"), " 214 attendees")
                ),
                h.a.class("ev-card-link").attrs({ href: "https://luma.com/xayu7zom", target: "_blank", rel: "noopener" }).children("View on Luma ", h.i.class("fa-solid fa-arrow-up-right-from-square"))
              )
            )
          )
        ),
        h.section.class("ev-booking").id("book-event-call").children(
          h.div.class("ev-booking-head").children(
            h.h2("Book an initial event call"),
            h.p(
              "Share what you're planning and grab a 15-minute slot so we can talk through fit, format, and next steps."
            )
          ),
          h.div.class("ev-cal-wrap").children(h.div.id("events-cal-inline").onMount(CalInline({ namespace: "events-call", calLink: "matthew-feroz/15min" }))),
          h.p.class("ev-cal-fallback").children(
            "Having trouble seeing the scheduler? ",
            h.a.attrs({ href: "https://cal.com/matthew-feroz/15min", target: "_blank", rel: "noopener" }).children("Open it in Cal.com"),
            "."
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


