import { HtmlHead } from "effect/ui/html"

// Font Awesome icons, loaded only on pages that use them.
export const fontAwesome = HtmlHead.link({
  rel: "stylesheet",
  href: "https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.0.0/css/all.min.css"
})
