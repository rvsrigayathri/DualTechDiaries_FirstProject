import { useState, useMemo } from 'react'
import { PROGRAMMING_LANGUAGE_SECTORS } from '../../data/programmingLanguages'

/**
 * Interactive multi-select programming language picker organized across
 * Both Core & IT, IT Sector, and Core/Hardware/Industrial sectors.
 */
export default function ProgrammingLanguagePicker({ selected = [], onAdd, onRemove }) {
  const [isOpen, setIsOpen] = useState(true)
  const [activeSector, setActiveSector] = useState('all')
  const [search, setSearch] = useState('')
  const [showDetails, setShowDetails] = useState(false)

  const sectorCounts = useMemo(() => {
    const counts = { all: 0 }
    for (const sector of PROGRAMMING_LANGUAGE_SECTORS) {
      const count = sector.groups.reduce((sum, g) => sum + g.items.length, 0)
      counts[sector.id] = count
      counts.all += count
    }
    return counts
  }, [])

  const findSelectedIndex = (name) => {
    const target = name.trim().toLowerCase()
    return selected.findIndex(tag => tag.trim().toLowerCase() === target)
  }

  const handleToggleLanguage = (name) => {
    const idx = findSelectedIndex(name)
    if (idx !== -1) {
      onRemove(idx)
    } else {
      onAdd(name)
    }
  }

  const visibleSectors = useMemo(() => {
    const q = search.trim().toLowerCase()
    return PROGRAMMING_LANGUAGE_SECTORS
      .filter(s => activeSector === 'all' || s.id === activeSector)
      .map(s => ({
        ...s,
        groups: s.groups
          .map(g => ({
            ...g,
            items: g.items.filter(item =>
              !q ||
              item.name.toLowerCase().includes(q) ||
              item.description.toLowerCase().includes(q) ||
              (g.title && g.title.toLowerCase().includes(q))
            )
          }))
          .filter(g => g.items.length > 0)
      }))
      .filter(s => s.groups.length > 0)
  }, [activeSector, search])

  return (
    <div className="lang-picker-card">
      <div className="lang-picker-topbar">
        <div className="lang-picker-heading">
          <span className="lang-picker-title">Quick Select by Sector</span>
          <span className="lang-picker-count">{sectorCounts.all} options</span>
        </div>
        <button
          type="button"
          className="btn btn-ghost btn-xs"
          onClick={() => setIsOpen(v => !v)}
          aria-expanded={isOpen}
        >
          {isOpen ? '▲ Hide Options' : '▼ Select Options'}
        </button>
      </div>

      {isOpen && (
        <div className="lang-picker-body">
          {/* Search + Details Toggle */}
          <div className="lang-picker-controls">
            <input
              type="text"
              className="lang-picker-search"
              placeholder="Search language or use case (e.g. Python, VLSI, PLC, Android)…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            {search && (
              <button
                type="button"
                className="btn btn-ghost btn-xs"
                onClick={() => setSearch('')}
                aria-label="Clear search"
              >
                ✕
              </button>
            )}
            <label className="lang-details-toggle">
              <input
                type="checkbox"
                checked={showDetails}
                onChange={(e) => setShowDetails(e.target.checked)}
              />
              <span>Show descriptions</span>
            </label>
          </div>

          {/* Sector Tabs */}
          <div className="lang-sector-tabs" role="tablist" aria-label="Programming language sectors">
            <button
              type="button"
              role="tab"
              aria-selected={activeSector === 'all'}
              className={`lang-sector-tab${activeSector === 'all' ? ' active' : ''}`}
              onClick={() => setActiveSector('all')}
            >
              All ({sectorCounts.all})
            </button>
            {PROGRAMMING_LANGUAGE_SECTORS.map(sec => (
              <button
                key={sec.id}
                type="button"
                role="tab"
                aria-selected={activeSector === sec.id}
                className={`lang-sector-tab${activeSector === sec.id ? ' active' : ''}`}
                onClick={() => setActiveSector(sec.id)}
              >
                {sec.shortLabel} ({sectorCounts[sec.id]})
              </button>
            ))}
          </div>

          {/* Sector & Subgroup Option Lists */}
          <div className="lang-sectors-list">
            {visibleSectors.length === 0 ? (
              <div className="lang-picker-empty">
                No languages match &ldquo;{search}&rdquo;. You can still type and add any custom language above.
              </div>
            ) : (
              visibleSectors.map(sector => (
                <div key={sector.id} className="lang-sector-block">
                  <div className="lang-sector-header">
                    <div className="lang-sector-title">{sector.label}</div>
                    <div className="lang-sector-subtitle">{sector.subtitle}</div>
                  </div>

                  {sector.groups.map(group => (
                    <div key={group.id} className="lang-group-block">
                      {group.title && (
                        <div className="lang-group-title">{group.title}</div>
                      )}
                      {group.note && (
                        <div className="lang-group-note">Note: {group.note}</div>
                      )}

                      <div className={showDetails ? 'lang-options-detailed' : 'lang-options-grid'}>
                        {group.items.map(item => {
                          const isSelected = findSelectedIndex(item.name) !== -1
                          return (
                            <button
                              key={item.name}
                              type="button"
                              aria-pressed={isSelected}
                              title={item.description}
                              className={`lang-option-btn${showDetails ? ' detailed' : ''}${isSelected ? ' selected' : ''}`}
                              onClick={() => handleToggleLanguage(item.name)}
                            >
                              <span className="lang-option-head">
                                <span className="lang-option-check">{isSelected ? '✓' : '+'}</span>
                                <span className="lang-option-name">{item.name}</span>
                              </span>
                              {showDetails && (
                                <span className="lang-option-desc">{item.description}</span>
                              )}
                            </button>
                          )
                        })}
                      </div>
                    </div>
                  ))}
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  )
}
