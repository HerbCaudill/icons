import { useEffect, useRef, useState, type CSSProperties } from "react"
import { Icon } from "@iconify/react"
import { getIconData } from "@iconify/utils"
import { Button } from "@/components/ui/button"
import { Glyph } from "@/components/Glyph"
import { ColorPicker } from "@/components/ColorPicker"
import { DotPicker } from "@/components/DotPicker"
import { HeaderSettings } from "@/components/HeaderSettings"
import { UpdateNotice } from "@/components/UpdateNotice"
import { iconSearchIndexes, iconSets, iconSizeOptions, iconStrokeOptions } from "@/lib/constants"
import { filterIcons } from "@/lib/filterIcons"
import { readIconSet } from "@/lib/readIconSet"
import { saveIconSet } from "@/lib/saveIconSet"
import { useTabState } from "@/lib/useTabState"
import type { IconSet } from "@/lib/types"

/** Browse an entire collection and copy an icon name with one click. */
export function App(
  /** No external configuration is required. */
  _props: Props,
) {
  const [set, setSet] = useState<IconSet>(readIconSet)
  const [query, setQuery] = useTabState("icons:query", "", isString)
  const [message, setMessage] = useState("")
  const [iconColor, setIconColor] = useTabState("icons:color", "#454545", isHexColor)
  const [iconSize, setIconSize] = useTabState<number>("icons:size", 48, isSizeOption)
  const [iconStroke, setIconStroke] = useTabState<number>("icons:stroke", 2, isStrokeOption)
  const filterRef = useRef<HTMLInputElement>(null)
  const collection = iconSets[set]
  const results = filterIcons(iconSearchIndexes[set], query)

  useEffect(() => {
    // Focus after layout as well as at mount, including standalone mobile launches.
    const frame = window.requestAnimationFrame(() =>
      filterRef.current?.focus({ preventScroll: true }),
    )
    return () => window.cancelAnimationFrame(frame)
  }, [])

  useEffect(() => {
    if (!message) return
    const timeout = window.setTimeout(() => setMessage(""), 2500)
    return () => window.clearTimeout(timeout)
  }, [message])

  useEffect(() => {
    /** Focus the filter from anywhere outside a text field. */
    function onKeyDown(event: KeyboardEvent) {
      const target = event.target as HTMLElement
      const editing =
        target instanceof HTMLInputElement ||
        target instanceof HTMLTextAreaElement ||
        target.isContentEditable
      if (
        (event.key === "/" && !editing) ||
        ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k")
      ) {
        event.preventDefault()
        filterRef.current?.focus()
        filterRef.current?.select()
      }
      if (event.key === "Escape" && target === filterRef.current) {
        setQuery("")
        setMessage("")
      }
    }
    window.addEventListener("keydown", onKeyDown)
    return () => window.removeEventListener("keydown", onKeyDown)
  }, [])

  /** Apply one collection globally and remember it for future visits. */
  function changeSet(next: IconSet) {
    setSet(next)
    saveIconSet(next)
    setMessage("")
    filterRef.current?.focus()
  }

  /** Reset the filter and keep the next keystroke in the search field. */
  function clearFilter() {
    setQuery("")
    setMessage("")
    filterRef.current?.focus()
  }

  /** Copy the icon name directly from the clicked card. */
  async function copyName(
    /** Name within the selected collection. */
    name: string,
  ) {
    try {
      await navigator.clipboard.writeText(name)
      setMessage(`Copied ${name}`)
    } catch {
      setMessage(`Couldn't copy ${name}. Try again or copy the name manually.`)
    }
  }

  return (
    <div className="app-shell">
      <header className="app-header">
        <div className="search-controls">
          <div className="search-field">
            <Glyph name="search" size={18} />
            <input
              ref={filterRef}
              type="search"
              aria-label="Filter icons"
              autoFocus
              placeholder={`Search ${collection.label} icons…`}
              value={query}
              onChange={event => {
                setQuery(event.target.value)
                setMessage("")
              }}
              autoComplete="off"
              spellCheck={false}
            />
            {query ? (
              <button className="clear-button" aria-label="Clear filter" onClick={clearFilter}>
                <Glyph name="x" size={16} />
              </button>
            ) : (
              <kbd title="Press / or ⌘K / Ctrl K to search">/</kbd>
            )}
          </div>
          <span className="count" role="status">
            {results.length.toLocaleString()} {query ? "matches" : "icons"}
          </span>
        </div>
        <HeaderSettings>
          <div className="header-controls">
            <ColorPicker value={iconColor} onChange={setIconColor} />
            <DotPicker
              className="size-picker"
              label="Icon size"
              options={iconSizeOptions}
              value={iconSize}
              onChange={setIconSize}
              suffix="px"
            />
            {set === "tabler" && (
              <DotPicker
                className="stroke-picker"
                label="Stroke"
                options={iconStrokeOptions}
                value={iconStroke}
                onChange={setIconStroke}
              />
            )}
            <div className="set-picker">
              <label htmlFor="icon-set">Icon set</label>
              <div className="select-wrap">
                <select
                  id="icon-set"
                  value={set}
                  onChange={event => changeSet(event.target.value as IconSet)}
                >
                  {Object.entries(iconSets).map(([key, value]) => (
                    <option key={key} value={key}>
                      {value.label}
                    </option>
                  ))}
                </select>
                <Glyph name="chevron-down" size={14} />
              </div>
            </div>
          </div>
        </HeaderSettings>
      </header>
      <main aria-label={`${collection.label} icons`}>
        {results.length ? (
          <div
            className="icon-grid"
            data-icon-set={set}
            style={
              {
                color: iconColor,
                "--icon-size": `${iconSize}px`,
                "--icon-stroke": iconStroke,
              } as CSSProperties
            }
          >
            {results.map(name => {
              const icon = getIconData(collection.data, name)
              return (
                <button
                  className="icon-card"
                  key={name}
                  aria-label={`Copy ${name}`}
                  title={`Copy ${name}`}
                  onClick={() => void copyName(name)}
                >
                  {icon && (
                    <Icon icon={icon} width={iconSize} height={iconSize} aria-hidden="true" />
                  )}
                  <span>{name}</span>
                </button>
              )
            })}
          </div>
        ) : (
          <div className="empty-state">
            <Glyph name="search-off" size={40} />
            <h2>No icons found</h2>
            <p>Try a shorter name or choose another icon set.</p>
            <Button variant="outline" onClick={clearFilter}>
              Clear filter
            </Button>
          </div>
        )}
      </main>
      <div className="copy-toast" role="status">
        {message}
      </div>
      <UpdateNotice />
    </div>
  )
}

/** Whether a stored search is usable. */
function isString(
  /** Stored value. */
  value: unknown,
): value is string {
  return typeof value === "string"
}

/** Whether a stored color is a complete six-digit hex color. */
function isHexColor(
  /** Stored value. */
  value: unknown,
): value is string {
  return typeof value === "string" && /^#[\da-f]{6}$/.test(value)
}

/** Whether a stored size is still offered. */
function isSizeOption(
  /** Stored value. */
  value: unknown,
): value is number {
  return iconSizeOptions.some(option => option === value)
}

/** Whether a stored stroke width is still offered. */
function isStrokeOption(
  /** Stored value. */
  value: unknown,
): value is number {
  return iconStrokeOptions.some(option => option === value)
}

type Props = Record<string, never>
