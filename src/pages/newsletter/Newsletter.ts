import { Effect, Schema, Stream } from "effect"
import { Command, Component, Head, Mount, UiSchema } from "effect/ui"
import { Html, HtmlHead } from "effect/ui/html"
import { FooterLinks as F, SiteFooter } from "../../components/Footer.ts"
import { fontAwesome } from "../../components/head.ts"
import { OnImageError } from "../../components/ImageError.ts"
import { Navbar } from "../../components/Navbar.ts"
import { bookCallCta, Nav } from "../../components/navLinks.ts"
import { CaptureEvent } from "../../lib/analytics.ts"
import { AppNavigation, storage } from "../../lib/browser.ts"
import { env } from "../../lib/env.ts"
import { liveSearch } from "../../lib/search.ts"
import pageCss from "../../styles/pages/newsletter.css?url"

const Post = Schema.Struct({
  title: Schema.String,
  link: Schema.String,
  pubDate: Schema.String,
  description: Schema.String,
  thumbnail: Schema.String
})
type Post = typeof Post.Type

const Banner = Schema.Struct({ type: Schema.Literals(["success", "error"]), text: Schema.String })
type Banner = typeof Banner.Type

const NewsletterMessage = UiSchema.TaggedEnum({
  ChangedFirstName: { value: Schema.String },
  ChangedEmail: { value: Schema.String },
  ChangedRole: { value: Schema.String },
  SubmittedForm: {},
  Subscribed: { message: Schema.String, role: Schema.String },
  FailedSubscribe: { message: Schema.String },
  GotCachedPosts: { posts: Schema.Array(Post) },
  NoCachedPosts: {},
  GotFreshPosts: { posts: Schema.Array(Post) },
  FailedFreshPosts: {},
  ClickedRetry: {},
  FailedImage: { link: Schema.String },
  ReceivedConfirmation: { confirmed: Schema.NullOr(Schema.String), reason: Schema.NullOr(Schema.String) },
  Done: {}
})

// ---- confirmation banner (the email link redirects back with ?confirmed=)

const bannerFor = (confirmed: string | null, reason: string | null): Banner | null => {
  if (confirmed === "1") {
    return { type: "success", text: "You're confirmed. Check your inbox for the latest issue and future NYC AI event updates." }
  }
  if (confirmed === "0") {
    return {
      type: "error",
      text: reason === "expired"
        ? "This confirmation link has expired. Subscribe again to get a fresh email."
        : reason === "invalid"
        ? "This confirmation link is invalid or was already used. Subscribe again if you still want in."
        : "We couldn't confirm your subscription. Please try subscribing again."
    }
  }
  return null
}

// ---- subscribe

const Subscribe = Command.make(
  "Subscribe",
  { args: { firstName: Schema.String, email: Schema.String, role: Schema.String } },
  (form) =>
    Effect.tryPromise(async () => {
      const payload = {
        firstName: form.firstName.trim(),
        email: form.email.trim(),
        role: form.role.trim(),
        source: "newsletter-page",
        page: window.location.pathname,
        referrer: document.referrer || ""
      }
      const response = await fetch(`${env().convexSiteUrl}/newsletter/subscribe`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      })
      const data = await response.json().catch(() => ({})) as { ok?: boolean; error?: string; message?: string }
      if (!response.ok || !data.ok) throw new Error(data.error || "Signup failed")
      return NewsletterMessage.Subscribed({
        message: data.message || "You're on the list. Watch your inbox.",
        role: payload.role
      })
    }).pipe(
      Effect.catch((error) =>
        Effect.succeed(NewsletterMessage.FailedSubscribe({
          message: (error.cause instanceof Error && error.cause.message) || "Something went wrong. Please try again."
        }))
      )
    )
)

// ---- Substack posts, cached for 15 minutes

const CACHE_KEY = "blog_cache"
const CACHE_TTL = 15 * 60 * 1000

const toPost = (p: Partial<Post>): Post => ({
  title: p.title ?? "",
  link: p.link ?? "",
  pubDate: p.pubDate ?? "",
  description: p.description ?? "",
  thumbnail: p.thumbnail ?? ""
})

