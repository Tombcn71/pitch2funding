"use client"

import { useSyncExternalStore } from "react"

/** Klein reactief localStorage-object (prototype). */
export function createLocalStore<T extends object>(key: string, seed: () => T) {
  const listeners = new Set<() => void>()
  let cache: T | null = null

  const get = (): T => {
    if (cache) return cache
    try {
      const raw = localStorage.getItem(key)
      cache = raw ? { ...seed(), ...JSON.parse(raw) } : seed()
    } catch {
      cache = seed()
    }
    return cache!
  }
  const set = (next: T) => {
    cache = next
    try {
      localStorage.setItem(key, JSON.stringify(next))
    } catch {}
    listeners.forEach((l) => l())
  }
  const subscribe = (l: () => void) => {
    listeners.add(l)
    return () => {
      listeners.delete(l)
    }
  }
  const use = (): T | null => useSyncExternalStore(subscribe, get, () => null)

  return { get, set, use, update: (patch: Partial<T>) => set({ ...get(), ...patch }), reset: () => set(seed()) }
}
