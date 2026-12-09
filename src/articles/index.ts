import { harnessTaxClaudeCode } from "./harness-tax-claude-code.ts"
import { stopShippingAiSlop } from "./stop-shipping-ai-slop.ts"
import { t3CodeFeaturesTierList } from "./t3-code-features-tier-list.ts"
import { t3CodeNewFeatures } from "./t3-code-new-features.ts"
import { t3CodeOrchestratorV2 } from "./t3-code-orchestrator-v2.ts"
import type { Article } from "./types.ts"

export type { Article, Block, Faq, Section } from "./types.ts"

// Newest video first on the index. Add a new article here and to nothing
// else: routes, prerendering and the index page all read this list.
export const articles: ReadonlyArray<Article> = [
  harnessTaxClaudeCode,
  stopShippingAiSlop,
  t3CodeFeaturesTierList,
  t3CodeNewFeatures,
  t3CodeOrchestratorV2
].sort((a, b) => b.video.uploaded.localeCompare(a.video.uploaded))

export const findArticle = (slug: string): Article | undefined =>
  articles.find((article) => article.slug === slug)

export const articlePath = (article: Article) => `/articles/${article.slug}`
