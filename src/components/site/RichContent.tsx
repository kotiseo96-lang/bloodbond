import DOMPurify from "isomorphic-dompurify"
import { toRichText } from "@/lib/rich-text"
import { cn } from "@/lib/utils"

/** Shows text written in the admin editor. Unsafe HTML is removed. */
export default function RichContent({ content, className }: { content: string; className?: string }) {
  return (
    <div
      className={cn("prose prose-neutral max-w-none break-words", className)}
      dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(toRichText(content)) }}
    />
  )
}
