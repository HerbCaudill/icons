import { useEffect, useState } from "react"

/** Keep a value across reloads of this tab, so a silent app update leaves the view as it was. */
export function useTabState<T>(
  /** Session storage key. */
  key: string,
  /** Value for a new visit, or when the stored one is missing or no longer valid. */
  initial: T,
  /** Whether a stored value can still be used. */
  isValid: (value: unknown) => value is T,
) {
  const [value, setValue] = useState<T>(() => {
    try {
      const saved: unknown = JSON.parse(sessionStorage.getItem(key) ?? "null")
      if (isValid(saved)) return saved
    } catch {
      /* Browsing still works when the browser blocks storage. */
    }
    return initial
  })

  useEffect(() => {
    try {
      sessionStorage.setItem(key, JSON.stringify(value))
    } catch {
      /* Keeping the view across reloads is optional when storage is blocked. */
    }
  }, [key, value])

  return [value, setValue] as const
}
