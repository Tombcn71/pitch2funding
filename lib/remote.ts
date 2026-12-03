"use client"

import { useSyncExternalStore } from "react"

/**
 * Data van de server in de browser: eerst ophalen, wijzigingen meteen tonen (optimistisch)
 * en dan naar de server sturen. Mislukt dat, dan wordt opnieuw opgehaald.
 */
export function createRemote<T>(fetcher: () => Promise<T>) {
  let cache: T | null = null
  let loading: Promise<void> | null = null
  const listeners = new Set<() => void>()
  const emit = () => listeners.forEach((l) => l())

  const refresh = () => {
    loading ??= fetcher()
      .then((data) => {
        cache = data
        emit()
      })
      .catch(() => {})
      .finally(() => {
        loading = null
      })
    return loading
  }

  const subscribe = (l: () => void) => {
    listeners.add(l)
    if (cache === null) void refresh()
    return () => {
      listeners.delete(l)
    }
  }

  const remote = {
    /** Huidige data (`null` = nog niet geladen). */
    get: () => cache,
    use: (): T | null => useSyncExternalStore(subscribe, () => cache, () => null),
    /** Meteen tonen in de browser. */
    local(fn: (current: T) => T) {
      if (cache === null) return
      cache = fn(cache)
      emit()
    },
    /** Naar de server sturen; bij een fout opnieuw ophalen. */
    send<R>(p: Promise<R>): Promise<R> {
      p.catch(() => void refresh())
      return p
    },
    refresh,
    /** Leegmaken (bijv. na in- of uitloggen) en opnieuw ophalen als iemand kijkt. */
    reset() {
      cache = null
      emit()
      if (listeners.size) void refresh()
    },
  }
  all.add(remote)
  return remote
}

const all = new Set<{ reset: () => void; refresh: () => Promise<void> }>()

/** Alle data opnieuw laden, bijv. als iemand in- of uitlogt. */
export function resetAllRemote() {
  all.forEach((r) => r.reset())
}

/** Bij terugkomen naar het tabblad verse data ophalen (bijv. nieuwe feedback van de coach). */
export function refreshAllRemote() {
  all.forEach((r) => void r.refresh())
}
