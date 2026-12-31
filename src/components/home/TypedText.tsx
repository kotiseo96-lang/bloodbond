import type { CSSProperties } from "react"
import { cn } from "@/lib/utils"
import styles from "./HomeMotion.module.css"

type TypedTextProps = {
  text: string
  /** When to start, in milliseconds */
  delay: number
  /** Time for each letter, in milliseconds */
  letterMs: number
}

/** Shows the text letter by letter. The space for the full text is kept, so nothing on the page jumps. */
export default function TypedText({ text, delay, letterMs }: TypedTextProps) {
  // A new line in the text is kept as a word of its own
  const words = text.split(/(\n)|\s+/).filter(Boolean)
  let index = 0

  return (
    <>
      <span className="sr-only">{text}</span>
      <span aria-hidden="true">
        {words.map((word, wordIndex) => word === "\n" ? (
          <br key={wordIndex} />
        ) : (
          <span key={wordIndex}>
            {/* Keeps the letters of a word on one line */}
            <span className="inline-block">
              {Array.from(word).map((letter, letterIndex) => {
                const time = Math.round(delay + index++ * letterMs)
                const isLast = wordIndex === words.length - 1 && letterIndex === Array.from(word).length - 1
                return (
                  <span
                    key={letterIndex}
                    className={cn(styles.letter, isLast && styles.last)}
                    style={{ animationDelay: `${time}ms`, "--letter-delay": `${time}ms`, "--letter-time": `${letterMs}ms` } as CSSProperties}
                  >
                    {letter}
                  </span>
                )
              })}
            </span>{" "}
          </span>
        ))}
      </span>
    </>
  )
}