const LoadCachedPosts = Command.make("LoadCachedPosts", {}, () =>
  Effect.sync(() => {
    try {
      const raw = storage.get(CACHE_KEY)
      if (raw) {
        const cached = JSON.parse(raw) as { timestamp: number; posts?: Array<Partial<Post>> }
        if (Date.now() - cached.timestamp < CACHE_TTL && cached.posts && cached.posts.length > 0) {
          return NewsletterMessage.GotCachedPosts({ posts: cached.posts.map(toPost) })
        }
      }
    } catch {
      // Ignore a corrupt cache.
    }
    return NewsletterMessage.NoCachedPosts()
  }))

const FetchFreshPosts = Command.make("FetchFreshPosts", {}, () =>
  Effect.promise(async () => {
    const endpoints = [`${window.location.origin}/blog/feed`, `${env().convexSiteUrl}/blog/feed`]
    let lastError: unknown = null
    for (const endpoint of endpoints) {
      try {
        const response = await fetch(endpoint)
        if (!response.ok) throw new Error(`Feed fetch failed with status ${response.status}`)
        const data = await response.json() as { posts?: Array<Partial<Post>> }
        const posts = Array.isArray(data.posts) ? data.posts.map(toPost) : []
        if (posts.length > 0) storage.set(CACHE_KEY, JSON.stringify({ posts, timestamp: Date.now() }))
        return NewsletterMessage.GotFreshPosts({ posts })
      } catch (error) {
        lastError = error
      }
    }
    console.error("Newsletter fetch error:", lastError)
    return NewsletterMessage.FailedFreshPosts()
  }))

const ClearCachedPosts = Command.make("ClearCachedPosts", {}, () => Effect.sync(() => storage.remove(CACHE_KEY)))

// Fades the cards in with GSAP each time `token` goes up.
const AnimateCards = Mount.make(
  "AnimateCards",
  { args: { token: Schema.Number } },
  (grid: HTMLElement, initial, changes) =>
    Effect.gen(function*() {
      const animate = (token: number) =>
        token === 0 ? Effect.void : Effect.promise(async () => {
          const { gsap } = await import("gsap")
          const cards = grid.querySelectorAll(".blog-card")
          if (cards.length) gsap.from(cards, { opacity: 0, y: 24, duration: 0.5, ease: "power2.out", stagger: 0.08 })
        })
      yield* animate(initial.token)
      yield* Stream.runForEach(changes, ({ token }) => animate(token)).pipe(Effect.forkScoped)
      return yield* Effect.never
    }).pipe(Effect.as(Component.noop))
)

const formatDate = (pubDate: string) =>
  new Date(pubDate).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })

const excerpt = (description: string) =>
  description.length > 160 ? description.slice(0, 160).trim() + "…" : description

const links = [Nav.events, Nav.coaching, Nav.learning, Nav.community, Nav.youtube, Nav.newsletter]

const Model = Schema.Struct({
  banner: Schema.NullOr(Banner),
  firstName: Schema.String,
  email: Schema.String,
  role: Schema.String,
  submitting: Schema.Boolean,
  status: Schema.Struct({ kind: Schema.Literals(["", "success", "error"]), text: Schema.String }),
  feed: Schema.Literals(["loading", "posts", "error", "empty"]),
  posts: Schema.Array(Post),
  // Showing cached posts while checking Substack for newer ones.
  fromCache: Schema.Boolean,
  animateToken: Schema.Number,
  failedImages: Schema.Array(Schema.String),
  // The ?confirmed/?reason pair the banner was last shown for.
  handledConfirmation: Schema.NullOr(Schema.String)
})

