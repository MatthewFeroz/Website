import { Effect, Queue, Schema, Stream } from "effect"
import { Mount, UiSchema } from "effect/ui"
import { Html, HtmlCommand, HtmlHead, HtmlSubscription } from "effect/ui/html"
import { AuthControls } from "./AuthControls.ts"

// The site-wide navbar: the same links, "Learning" dropdown, SPONSORS
// button and mobile menu on every page.

type NavItem =
  | { readonly _tag: "Link"; readonly label: string; readonly href: string }
  | { readonly _tag: "Dropdown"; readonly label: string; readonly items: ReadonlyArray<{ readonly label: string; readonly href: string }> }

const links: ReadonlyArray<NavItem> = [
  { _tag: "Link", label: "Events", href: "/events" },
  { _tag: "Link", label: "Coaching", href: "/coaching" },
  { _tag: "Dropdown", label: "Learning", items: [
    { label: "100 Hours Back AI Roadmap", href: "/roadmap" },
    { label: "T3 Code Tutorials", href: "/t3-code" }
  ] },
  { _tag: "Link", label: "Articles", href: "/articles" },
  { _tag: "Link", label: "Newsletter", href: "/newsletter" },
  { _tag: "Link", label: "About", href: "/about" }
]

const cta = { href: "/sponsorship", full: "SPONSORS", short: "SPONSORS", mobile: "SPONSORS" }

export const NavbarProps = Schema.Struct({
  // The course pages show Clerk sign-in controls; this is where sign-out lands.
  authSignOutUrl: Schema.optional(Schema.String)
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
  Focused: {}
})
type NavbarMessage = typeof NavbarMessage.Type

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
  message: NavbarMessage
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
  subscriptions: ({ model }) => [
    HtmlSubscription.onWindow("scroll", ({ top }) => NavbarMessage.Scrolled({ top })),
    (model.menuOpen || model.dropdownOpen) &&
    HtmlSubscription.onDocument("keydown", ({ key }) => key === "Escape" ? NavbarMessage.PressedEscape() : undefined),
    model.menuOpen &&
    HtmlSubscription.onMediaQuery("(min-width: 900px)", (matches) =>
      matches ? NavbarMessage.ReachedDesktopWidth() : undefined)
  ],
  head: ({ model }) => [HtmlHead.bodyClass(model.menuOpen ? ["menu-open"] : [])],
  view: (h, model) => {
    const desktopItem = (item: NavItem) => {
      switch (item._tag) {
        case "Link":
          return h.a.attr("href", item.href).class("nav-link").children(item.label)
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
          return h.a.attr("href", item.href).class("mobile-link")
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

    const ctaLink = h.a.attr("href", cta.href).class("nav-cta").children(
      h.span.class("cta-full").children(cta.full),
      h.span.class("cta-short").children(cta.short)
    )

    return h.header.class("navbar", model.hidden && "navbar-hidden")
      .onMount(OnOutsideClick().pipe(Mount.map(() => NavbarMessage.ClickedOutsideNavbar())))
      .children(
        h.div.class("nav-inner").children(
          h.a.attr("href", "/").class("nav-logo").children(
            h.span.class("logo-full").children("MATT FEROZ"),
            h.span.class("logo-short").children("FEROZ")
          ),
          h.button.ref(toggleRef).class("nav-toggle")
            .attrs({
              type: "button",
              "aria-label": model.menuOpen ? "Close menu" : "Open menu",
              "aria-expanded": ariaBool(model.menuOpen),
              "aria-controls": "mobile-menu"
            })
            .on("click", NavbarMessage.ClickedToggle())
            .children("☰"),
          h.nav.class("nav-menu").children(...links.map(desktopItem)),
          // The header is a three-column grid on desktop, so the sign-in
          // slot shares the button's column instead of wrapping to a new row.
          h.props.authSignOutUrl === undefined
            ? ctaLink
            : h.div.class("nav-actions").children(
              ctaLink,
              AuthControls(h, { props: { afterSignOutUrl: h.props.authSignOutUrl } })
            )
        ),
        h.div.id("mobile-menu").class("mobile-menu")
          .attrs({
            hidden: model.hydrated ? undefined : "",
            "aria-hidden": model.hydrated ? ariaBool(!model.menuOpen) : undefined
          })
          .onMount(OnHydrated().pipe(Mount.map(() => NavbarMessage.Hydrated())))
          .children(
            h.button.class("mobile-close").attr("aria-label", "Close menu")
              .on("click", NavbarMessage.ClickedClose())
              .children("✕"),
            ...links.map(mobileItem),
            h.a.attr("href", cta.href).class("mobile-cta")
              .on("click", NavbarMessage.ClickedMobileLink())
              .children(cta.mobile)
          )
      )
  }
})

