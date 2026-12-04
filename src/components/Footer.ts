import type { Html } from "effect/ui/html"

export interface FooterLink {
  readonly label: string
  readonly href: string
  readonly target?: string
  readonly rel?: string
}

// The links footers pick from. Pages list them in their own order.
export const FooterLinks = {
  sponsorship: { label: "Sponsorship", href: "/sponsorship" },
  youtube: { label: "YouTube", href: "https://www.youtube.com/@MattFeroz", target: "_blank" },
  instagram: { label: "Instagram", href: "https://www.instagram.com/mattferoz", target: "_blank" },
  instagramAlive: { label: "Instagram", href: "https://www.instagram.com/alivecomp/", target: "_blank" },
  newsletter: { label: "Newsletter", href: "/newsletter" },
  community: { label: "Community", href: "https://www.skool.com/feroz-academy-1644", target: "_blank", rel: "noopener" },
  contact: { label: "Contact", href: "/contact" },
  termsAndConditions: { label: "Terms & Conditions", href: "/terms" },
  terms: { label: "Terms", href: "/terms" },
  privacy: { label: "Privacy Policy", href: "/privacy" }
} satisfies Record<string, FooterLink>

export const SiteFooter = <M>(h: Html.H<M>, links: ReadonlyArray<FooterLink>) =>
  h.footer.class("site-footer").children(
    h.div.class("footer-inner").children(
      h.a.attr("href", "/").class("footer-logo").children("MATT FEROZ"),
      h.nav.class("footer-menu").children(
        ...links.map((link) =>
          h.a.attrs({ href: link.href, target: link.target, rel: link.rel }).class("footer-link").children(link.label)
        )
      )
    )
  )
