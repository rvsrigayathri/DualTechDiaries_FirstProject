import { useState, useMemo } from 'react'

/**
 * Reusable sector/topic-organized multi-select picker for Technical Skills categories.
 * Keeps typed custom tags intact while allowing one-click add/remove across IT and Core domains.
 */
export default function SkillOptionPicker({
  catalog,
  selected = [],
  onAdd,
  onRemove,
  defaultOpen = false
}) {
  const [isOpen, setIsOpen] = useState(defaultOpen)
  const [activeSector, setActiveSector] = useState('all')
  const [search, setSearch] = useState('')
  const [showDetails, setShowDetails] = useState(false)

  const sectors = catalog?.sectors || []

  const sectorCounts = useMemo(() => {
    const counts = { all: 0 }
    for (const sector of sectors) {
      const count = sector.groups.reduce((sum, g) => sum + g.items.length, 0)
      counts[sector.id] = count
      counts.all += count
    }
    return counts
  }, [sectors])

  const selectedInCatalogCount = useMemo(() => {
    const selectedSet = new Set(selected.map(s => s.trim().toLowerCase()))
    let count = 0
    for (const sector of sectors) {
      for (const group of sector.groups) {
        for (const item of group.items) {
          if (selectedSet.has(item.name.trim().toLowerCase())) count++
        }
      }
    }
    return count
  }, [sectors, selected])

  const findSelectedIndex = (name) => {
    const target = name.trim().toLowerCase()
    return selected.findIndex(tag => tag.trim().toLowerCase() === target)
  }

  const handleToggleOption = (name) => {
    const idx = findSelectedIndex(name)
    if (idx !== -1) {
      onRemove(idx)
    } else {
      onAdd(name)
    }
  }

  const visibleSectors = useMemo(() => {
    const q = search.trim().toLowerCase()
    return sectors
      .filter(s => activeSector === 'all' || s.id === activeSector)
      .map(s => ({
        ...s,
        groups: s.groups
          .map(g => ({
            ...g,
            items: g.items.filter(item =>
              !q ||
              item.name.toLowerCase().includes(q) ||
              (item.description && item.description.toLowerCase().includes(q)) ||
              (g.title && g.title.toLowerCase().includes(q))
            )
          }))
          .filter(g => g.items.length > 0)
      }))
      .filter(s => s.groups.length > 0)
  }, [sectors, activeSector, search])

  if (!catalog || sectors.length === 0) return null

  return (
    <div className="lang-picker-card">
      <div className="lang-picker-topbar">
        <div className="lang-picker-heading">
          <span className="lang-picker-title">{catalog.heading || 'Quick Select Options'}</span>
          <span className="lang-picker-count">{sectorCounts.all} options</span>
          {selectedInCatalogCount > 0 && (
            <span className="lang-picker-count selected">{selectedInCatalogCount} selected</span>
          )}
        </div>
        <button
          type="button"
          className="btn btn-xs lang-picker-toggle-btn"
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
              placeholder={catalog.searchPlaceholder || 'Filter options…'}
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

          {/* Sector / Topic Filter Tabs */}
          {sectors.length > 1 && (
            <div className="lang-sector-tabs" role="tablist" aria-label={catalog.heading || 'Skill topic filters'}>
              <button
                type="button"
                role="tab"
                aria-selected={activeSector === 'all'}
                className={`lang-sector-tab${activeSector === 'all' ? ' active' : ''}`}
                onClick={() => setActiveSector('all')}
              >
                All ({sectorCounts.all})
              </button>
              {sectors.map(sec => (
                <button
                  key={sec.id}
                  type="button"
                  role="tab"
                  aria-selected={activeSector === sec.id}
                  className={`lang-sector-tab${activeSector === sec.id ? ' active' : ''}`}
                  onClick={() => setActiveSector(sec.id)}
                >
                  {sec.shortLabel || sec.label} ({sectorCounts[sec.id]})
                </button>
              ))}
            </div>
          )}

          {/* Topic & Option Lists */}
          <div className="lang-sectors-list">
            {visibleSectors.length === 0 ? (
              <div className="lang-picker-empty">
                No options match &ldquo;{search}&rdquo;. You can still type and add any custom skill above.
              </div>
            ) : (
              visibleSectors.map(sector => (
                <div key={sector.id} className="lang-sector-block">
                  <div className="lang-sector-header">
                    <div className="lang-sector-title">{sector.label}</div>
                    {sector.subtitle && (
                      <div className="lang-sector-subtitle">{sector.subtitle}</div>
                    )}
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
                              onClick={() => handleToggleOption(item.name)}
                            >
                              <span className="lang-option-head">
                                <span className="lang-option-check">{isSelected ? '✓' : '+'}</span>
                                <span className="lang-option-name">{item.name}</span>
                              </span>
                              {showDetails && item.description && (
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
