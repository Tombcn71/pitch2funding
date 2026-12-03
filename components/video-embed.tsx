import { ExternalLink, Play } from "lucide-react"

/** Zet een deellink om naar een insluitbare speler (YouTube, Vimeo, Loom). */
export function embedUrl(url: string): string | null {
  try {
    const u = new URL(url)
    const host = u.hostname.replace(/^www\.|^m\./, "")
    if (host === "youtu.be") return `https://www.youtube-nocookie.com/embed/${u.pathname.slice(1)}`
    if (host === "youtube.com" || host === "youtube-nocookie.com") {
      const id = u.searchParams.get("v") ?? u.pathname.match(/^\/(?:shorts|embed|live)\/([\w-]+)/)?.[1]
      return id ? `https://www.youtube-nocookie.com/embed/${id}` : null
    }
    if (host === "vimeo.com") {
      const id = u.pathname.match(/^\/(\d+)/)?.[1]
      return id ? `https://player.vimeo.com/video/${id}` : null
    }
    if (host === "loom.com") {
      const id = u.pathname.match(/^\/(?:share|embed)\/([\w-]+)/)?.[1]
      return id ? `https://www.loom.com/embed/${id}` : null
    }
  } catch {}
  return null
}

/** Pitchvideo afspelen; zonder link een lege plek met uitleg. */
export function VideoEmbed({ url, emptyText = "No video pitch yet" }: { url?: string; emptyText?: string }) {
  if (!url) {
    return (
      <div className="flex aspect-video flex-col items-center justify-center gap-3 rounded-xl border border-line bg-subtle text-muted">
        <span className="flex h-14 w-14 items-center justify-center rounded-full border border-line">
          <Play className="ml-0.5 h-6 w-6" />
        </span>
        <p className="text-sm">{emptyText}</p>
      </div>
    )
  }
  const src = embedUrl(url)
  if (!src) {
    return (
      <a
        href={url}
        target="_blank"
        rel="noopener noreferrer"
        className="flex aspect-video items-center justify-center gap-2 rounded-xl border border-line bg-subtle text-sm font-medium hover:bg-card"
      >
        Watch the video pitch <ExternalLink className="h-4 w-4" />
      </a>
    )
  }
  return (
    <iframe
      src={src}
      title="Video pitch"
      className="aspect-video w-full rounded-xl border border-line bg-black"
      allow="accelerometer; autoplay; clipboard-write; encrypted-media; picture-in-picture; fullscreen"
      allowFullScreen
    />
  )
}
