import { useState, useRef } from 'react'

/**
 * Reusable tag/chip input.
 * Supports Space, Enter, Comma, Blur, and mobile IME space insertion.
 * Props:
 *   tags      – string[]
 *   onAdd     – (tag: string) => void
 *   onRemove  – (index: number) => void
 *   placeholder – string
 *   limit     – max tags (optional)
 */
export default function TagInput({ tags = [], onAdd, onRemove, placeholder = 'Type and press Space or Enter', limit }) {
  const [input, setInput] = useState('')
  const inputRef = useRef(null)

  const addTagsBatch = (items) => {
    let addedCount = 0
    for (const rawItem of items) {
      const val = rawItem.trim()
      if (!val) continue
      if (limit && tags.length + addedCount >= limit) break
      onAdd(val)
      addedCount += 1
    }
  }

  const submit = () => {
    const val = input.trim()
    if (!val) {
      setInput('')
      return
    }
    const parts = val.split(/[\s,]+/).filter(Boolean)
    addTagsBatch(parts)
    setInput('')
  }

  const handleChange = (e) => {
    const raw = e.target.value

    // If the user typed or inserted a trailing space or comma (works on both laptop and mobile virtual keyboards)
    if (/[\s,]+$/.test(raw)) {
      const parts = raw.split(/[\s,]+/).map(s => s.trim()).filter(Boolean)
      if (parts.length > 0) {
        addTagsBatch(parts)
      }
      setInput('')
      return
    }

    // If the user pasted or mobile autocomplete inserted multiple words separated by spaces/commas
    if (/[\s,]/.test(raw)) {
      const tokens = raw.split(/[\s,]+/)
      const completed = tokens.slice(0, -1).map(s => s.trim()).filter(Boolean)
      const remaining = tokens[tokens.length - 1]
      if (completed.length > 0) {
        addTagsBatch(completed)
      }
      setInput(remaining)
      return
    }

    setInput(raw)
  }

  const handleKey = (e) => {
    if (e.key === 'Enter' || e.key === ',' || e.key === ' ') {
      if (input.trim() || e.key !== ' ') {
        e.preventDefault()
        submit()
      } else {
        e.preventDefault()
      }
    } else if (e.key === 'Backspace' && !input && tags.length > 0) {
      onRemove(tags.length - 1)
    }
  }

  return (
    <>
      <div
        className="tag-input-container"
        onClick={() => inputRef.current?.focus()}
      >
        {tags.map((tag, i) => (
          <span key={i} className="tag-chip">
            {tag}
            <button
              type="button"
              className="tag-chip-remove"
              onClick={(e) => { e.stopPropagation(); onRemove(i) }}
              title="Remove"
            >×</button>
          </span>
        ))}
        {(!limit || tags.length < limit) && (
          <input
            ref={inputRef}
            type="text"
            className="tag-input"
            value={input}
            onChange={handleChange}
            onKeyDown={handleKey}
            onBlur={submit}
            placeholder={tags.length === 0 ? placeholder : ''}
            enterKeyHint="done"
            autoCapitalize="none"
            autoCorrect="off"
          />
        )}
      </div>
      <div className="tag-hint">Press Space, Enter, or comma to add</div>
    </>
  )
}
