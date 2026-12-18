import type { Html } from "effect/ui/html"

const links: ReadonlyArray<{ readonly label: string; readonly href: string; readonly external?: true }> = [
  { label: "About", href: "/about" },
  { label: "Sponsorship", href: "/sponsorship" },
  { label: "YouTube", href: "https://www.youtube.com/@MattFeroz", external: true },
  { label: "X", href: "https://x.com/matt_feroz", external: true },
  { label: "LinkedIn", href: "https://www.linkedin.com/in/matthewferoz/", external: true },
  { label: "GitHub", href: "https://github.com/MatthewFeroz", external: true },
  { label: "Instagram", href: "https://www.instagram.com/mattferoz", external: true },
  { label: "Newsletter", href: "/newsletter" },
  { label: "Terms", href: "/terms" },
  { label: "Privacy", href: "/privacy" }
]

// The same footer on every page except the homepage.
export const SiteFooter = <M>(h: Html.H<M>) =>
  h.footer.class("site-footer").children(
    h.div.class("footer-inner").children(
      h.a.attr("href", "/").class("footer-logo").children("MATT FEROZ"),
      h.nav.class("footer-menu").attr("aria-label", "Footer").children(
        ...links.map((link) =>
          h.a.attrs(link.external ? { href: link.href, target: "_blank", rel: "noopener" } : { href: link.href })
            .class("footer-link").children(link.label)
        )
      )
    )
  )
