import { useState, useRef } from 'react'

/**
 * Reusable tag/chip input.
 * - Single space is preserved inside the input so multi-word skills like "Spring Boot" or "VS Code" work naturally.
 * - Double Space (press Space twice), Comma (,), Enter, Blur, or tapping "+ Add" creates the blue skill pill.
 */
export default function TagInput({ tags = [], onAdd, onRemove, placeholder = 'Type skill and press Enter', limit }) {
  const [input, setInput] = useState('')
  const inputRef = useRef(null)

  const addTagsBatch = (items) => {
    let addedCount = 0
    for (const rawItem of items) {
      const val = rawItem.replace(/\s+/g, ' ').trim()
      if (!val) continue
      if (limit && tags.length + addedCount >= limit) break
      onAdd(val)
      addedCount += 1
    }
  }

  const submit = () => {
    const val = input.replace(/\s+/g, ' ').trim()
    if (!val) {
      setInput('')
      return
    }
    const parts = val.split(',').map(s => s.trim()).filter(Boolean)
    addTagsBatch(parts)
    setInput('')
  }

  const handleChange = (e) => {
    const raw = e.target.value

    // Ignore leading whitespace
    if (!raw.trim()) {
      setInput('')
      return
    }

    // Double space ("  ") -> commit multi-word skill as blue chip (works on mobile & laptop)
    if (/\s{2,}$/.test(raw)) {
      const parts = raw.split(',').map(s => s.replace(/\s+/g, ' ').trim()).filter(Boolean)
      if (parts.length > 0) {
        addTagsBatch(parts)
      }
      setInput('')
      return
    }

    // Comma (",") -> commit skill(s) before comma, preserve single spaces inside names like "Spring Boot"
    if (raw.includes(',')) {
      const tokens = raw.split(',')
      const completed = tokens.slice(0, -1).map(s => s.replace(/\s+/g, ' ').trim()).filter(Boolean)
      const remaining = tokens[tokens.length - 1].replace(/^\s+/, '')
      if (completed.length > 0) {
        addTagsBatch(completed)
      }
      setInput(remaining)
      return
    }

    setInput(raw)
  }

  const handleKey = (e) => {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault()
      submit()
    } else if (e.key === ' ' && input.endsWith(' ') && input.trim()) {
      // Pressing Space a second time immediately converts "Spring Boot" to a blue chip
      e.preventDefault()
      submit()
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
          <>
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
            {input.trim() && (
              <button
                type="button"
                className="tag-add-btn"
                onMouseDown={(e) => {
                  e.preventDefault()
                  submit()
                  inputRef.current?.focus()
                }}
                onClick={(e) => {
                  e.stopPropagation()
                  if (input.trim()) {
                    submit()
                    inputRef.current?.focus()
                  }
                }}
                title="Add as skill chip"
              >
                + Add
              </button>
            )}
          </>
        )}
      </div>
      <div className="tag-hint">Type multi-word skills freely (e.g. Spring Boot) · Press Enter, comma, double-space, or + Add</div>
    </>
  )
}
