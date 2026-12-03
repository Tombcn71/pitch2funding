import { X } from "lucide-react"
import type { Feedback } from "@/lib/store"
import { formatDate } from "./ui"
import { Avatar } from "./avatar"
import { coach } from "@/lib/coach"

export function FeedbackNote({
  note,
  label,
  onDelete,
  className = "",
}: {
  note: Feedback
  label?: string
  onDelete?: () => void
  className?: string
}) {
  return (
    <div className={`relative rounded-lg border-l-2 border-fg bg-subtle px-4 py-3 text-sm ${className}`}>
      <p className="mb-1.5 flex items-center gap-2 pr-6 text-xs text-muted">
        <Avatar src={note.author === coach.name ? coach.photo : undefined} name={note.author} size={20} />
        <span>
          {label && <span className="font-medium text-fg">{label} · </span>}
          {note.author} · {formatDate(note.createdAt)}
        </span>
      </p>
      <p className="leading-relaxed whitespace-pre-line">{note.body}</p>
      {onDelete && (
        <button
          onClick={onDelete}
          aria-label="Delete feedback"
          className="absolute top-2 right-2 cursor-pointer p-1 text-muted hover:text-danger"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      )}
    </div>
  )
}
