// The production origin, used for canonical URLs, structured data and the sitemap.
export const SITE_URL = "https://matthewferoz.com"

// Matt as one schema.org entity. The homepage carries the full node; every
// other page points at it by @id, so search engines and AI answers tie the
// articles, services and guides to the same person.
export const PERSON_ID = `${SITE_URL}/#person`

export const person = {
  "@type": "Person",
  "@id": PERSON_ID,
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
} as const

// A reference to `person` for author, publisher and provider fields. It keeps
// the name and URL so the page still reads correctly on its own.
export const personRef = { "@type": "Person", "@id": PERSON_ID, name: "Matt Feroz", url: `${SITE_URL}/` } as const
