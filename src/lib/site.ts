// The production origin, used for canonical URLs, structured data and the sitemap.
export const SITE_URL = "https://matthewferoz.com"

export const mattFeroz = {
  "@type": "Person",
  "@id": `${SITE_URL}/#person`,
  name: "Matt Feroz",
  alternateName: "Matthew Feroz",
  url: `${SITE_URL}/`,
  image: `${SITE_URL}/images/profile/profilepicture.webp`,
  description: "Matt Feroz makes YouTube videos about AI coding tools and is a maintainer of T3 Code.",
  knowsAbout: ["T3 Code", "Claude Code", "Codex", "AI coding agents"],
  sameAs: [
    "https://www.youtube.com/@MattFeroz",
    "https://github.com/MatthewFeroz",
    "https://x.com/matt_feroz",
    "https://www.linkedin.com/in/matthewferoz/",
    "https://www.instagram.com/mattferoz"
  ]
}
