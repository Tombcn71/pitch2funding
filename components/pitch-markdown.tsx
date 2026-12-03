import type { ReactNode } from "react"

/** Minimale Markdown-weergave voor de gegenereerde pitch (koppen, lijsten, **vet**, *cursief*). */
export function PitchMarkdown({ text }: { text: string }) {
  const blocks: ReactNode[] = []
  let list: { ordered: boolean; items: string[] } | null = null

  const flush = () => {
    if (!list) return
    const Tag = list.ordered ? "ol" : "ul"
    blocks.push(
      <Tag key={blocks.length} className={`my-3 space-y-1.5 pl-5 ${list.ordered ? "list-decimal" : "list-disc"}`}>
        {list.items.map((item, i) => (
          <li key={i}>{inline(item)}</li>
        ))}
      </Tag>,
    )
    list = null
  }

  for (const raw of text.split("\n")) {
    const line = raw.trim()
    const bullet = line.match(/^[-*]\s+(.*)/)
    const numbered = line.match(/^\d+[.)]\s+(.*)/)

    if (bullet || numbered) {
      const ordered = !!numbered
      if (list && list.ordered !== ordered) flush()
      list ??= { ordered, items: [] }
      list.items.push((bullet ?? numbered)![1])
      continue
    }
    flush()

    if (!line || /^-{3,}$/.test(line)) continue
    const k = blocks.length
    if (line.startsWith("### ")) blocks.push(<h4 key={k} className="mt-6 mb-2 font-semibold">{inline(line.slice(4))}</h4>)
    else if (line.startsWith("## ")) blocks.push(<h3 key={k} className="mt-8 mb-3 text-lg font-semibold">{inline(line.slice(3))}</h3>)
    else if (line.startsWith("# ")) blocks.push(<h2 key={k} className="mb-4 text-2xl font-semibold tracking-tight">{inline(line.slice(2))}</h2>)
    else blocks.push(<p key={k} className="my-3 leading-relaxed">{inline(line)}</p>)
  }
  flush()

  return <div className="text-[15px] sm:text-base">{blocks}</div>
}

function inline(text: string): ReactNode[] {
  return text.split(/(\*\*[^*]+\*\*|\*[^*]+\*)/g).map((part, i) => {
    if (part.startsWith("**") && part.endsWith("**")) return <strong key={i}>{part.slice(2, -2)}</strong>
    if (part.startsWith("*") && part.endsWith("*") && part.length > 2) return <em key={i}>{part.slice(1, -1)}</em>
    return part
  })
}