export const Newsletter = Html.component({
  name: "Newsletter",
  props: Schema.Struct({ confirmed: Schema.NullOr(Schema.String), reason: Schema.NullOr(Schema.String) }),
  model: Model,
  message: NewsletterMessage
}).make({
  init: ($) =>
    $.set({
      banner: null,
      firstName: "",
      email: "",
      role: "",
      submitting: false,
      status: { kind: "", text: "" },
      feed: "loading",
      posts: [],
      fromCache: false,
      animateToken: 0,
      failedImages: [],
      handledConfirmation: null
    }).run(LoadCachedPosts.make()),
  update: {
    // The confirmation email's redirect lands with ?confirmed= and maybe
    // ?reason=. Show the banner once, then tidy the address bar; the
    // tidied URL delivers nulls, which leave the banner up.
    ReceivedConfirmation: ($, { confirmed, reason }) => {
      const key = confirmed === null && reason === null ? null : `${confirmed}|${reason}`
      // The tidied URL delivers nulls: keep the banner, and allow a later
      // confirmation (even the same one) to show again.
      if (key === null) return $.evolve({ handledConfirmation: null })
      if (key === $.model.handledConfirmation) return $
      const banner = bannerFor(confirmed, reason)
      if (!banner) return $.evolve({ handledConfirmation: key })
      return $.evolve({ banner, handledConfirmation: key })
        .run(CaptureEvent.make({
          event: "newsletter_confirmation_viewed",
          properties: { confirmed: confirmed === "1", reason: reason || null }
        }).pipe(Command.asNoop))
        .run(AppNavigation.Newsletter.replace({ search: {} }).pipe(Command.asNoop))
    },
    ChangedFirstName: ($, { value }) => $.evolve({ firstName: value }),
    ChangedEmail: ($, { value }) => $.evolve({ email: value }),
    ChangedRole: ($, { value }) => $.evolve({ role: value }),
    SubmittedForm: ($) =>
      $.model.submitting ? $ : $.evolve({ submitting: true, status: { kind: "", text: "Adding you to the list..." } })
        .run(Subscribe.make({ firstName: $.model.firstName, email: $.model.email, role: $.model.role })),
    Subscribed: ($, { message, role }) =>
      $.evolve({ submitting: false, status: { kind: "success", text: message }, firstName: "", email: "", role: "" })
        .run(CaptureEvent.make({
          event: "newsletter_subscribed",
          properties: { source: "newsletter-page", role: role || "unknown" }
        }).pipe(Command.asNoop)),
    FailedSubscribe: ($, { message }) => $.evolve({ submitting: false, status: { kind: "error", text: message } }),
    GotCachedPosts: ($, { posts }) =>
      $.evolve({ feed: "posts", posts, fromCache: true, animateToken: (n) => n + 1 }).run(FetchFreshPosts.make()),
    NoCachedPosts: ($) => $.evolve({ feed: "loading", fromCache: false }).run(FetchFreshPosts.make()),
    GotFreshPosts: ($, { posts }) => {
      if ($.model.fromCache) {
        // Swap in newer posts quietly; keep the cache on a failed or equal fetch.
        return posts.length && JSON.stringify(posts) !== JSON.stringify($.model.posts)
          ? $.evolve({ posts, fromCache: false })
          : $.evolve({ fromCache: false })
      }
      return posts.length
        ? $.evolve({ feed: "posts", posts, animateToken: (n) => n + 1 })
        : $.evolve({ feed: "empty", posts })
    },
    FailedFreshPosts: ($) => $.model.fromCache ? $.evolve({ fromCache: false }) : $.evolve({ feed: "error" }),
    ClickedRetry: ($) =>
      $.evolve({ feed: "loading", fromCache: false })
        .run(ClearCachedPosts.make().pipe(Command.asNoop))
        .run(FetchFreshPosts.make()),
    FailedImage: ($, { link }) =>
      $.model.failedImages.includes(link) ? $ : $.evolve({ failedImages: (list) => [...list, link] }),
    Done: ($) => $
  },
  subscriptions: ({ props }) => [
    liveSearch([props.confirmed, props.reason], (route) =>
      route._tag === "Newsletter"
        ? NewsletterMessage.ReceivedConfirmation({
          confirmed: route.search.confirmed ?? null,
          reason: route.search.reason ?? null
        })
        : NewsletterMessage.Done())
  ],
  head: () => [
    Head.title("Newsletter | Matt Feroz"),
    HtmlHead.meta({
      name: "description",
      content:
        "The NYC AI event guide. Subscribe to Matt Feroz's newsletter for what he's hosting, where he'll be attending, and the AI events worth showing up to."
    }),
    fontAwesome,
    HtmlHead.link({ rel: "stylesheet", href: pageCss })
  ],
  view: (h, model) => {
    const show = (visible: boolean) => visible ? undefined : "display:none;"
    return h.div.class("page").children(
      Navbar(h, { props: { desktop: links, mobile: links, cta: bookCallCta("site-cta") } }),
      h.main(
        h.section.class("nl-hero").children(
          h.h1("Find your next AI event."),
          h.p(
            "I'll send you what I'm hosting, where I'll be attending, and the NYC AI events actually worth showing up to."
          ),
          h.div.id("newsletter-confirm-banner").class("nl-banner", model.banner?.type)
            .attrs({ hidden: model.banner ? undefined : "", role: "status", "aria-live": "polite" })
            .children(model.banner?.text ?? ""),
          h.div.class("nl-card").children(
            h.form.class("nl-form").id("newsletter-form").on("submit", NewsletterMessage.SubmittedForm()).children(
              h.div(
                h.label.attr("for", "newsletter-first-name").children("First name"),
                " ",
                h.input.id("newsletter-first-name")
                  .attrs({ name: "firstName", type: "text", autocomplete: "given-name", placeholder: "Matthew" })
                  .value(model.firstName)
                  .on("input", ({ value }) => NewsletterMessage.ChangedFirstName({ value }))
              ),
              h.div(
                h.label.attr("for", "newsletter-email").children("Email"),
                " ",
                h.input.id("newsletter-email")
                  .attrs({ name: "email", type: "email", autocomplete: "email", placeholder: "you@example.com", required: "" })
                  .value(model.email)
                  .on("input", ({ value }) => NewsletterMessage.ChangedEmail({ value }))
              ),
              h.div(
                h.label.attr("for", "newsletter-role").children("I am a..."),
                " ",
                h.select.id("newsletter-role").attr("name", "role")
                  .value(model.role)
                  .on("change", ({ value }) => NewsletterMessage.ChangedRole({ value }))
                  .children(
                    h.option.attr("value", "").children("Choose one"),
                    h.option.attr("value", "product-manager").children("Product manager"),
                    h.option.attr("value", "founder").children("Founder"),
                    h.option.attr("value", "operator").children("Operator"),
                    h.option.attr("value", "engineer").children("Engineer / builder"),
                    h.option.attr("value", "student").children("Student"),
                    h.option.attr("value", "other").children("Other")
                  )
              ),
              h.button.class("primary-button").attr("type", "submit").disabled(model.submitting)
                .children(model.submitting ? "ADDING..." : "SUBSCRIBE"),
              h.p.class("nl-status", model.status.kind).id("newsletter-status").attrs({ role: "status", "aria-live": "polite" })
                .children(model.status.text)
            )
          )
        ),
        h.section.class("blog-posts-section").children(
          h.div.class("nl-issues-head").children(
            h.h2("From the blog"),
            h.p("Long-form posts from my Substack on AI, building, and what I'm learning along the way.")
          ),
          h.div.class("blog-posts-inner").children(
            h.div.id("blog-loading").class("blog-loading").attr("style", show(model.feed === "loading")).children(
              h.div.class("blog-skeleton-card"),
              h.div.class("blog-skeleton-card"),
              h.div.class("blog-skeleton-card")
            ),
            h.div.id("blog-posts").class("blog-grid").attr("style", show(model.feed === "posts"))
              .onMount(AnimateCards({ token: model.animateToken }))
              .children(
                ...model.posts.map((post) =>
                  h.article.key(post.link).class("blog-card").children(
                    h.a.class("blog-card-link-wrapper").attrs({ href: post.link, target: "_blank", rel: "noopener" }).children(
                      post.thumbnail
                        ? h.div.class("blog-card-image-wrapper", model.failedImages.includes(post.link) && "blog-card-no-image")
                          .children(
                            h.img.class("blog-card-image").attrs({ src: post.thumbnail, alt: post.title, loading: "lazy" })
                              .onMount(OnImageError().pipe(Mount.map(() => NewsletterMessage.FailedImage({ link: post.link }))))
                          )
                        : h.div.class("blog-card-image-wrapper blog-card-no-image").children(h.i.class("fa-solid fa-newspaper")),
                      h.div.class("blog-card-content").children(
                        h.span.class("blog-card-date").children(formatDate(post.pubDate)),
                        h.h3.class("blog-card-title").children(post.title),
                        h.p.class("blog-card-excerpt").children(excerpt(post.description))
                      )
                    )
                  )
                )
              ),
            h.div.id("blog-error").class("blog-error").attr("style", show(model.feed === "error")).children(
              h.i.class("fa-solid fa-triangle-exclamation"),
              h.h3("Couldn't load posts"),
              h.p("There was an issue fetching posts from Substack. Please try again."),
              h.button.class("primary-button").id("blog-retry").on("click", NewsletterMessage.ClickedRetry()).children("Try Again")
            ),
            h.div.id("blog-empty").class("blog-empty").attr("style", show(model.feed === "empty")).children(
              h.i.class("fa-solid fa-pen-to-square"),
              h.h3("First post coming soon"),
              h.p("Subscribe above to be the first to read it.")
            )
          )
        )
      ),
      SiteFooter(h, [F.sponsorship, F.youtube, F.instagram, F.newsletter, F.community, F.termsAndConditions, F.privacy])
    )
  }
})
