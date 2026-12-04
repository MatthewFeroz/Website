import { Schema } from "effect"
import { Head, UiSchema } from "effect/ui"
import { Html, HtmlHead } from "effect/ui/html"
import { SiteFooter, FooterLinks as F } from "../components/Footer.ts"
import { Navbar } from "../components/Navbar.ts"
import { standardNav, subscribeCta } from "../components/navLinks.ts"

// The site had no custom 404 before; GitHub Pages and Cloudflare served
// their defaults. This keeps the site chrome so visitors can find their way.
export const NotFound = Html.component({
  name: "NotFound",
  model: Schema.Struct({}),
  message: UiSchema.TaggedEnum({})
}).make({
  init: () => ({}),
  update: {},
  head: () => [Head.title("Page not found | Matt Feroz"), HtmlHead.meta({ name: "robots", content: "noindex" })],
  view: (h) =>
    h.div.class("page").children(
      Navbar(h, { props: standardNav(subscribeCta) }),
      h.main.class("not-found").children(
        h.section.class("legal-section").children(
          h.div.class("legal-container").children(
            h.h1("Page not found"),
            h.p("That page doesn't exist. Head back to the homepage or pick a link above."),
            h.p(h.a.attr("href", "/").children("Go to the homepage"))
          )
        )
      ),
      SiteFooter(h, [F.sponsorship, F.youtube, F.instagram, F.newsletter, F.community, F.termsAndConditions, F.privacy])
    )
})
