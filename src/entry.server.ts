import { layerHttp } from "effect/ui/html/HtmlServerHttp"
import { document } from "virtual:effect/ui/document"
import { App } from "./App.ts"
import { AppRoute, prerenderPaths } from "./routes.ts"

export default layerHttp(App, { routes: AppRoute, document, base: import.meta.env.BASE_URL })

export const prerender = prerenderPaths
