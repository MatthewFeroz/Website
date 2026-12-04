// Substack RSS → JSON for the newsletter page's `/blog/feed` in local dev.
// Production serves the same shape from the Convex HTTP action.

const SUBSTACK_FEED = "https://matthewferoz.substack.com/feed"

export interface SubstackPost {
  readonly title: string
  readonly link: string
  readonly pubDate: string
  readonly description: string
  readonly thumbnail: string
  readonly author: string
}

const extractTag = (xml: string, tag: string): string => {
  const match = xml.match(new RegExp(`<${tag}>([^<]*)</${tag}>`))
  return match ? match[1]!.trim() : ""
}

const extractCDATA = (xml: string, tag: string): string => {
  const match = xml.match(new RegExp(`<${tag}>\\s*<!\\[CDATA\\[([\\s\\S]*?)\\]\\]>\\s*</${tag}>`))
  return match ? match[1]!.trim() : ""
}

export const parseRSS = (xml: string): Array<SubstackPost> => {
  const posts: Array<SubstackPost> = []
  for (const [, item = ""] of xml.matchAll(/<item>([\s\S]*?)<\/item>/g)) {
    let thumbnail = item.match(/<enclosure[^>]+url="([^"]+)"[^>]*type="image[^"]*"/)?.[1] ?? ""
    if (!thumbnail) {
      thumbnail = extractCDATA(item, "content:encoded").match(/<img[^>]+src="([^"]+)"/)?.[1] ?? ""
    }
    const description = (extractCDATA(item, "description") || extractTag(item, "description"))
      .replace(/<[^>]+>/g, "")
      .replace(/&amp;/g, "&")
      .replace(/&lt;/g, "<")
      .replace(/&gt;/g, ">")
      .replace(/&quot;/g, "\"")
      .replace(/&#39;/g, "'")
      .trim()
    posts.push({
      title: extractCDATA(item, "title") || extractTag(item, "title"),
      link: extractTag(item, "link"),
      pubDate: extractTag(item, "pubDate"),
      description,
      thumbnail,
      author: extractCDATA(item, "dc:creator") || extractTag(item, "dc:creator")
    })
  }
  return posts
}

export const fetchSubstackPosts = async (): Promise<{ posts: Array<SubstackPost> }> => {
  const response = await fetch(SUBSTACK_FEED)
  if (!response.ok) throw new Error(`Substack feed failed with ${response.status}`)
  return { posts: parseRSS(await response.text()) }
}
