import type { NavbarProps, NavCta, NavItem } from "./Navbar.ts"

const link = (label: string, href: string, target?: string, rel?: string): NavItem => ({
  _tag: "Link",
  label,
  href,
  ...(target ? { target } : {}),
  ...(rel ? { rel } : {})
})

export const Nav = {
  youtube: link("YouTube", "https://www.youtube.com/@MattFeroz", "_blank"),
  events: link("Events", "/events"),
  coaching: link("Coaching", "/coaching"),
  learning: {
    _tag: "Dropdown",
    label: "Learning",
    items: [{ label: "100 Hours Back AI Roadmap", href: "/roadmap" }]
  } as NavItem,
  community: link("Community", "https://www.skool.com/feroz-academy-1644", "_blank", "noopener"),
  newsletter: link("Newsletter", "/newsletter"),
  instagramAlive: link("Instagram", "https://www.instagram.com/alivecomp/", "_blank"),
  contact: link("Contact", "/contact"),
  courses: link("Courses", "/courses"),
  account: link("Account", "/account"),
  link
}

// Most pages: YouTube last.
export const standardLinks: ReadonlyArray<NavItem> = [
  Nav.events, Nav.coaching, Nav.learning, Nav.community, Nav.newsletter, Nav.youtube
]

export const standardNav = (cta: NavCta): NavbarProps => ({
  desktop: standardLinks,
  mobile: standardLinks,
  cta
})

// The "Book a free call" CTA that opens the coaching Typeform.
export const bookCallCta = (medium: string, mobileMedium = `${medium}-mobile`): NavCta => ({
  href: "https://form.typeform.com/to/VrRYF3dQ",
  full: "BOOK A FREE CALL",
  short: "BOOK",
  mobile: "BOOK A FREE CALL",
  target: "_blank",
  rel: "noopener",
  typeform: { id: "VrRYF3dQ", medium },
  mobileTypeform: { id: "VrRYF3dQ", medium: mobileMedium }
})

export const subscribeCta: NavCta = {
  href: "https://www.youtube.com/@MattFeroz?sub_confirmation=1",
  full: "SUBSCRIBE",
  short: "SUB",
  mobile: "SUBSCRIBE ON YOUTUBE",
  target: "_blank",
  rel: "noopener"
}
