import { useState, useMemo, useRef, useEffect, memo } from 'react'
import SectionHeader from './ui/SectionHeader'
import { TEMPLATES, TEMPLATE_CATEGORIES, TEMPLATE_MAP } from '../registry/templateRegistry'
import { recommendTemplates } from '../utils/templateRecommender'
import { getDemoResumeData } from '../utils/demoResumeData'
import TemplatePreviewModal from './gallery/TemplatePreviewModal'

export default function TemplateSelector({ settings, onUpdateSettings, resumeData }) {
  const selected = settings?.template || 'ats_professional'
  const [activeCategory, setActiveCategory] = useState('all')
  const [searchQuery, setSearchQuery] = useState('')
  const [useUserDataInDemo, setUseUserDataInDemo] = useState(false)
  const [modalTemplate, setModalTemplate] = useState(null)

  // Compute smart recommendations based on real user resume data
  const recommendations = useMemo(() => {
    return recommendTemplates(resumeData)
  }, [resumeData])

  const recommendedMap = useMemo(() => {
    const map = new Map()
    recommendations.forEach(r => map.set(r.id, r))
    return map
  }, [recommendations])

  // Filter templates
  const filteredTemplates = useMemo(() => {
    return TEMPLATES.filter(t => {
      const matchesCat =
        activeCategory === 'all' ||
        t.category === activeCategory ||
        (activeCategory === 'ats' && t.isAts) ||
        (activeCategory === 'corporate' && (t.category === 'corporate' || t.category === 'executive'))

      const q = searchQuery.toLowerCase().trim()
      const matchesSearch =
        !q ||
        t.label.toLowerCase().includes(q) ||
        t.description.toLowerCase().includes(q) ||
        t.badge.toLowerCase().includes(q) ||
        (t.bestFor && t.bestFor.toLowerCase().includes(q))

      return matchesCat && matchesSearch
    })
  }, [activeCategory, searchQuery])

  const handleSelect = (templateId) => {
    onUpdateSettings('template', templateId)
    const previewEl = document.getElementById('section-preview')
    if (previewEl && window.innerWidth <= 1100) {
      previewEl.scrollIntoView({ behavior: 'smooth' })
    }
  }

  return (
    <div className="card" id="section-templates">
      <SectionHeader
        step="7"
        title="Resume Templates Collection"
        subtitle="Explore realistic live resume demos for every template to pick the best design"
      />

      <div className="card-body">
        {/* ── Smart Recommendations Section ── */}
        {recommendations.length > 0 && (
          <div className="recommendations-box">
            <div className="rec-box-header">
              <span className="rec-star">✨</span>
              <div>
                <div className="rec-box-title">Smart Recommendations for You</div>
                <div className="rec-box-subtitle">
                  Analyzed your career category, skills, and experience to pick the most effective layouts
                </div>
              </div>
            </div>

            <div className="rec-cards-grid">
              {recommendations.map(rec => {
                const tmpl = TEMPLATES.find(t => t.id === rec.id)
                if (!tmpl) return null
                const isCur = selected === tmpl.id
                return (
                  <div
                    key={rec.id}
                    className={`rec-card ${isCur ? 'active' : ''}`}
                    onClick={() => handleSelect(tmpl.id)}
                  >
                    <div className="rec-card-top">
                      <span className="rec-badge">★ Top Pick</span>
                      <span className="rec-match-score">{rec.matchPercent}% Match</span>
                      {tmpl.isAts && <span className="rec-ats-pill">ATS Safe</span>}
                    </div>
                    <div className="rec-card-name">{tmpl.label}</div>
                    <div className="rec-card-reason">💡 {rec.reason}</div>
                    <div className="rec-card-actions">
                      <button
                        type="button"
                        className={`btn btn-xs ${isCur ? 'btn-primary' : 'btn-secondary'}`}
                        style={{ flex: 1 }}
                        onClick={(e) => { e.stopPropagation(); handleSelect(tmpl.id) }}
                      >
                        {isCur ? '✓ Active' : 'Use Template'}
                      </button>
                      <button
                        type="button"
                        className="btn btn-ghost btn-xs"
                        title="Open full-size template preview"
                        onClick={(e) => { e.stopPropagation(); setModalTemplate(tmpl) }}
                      >
                        👁️ Preview
                      </button>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        )}

        {/* ── Search, Category & Demo Data Toggle Bar ── */}
        <div className="gallery-toolbar">
          <div className="gallery-toolbar-top">
            <div className="gallery-search">
              <span className="search-icon">🔍</span>
              <input
                type="text"
                placeholder="Search by role, style, keywords (e.g. Developer, ATS, Executive)..."
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                className="gallery-search-input"
              />
              {searchQuery && (
                <button
                  type="button"
                  className="search-clear"
                  onClick={() => setSearchQuery('')}
                >
                  ✕
                </button>
              )}
            </div>

            <div className="gallery-demo-toggle" role="group" aria-label="Template preview data mode">
              <button
                type="button"
                className={`gallery-demo-pill ${!useUserDataInDemo ? 'active' : ''}`}
                onClick={() => setUseUserDataInDemo(false)}
                title="Show template layout with topic headings only"
              >
                📄 Section Outline
              </button>
              <button
                type="button"
                className={`gallery-demo-pill ${useUserDataInDemo ? 'active' : ''}`}
                onClick={() => setUseUserDataInDemo(true)}
                title="Preview templates using your filled-in info"
              >
                👤 My Info
              </button>
            </div>
          </div>

          <div className="gallery-category-chips">
            {TEMPLATE_CATEGORIES.map(cat => (
              <button
                key={cat.id}
                type="button"
                className={`gallery-cat-chip ${activeCategory === cat.id ? 'active' : ''}`}
                onClick={() => setActiveCategory(cat.id)}
              >
                {cat.label}
              </button>
            ))}
          </div>
        </div>

        {/* ── Template Cards Grid with Live Scaled Resume Previews ── */}
        <div className="gallery-grid">
          {filteredTemplates.map(t => {
            const isSelected = selected === t.id
            const recInfo = recommendedMap.get(t.id)

            return (
              <div
                key={t.id}
                className={`gallery-card ${isSelected ? 'selected' : ''}`}
                onClick={() => handleSelect(t.id)}
              >
                {/* Realistic Live Scaled Resume Preview */}
                <div className="gallery-thumb-wrap">
                  <LiveTemplateThumbnail
                    templateMeta={t}
                    userResumeData={resumeData}
                    useUserData={useUserDataInDemo}
                  />

                  <div className="gallery-thumb-badges-top">
                    {recInfo ? (
                      <span className="gallery-thumb-rec-tag">★ {recInfo.matchPercent}% Match</span>
                    ) : <span />}
                    {t.isAts && (
                      <span className="gallery-thumb-ats-tag">ATS Safe</span>
                    )}
                  </div>

                  {isSelected && (
                    <div className="gallery-thumb-selected-badge">
                      ✓ Active Template
                    </div>
                  )}

                  <button
                    type="button"
                    className="gallery-thumb-zoom-btn"
                    title="Inspect full-size resume demo"
                    onClick={(e) => { e.stopPropagation(); setModalTemplate(t) }}
                  >
                    🔍 Full Preview
                  </button>
                </div>

                {/* Card Info */}
                <div className="gallery-card-info">
                  <div className="gallery-card-header-row">
                    <div className="gallery-card-title">{t.label}</div>
                    <span className="gallery-card-badge">{t.badge}</span>
                  </div>
                  <div className="gallery-card-desc">{t.description}</div>
                  {t.bestFor && (
                    <div className="gallery-card-bestfor">
                      <strong>Best for: </strong>{t.bestFor}
                    </div>
                  )}

                  <div className="gallery-card-action-row">
                    <button
                      type="button"
                      className={`btn btn-sm ${isSelected ? 'btn-primary' : 'btn-secondary'}`}
                      style={{ flex: 1 }}
                      onClick={(e) => { e.stopPropagation(); handleSelect(t.id) }}
                    >
                      {isSelected ? '✓ Selected' : 'Select Template'}
                    </button>
                    <button
                      type="button"
                      className="btn btn-ghost btn-sm"
                      title="Open full-size template preview"
                      onClick={(e) => { e.stopPropagation(); setModalTemplate(t) }}
                    >
                      👁️ Preview
                    </button>
                  </div>
                </div>
              </div>
            )
          })}
        </div>

        {filteredTemplates.length === 0 && (
          <div className="empty-state">
            <div className="empty-state-icon">📄</div>
            <p>No templates found matching "{searchQuery}".</p>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              style={{ marginTop: 8 }}
              onClick={() => { setSearchQuery(''); setActiveCategory('all') }}
            >
              Reset Filters
            </button>
          </div>
        )}
      </div>

      {/* ── Live Full Template Preview Modal ── */}
      <TemplatePreviewModal
        template={modalTemplate}
        resumeData={resumeData}
        isOpen={Boolean(modalTemplate)}
        onClose={() => setModalTemplate(null)}
        onSelect={handleSelect}
      />
    </div>
  )
}

/**
 * Renders the actual resume template component at A4 width (760px) and scales it
 * proportionally to fit the card container on both desktop and mobile screens.
 */
const A4_PREVIEW_WIDTH = 760

const LiveTemplateThumbnail = memo(function LiveTemplateThumbnail({
  templateMeta,
  userResumeData,
  useUserData
}) {
  const containerRef = useRef(null)
  const [scale, setScale] = useState(0.36)

  useEffect(() => {
    const el = containerRef.current
    if (!el) return

    const updateScale = () => {
      const w = el.clientWidth
      if (w > 0) {
        setScale(w / A4_PREVIEW_WIDTH)
      }
    }

    updateScale()

    if (typeof ResizeObserver !== 'undefined') {
      const ro = new ResizeObserver(updateScale)
      ro.observe(el)
      return () => ro.disconnect()
    }
    window.addEventListener('resize', updateScale)
    return () => window.removeEventListener('resize', updateScale)
  }, [])

  const TemplateComponent = TEMPLATE_MAP[templateMeta.id] || TEMPLATE_MAP['ats_professional']
  const demoData = useMemo(
    () => getDemoResumeData(templateMeta, userResumeData, useUserData),
    [templateMeta, userResumeData, useUserData]
  )

  return (
    <div ref={containerRef} className="tmpl-live-thumb-stage" aria-hidden="true">
      <div
        className="tmpl-live-thumb-scaler"
        style={{
          width: A4_PREVIEW_WIDTH,
          transform: `scale(${scale})`
        }}
      >
        <div className={`resume-page font-medium spacing-normal tmpl-demo-page${!useUserData ? ' tmpl-outline-mode' : ''}`}>
          <TemplateComponent
            data={demoData}
            accentColor={templateMeta.accentDefault}
            secondaryColor={templateMeta.secondaryDefault}
            fontFamily={templateMeta.fontDefault}
            fontSize="medium"
            sectionSpacing="normal"
            sidebarPosition="left"
            showPhoto={!templateMeta.isAts}
            photoShape="circle"
            photoAlign="auto"
            photoFocus="center"
          />
        </div>
      </div>
    </div>
  )
})
