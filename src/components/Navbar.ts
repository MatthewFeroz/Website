import { Effect, Queue, Schema, Stream } from "effect"
import { Mount, UiSchema } from "effect/ui"
import { Html, HtmlCommand, HtmlHead, HtmlSubscription } from "effect/ui/html"
import { AuthControls } from "./AuthControls.ts"
import { TypeformPopup } from "./Typeform.ts"

// The site-wide navbar: desktop links, a "Learning" dropdown, a CTA, and the
// mobile menu. Every page passes its own link lists, since pages differ in
// order and in which links they show.

export const NavLink = Schema.TaggedStruct("Link", {
  label: Schema.String,
  href: Schema.String,
  target: Schema.optional(Schema.String),
  rel: Schema.optional(Schema.String),
  active: Schema.optional(Schema.Boolean)
})
export const NavDropdown = Schema.TaggedStruct("Dropdown", {
  label: Schema.String,
  items: Schema.Array(Schema.Struct({ label: Schema.String, href: Schema.String }))
})
export const NavItem = Schema.Union([NavLink, NavDropdown])
export type NavItem = typeof NavItem.Type

export const Typeform = Schema.Struct({ id: Schema.String, medium: Schema.String })
export type Typeform = typeof Typeform.Type

export const NavCta = Schema.Struct({
  href: Schema.String,
  full: Schema.String,
  short: Schema.String,
  mobile: Schema.String,
  target: Schema.optional(Schema.String),
  rel: Schema.optional(Schema.String),
  id: Schema.optional(Schema.String),
  mobileId: Schema.optional(Schema.String),
  typeform: Schema.optional(Typeform),
  mobileTypeform: Schema.optional(Typeform),
  // Instead of following `href`, the button emits `ClickedCta` to the page
  // (the quiz hub opens its login modal this way).
  emits: Schema.optional(Schema.Boolean)
})
export type NavCta = typeof NavCta.Type

export const NavbarProps = Schema.Struct({
  desktop: Schema.Array(NavItem),
  // The quiz pages have no hamburger menu: leave `mobile` out for those.
  mobile: Schema.optional(Schema.Array(NavItem)),
  cta: Schema.optional(NavCta),
  // The course pages show Clerk sign-in controls; this is where sign-out lands.
  authSignOutUrl: Schema.optional(Schema.String),
  // A few legacy pages render the toggle and close buttons without glyphs.
  glyphs: Schema.optional(Schema.Boolean),
  // The quiz pages never loaded main.js, so their navbar stays put on scroll.
  pinned: Schema.optional(Schema.Boolean)
})
export type NavbarProps = typeof NavbarProps.Type

const NavbarMessage = UiSchema.TaggedEnum({
  Hydrated: {},
  ClickedToggle: {},
  ClickedClose: {},
  ClickedMobileLink: {},
  ClickedMobileDropdown: {},
  ClickedDesktopDropdown: {},
  ClickedOutsideNavbar: {},
  ClickedOutsideDropdown: {},
  PressedEscape: {},
  Scrolled: { top: Schema.Number },
  ReachedDesktopWidth: {},
  Focused: {},
  ClickedCta: {},
  ClickedMobileCta: {}
})
type NavbarMessage = typeof NavbarMessage.Type

export const NavbarEvents = UiSchema.TaggedEnum({ ClickedCta: {} })

const toggleRef = Html.ref("nav-toggle", "button")
const dropdownTriggerRef = Html.ref("nav-dropdown-trigger", "button")

// Reports a click anywhere outside the element it's mounted on. A view can't
// see where a document click landed, so this needs the host node.
const OnOutsideClick = Mount.makeStream(
  "OnOutsideClick",
  {},
  (node: HTMLElement) =>
    Stream.callback<void>(Effect.fnUntraced(function*(queue) {
      const listener = (event: MouseEvent) => {
        if (!(event.target instanceof Node) || !node.contains(event.target)) {
          Queue.offerUnsafe(queue, undefined)
        }
      }
      yield* Effect.acquireRelease(
        Effect.sync(() => document.addEventListener("click", listener)),
        () => Effect.sync(() => document.removeEventListener("click", listener))
      )
    }))
)

