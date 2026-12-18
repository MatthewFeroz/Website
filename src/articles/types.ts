// An article written from one of Matt's YouTube videos. Articles are plain
// data so the index, the article page and the JSON-LD all read the same facts.
//
// Text strings support two inline marks: `[label](https://url)` for links
// and `` `code` `` for code. Everything else is literal text.

export type Block =
  | string
  | { readonly list: ReadonlyArray<string> }
  | { readonly steps: ReadonlyArray<string> }
  | { readonly quote: string }

export type Section = {
  readonly heading: string
  // Seconds into the video where this part is covered, for a "watch" link.
  readonly at?: number
  readonly blocks: ReadonlyArray<Block>
}

export type Faq = { readonly question: string; readonly answer: string }

export type Article = {
  readonly slug: string
  // The H1 and <title>. Phrase it the way someone would search or ask.
  readonly title: string
  // Meta description and card text, under ~160 characters.
  readonly description: string
  // The short answer, shown first: two or three sentences that stand alone.
  readonly summary: string
  // ISO date the article went up.
  readonly published: string
  readonly modified?: string
  readonly video: {
    readonly id: string
    readonly title: string
    // ISO date the video was uploaded.
    readonly uploaded: string
    readonly durationSeconds: number
  }
  readonly takeaways: ReadonlyArray<string>
  readonly sections: ReadonlyArray<Section>
  readonly faqs: ReadonlyArray<Faq>
}
