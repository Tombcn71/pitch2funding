"use client"

import { store } from "@/lib/store"
import { startupInbox } from "@/lib/notifications"
import { trainings } from "@/lib/trainings"
import { programmeState } from "@/lib/accelerator"

export function SiteFooter() {
  return (
    <footer className="border-t border-line print:hidden">
      <div className="mx-auto flex max-w-5xl flex-col items-center justify-between gap-2 px-4 py-6 text-sm text-muted sm:flex-row sm:px-6">
        <p>
          Prototype — demo data is stored in this browser.{" "}
          <button
            onClick={() => {
              if (!confirm("Reset all demo data?")) return
              store.reset()
              startupInbox.reset()
              trainings.reset()
              programmeState.reset()
            }}
            className="cursor-pointer underline underline-offset-4 hover:text-fg"
          >
            Reset demo
          </button>
        </p>
        <p>
          <a href="/contact" className="mr-4 hover:text-fg">
            Contact
          </a>
          Built by{" "}
          <a href="https://mooiwebdesign.com" target="_blank" rel="noopener noreferrer" className="text-fg hover:underline">
            mooiwebdesign.com
          </a>
        </p>
      </div>
    </footer>
  )
}
