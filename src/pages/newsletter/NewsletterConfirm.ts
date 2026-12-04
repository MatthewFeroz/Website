import { Schema } from "effect"
import { Command, Head, UiSchema } from "effect/ui"
import { Html, HtmlHead } from "effect/ui/html"
import { Navbar } from "../../components/Navbar.ts"
import { SiteFooter } from "../../components/Footer.ts"
import { AppNavigation, ReplaceLocation } from "../../lib/browser.ts"
import { env } from "../../lib/env.ts"
import { liveSearch } from "../../lib/search.ts"
import pageCss from "../../styles/pages/newsletter-confirm.css?url"

// The link in the confirmation email lands here. The token is verified by
// the Convex HTTP action, which then redirects back to /newsletter.
const confirmUrl = (token: string) => `${env().convexSiteUrl}/newsletter/confirm?token=${encodeURIComponent(token)}`

const M = UiSchema.TaggedEnum({ ReceivedToken: { token: Schema.NullOr(Schema.String) } })

export const NewsletterConfirm = Html.component({
  name: "NewsletterConfirm",
  props: Schema.Struct({ token: Schema.NullOr(Schema.String) }),
  model: Schema.Struct({ redirected: Schema.Boolean }),
  message: M
}).make({
  init: () => ({ redirected: false }),
  update: {
    // Leaves once, on the first token read from the live URL.
    ReceivedToken: ($, { token }) =>
      $.model.redirected ? $ : $.evolve({ redirected: true }).run(
        token
          ? ReplaceLocation.make({ url: confirmUrl(token) }).pipe(Command.asNoop)
          : AppNavigation.Newsletter.replace({ search: { confirmed: "0", reason: "invalid" } }).pipe(Command.asNoop)
      )
  },
  subscriptions: ({ props }) => [
    liveSearch(props.token, (route) =>
      M.ReceivedToken({ token: route._tag === "NewsletterConfirm" ? route.search.token ?? null : null }))
  ],
  head: () => [
    Head.title("Confirming subscription | Matt Feroz"),
    HtmlHead.meta({ name: "robots", content: "noindex" }),
    HtmlHead.link({ rel: "stylesheet", href: pageCss })
  ],
  view: (h) =>
    h.div.class("page").children(
      Navbar(h, { props: {} }),
      h.main.class("nl-confirm").children(
        h.h1("Confirming your subscription…"),
        h.p.id("nl-confirm-status").children("One moment while we verify your link.")
      ),
      SiteFooter(h)
    )
})