// Runs once the browser adopts the server's markup, so the mobile menu can
// trade `hidden` for `aria-hidden` and animate with CSS from then on.
const OnHydrated = Mount.make("OnHydrated", {}, () => Effect.succeed(undefined))

const SCROLL_THRESHOLD = 50

const ariaBool = (value: boolean) => value ? "true" as const : "false" as const

export const Navbar = Html.component({
  name: "Navbar",
  props: NavbarProps,
  model: Schema.Struct({
    hydrated: Schema.Boolean,
    menuOpen: Schema.Boolean,
    mobileDropdownOpen: Schema.Boolean,
    dropdownOpen: Schema.Boolean,
    hidden: Schema.Boolean,
    lastScroll: Schema.Number
  }),
  message: NavbarMessage,
  events: NavbarEvents
}).make({
  init: () => ({
    hydrated: false,
    menuOpen: false,
    mobileDropdownOpen: false,
    dropdownOpen: false,
    hidden: false,
    lastScroll: 0
  }),
  update: {
    Hydrated: ($) => $.evolve({ hydrated: true }),
    ClickedToggle: ($) =>
      $.evolve({
        menuOpen: !$.model.menuOpen,
        mobileDropdownOpen: $.model.menuOpen ? false : $.model.mobileDropdownOpen
      }),
    ClickedClose: ($) => $.evolve({ menuOpen: false, mobileDropdownOpen: false }),
    ClickedMobileLink: ($) => $.evolve({ menuOpen: false, mobileDropdownOpen: false }),
    ClickedCta: ($) => $.emit(NavbarEvents.ClickedCta()),
    ClickedMobileCta: ($) => $.evolve({ menuOpen: false, mobileDropdownOpen: false }).emit(NavbarEvents.ClickedCta()),
    ClickedMobileDropdown: ($) => $.evolve({ mobileDropdownOpen: !$.model.mobileDropdownOpen }),
    ClickedDesktopDropdown: ($) => $.evolve({ dropdownOpen: !$.model.dropdownOpen }),
    ClickedOutsideNavbar: ($) => $.evolve({ menuOpen: false, mobileDropdownOpen: false }),
    ClickedOutsideDropdown: ($) => $.evolve({ dropdownOpen: false }),
    PressedEscape: ($) => {
      if ($.model.menuOpen) {
        return $.evolve({ menuOpen: false, mobileDropdownOpen: false })
          .run(HtmlCommand.focus(toggleRef, () => NavbarMessage.Focused()))
      }
      if ($.model.dropdownOpen) {
        return $.evolve({ dropdownOpen: false })
          .run(HtmlCommand.focus(dropdownTriggerRef, () => NavbarMessage.Focused()))
      }
      return $
    },
    // Hide on scroll down, show on scroll up, but never while the mobile
    // menu is open, since the menu hangs off the navbar.
    Scrolled: ($, { top }) => {
      const lastScroll = top <= 0 ? 0 : top
      if ($.model.menuOpen) return $.evolve({ hidden: false, lastScroll })
      const hidden = top > SCROLL_THRESHOLD ? top > $.model.lastScroll : false
      return $.evolve({ hidden, lastScroll })
    },
    ReachedDesktopWidth: ($) => $.evolve({ menuOpen: false, mobileDropdownOpen: false }),
    Focused: ($) => $
  },
  subscriptions: ({ model, props }) => [
    !props.pinned && HtmlSubscription.onWindow("scroll", ({ top }) => NavbarMessage.Scrolled({ top })),
    (model.menuOpen || model.dropdownOpen) &&
    HtmlSubscription.onDocument("keydown", ({ key }) => key === "Escape" ? NavbarMessage.PressedEscape() : undefined),
    model.menuOpen &&
    HtmlSubscription.onMediaQuery("(min-width: 900px)", (matches) =>
      matches ? NavbarMessage.ReachedDesktopWidth() : undefined)
  ],
  head: ({ model }) => [HtmlHead.bodyClass(model.menuOpen ? ["menu-open"] : [])],
  view: (h, model) => {
    const glyphs = h.props.glyphs ?? true
    const mobile = h.props.mobile
    const cta = h.props.cta

    const desktopItem = (item: NavItem) => {
      switch (item._tag) {
        case "Link":
          return h.a.attrs({ href: item.href, target: item.target, rel: item.rel })
            .class("nav-link", item.active && "nav-link-active")
            .children(item.label)
        case "Dropdown":
          return h.div.class("nav-dropdown", model.dropdownOpen && "is-open")
            .onMount(OnOutsideClick().pipe(Mount.map(() => NavbarMessage.ClickedOutsideDropdown())))
            .children(
              h.button.ref(dropdownTriggerRef).class("nav-link nav-dropdown-trigger")
                .attrs({ type: "button", "aria-expanded": ariaBool(model.dropdownOpen), "aria-haspopup": "true" })
                .on("click", NavbarMessage.ClickedDesktopDropdown())
                .children(item.label),
              h.div.class("nav-dropdown-menu").children(
                ...item.items.map((link) => h.a.attr("href", link.href).class("nav-dropdown-item").children(link.label))
              )
            )
      }
    }

    const mobileItem = (item: NavItem) => {
      switch (item._tag) {
        case "Link":
          return h.a.attrs({ href: item.href, target: item.target, rel: item.rel }).class("mobile-link")
            .on("click", NavbarMessage.ClickedMobileLink())
            .children(item.label)
        case "Dropdown":
          return h.div.class("mobile-dropdown").children(
            h.button.class("mobile-link mobile-dropdown-trigger")
              .attrs({ type: "button", "aria-expanded": ariaBool(model.mobileDropdownOpen) })
              .on("click", NavbarMessage.ClickedMobileDropdown())
              .children(item.label),
            h.div.class("mobile-dropdown-menu").attr("hidden", model.mobileDropdownOpen ? undefined : "").children(
              ...item.items.map((link) =>
                h.a.attr("href", link.href).class("mobile-link")
                  .on("click", NavbarMessage.ClickedMobileLink())
                  .children(link.label)
              )
            )
          )
      }
    }

    return h.header.class("navbar", model.hidden && "navbar-hidden")
      .onMount(OnOutsideClick().pipe(Mount.map(() => NavbarMessage.ClickedOutsideNavbar())))
      .children(
        h.div.class("nav-inner").children(
          h.a.attr("href", "/").class("nav-logo").children(
            h.span.class("logo-full").children("MATT FEROZ"),
            h.span.class("logo-short").children("FEROZ")
          ),
          mobile && h.button.ref(toggleRef).class("nav-toggle")
            .attrs({
              type: "button",
              "aria-label": model.menuOpen ? "Close menu" : "Open menu",
              "aria-expanded": ariaBool(model.menuOpen),
              "aria-controls": "mobile-menu"
            })
            .on("click", NavbarMessage.ClickedToggle())
            .children(glyphs ? "☰" : ""),
          h.nav.class("nav-menu").children(...h.props.desktop.map(desktopItem)),
          h.props.authSignOutUrl !== undefined &&
            AuthControls(h, { props: { afterSignOutUrl: h.props.authSignOutUrl } }),
          cta && h.a.attrs({ href: cta.href, target: cta.target, rel: cta.rel, id: cta.id }).class("nav-cta")
            .on("click", () => cta.emits ? NavbarMessage.ClickedCta() : undefined, { preventDefault: true })
            .onMount(TypeformPopup(cta.typeform)).children(
            h.span.class("cta-full").children(cta.full),
            h.span.class("cta-short").children(cta.short)
          )
        ),
        mobile && h.div.id("mobile-menu").class("mobile-menu")
          .attrs({
            hidden: model.hydrated ? undefined : "",
            "aria-hidden": model.hydrated ? ariaBool(!model.menuOpen) : undefined
          })
          .onMount(OnHydrated().pipe(Mount.map(() => NavbarMessage.Hydrated())))
          .children(
            h.button.class("mobile-close").attr("aria-label", "Close menu")
              .on("click", NavbarMessage.ClickedClose())
              .children(glyphs ? "✕" : ""),
            ...mobile.map(mobileItem),
            cta && h.a.attrs({ href: cta.href, target: cta.target, rel: cta.rel, id: cta.mobileId }).class("mobile-cta")
              .on("click", () => cta.emits ? NavbarMessage.ClickedMobileCta() : NavbarMessage.ClickedMobileLink(), {
                preventDefault: !!cta.emits
              })
              .onMount(TypeformPopup(cta.mobileTypeform))
              .children(cta.mobile)
          )
      )
  }
})

