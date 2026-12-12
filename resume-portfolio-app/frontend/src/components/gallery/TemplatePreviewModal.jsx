import { useState, useMemo } from 'react'
import { TEMPLATE_MAP } from '../../registry/templateRegistry'
import { getDemoResumeData } from '../../utils/demoResumeData'

/**
 * Modal dialog for inspecting any template rendered as a full-size demo
 * or with the user's own resume data before applying.
 */
export default function TemplatePreviewModal({ template, resumeData, isOpen, onClose, onSelect }) {
  const [previewMode, setPreviewMode] = useState('demo') // 'demo' | 'yours'

  const settings = resumeData?.settings || {}
  const activeData = useMemo(() => {
    if (!template) return resumeData
    if (previewMode === 'yours') {
      return getDemoResumeData(template, resumeData, true)
    }
    return getDemoResumeData(template, resumeData, false)
  }, [template, resumeData, previewMode])

  if (!isOpen || !template) return null

  const TemplateComponent = TEMPLATE_MAP[template.id] || TEMPLATE_MAP['ats_professional']

  const handleApply = () => {
    onSelect(template.id)
    onClose()
  }

  return (
    <div className="template-modal-overlay" onClick={onClose}>
      <div className="template-modal-window" onClick={e => e.stopPropagation()}>
        {/* Modal Header */}
        <div className="template-modal-header">
          <div className="template-modal-title-box">
            <h2 className="template-modal-title">{template.label}</h2>
            <span className="template-modal-badge">{template.badge}</span>
            {template.isAts && <span className="rec-ats-pill">100% ATS Compliant</span>}
          </div>
          <div className="template-modal-actions">
            <button
              type="button"
              className="btn btn-primary btn-sm"
              onClick={handleApply}
            >
              ✓ Use This Template
            </button>
            <button
              type="button"
              className="template-modal-close"
              onClick={onClose}
              aria-label="Close modal"
            >
              ✕
            </button>
          </div>
        </div>

        {/* Modal Meta Bar with Demo vs My Data Toggle */}
        <div className="template-modal-meta">
          <span><strong>Best For:</strong> {template.bestFor || 'All professions'}</span>
          <div className="gallery-demo-toggle" style={{ marginLeft: 'auto' }}>
            <button
              type="button"
              className={`gallery-demo-pill ${previewMode === 'demo' ? 'active' : ''}`}
              onClick={() => setPreviewMode('demo')}
            >
              📄 Section Outline
            </button>
            <button
              type="button"
              className={`gallery-demo-pill ${previewMode === 'yours' ? 'active' : ''}`}
              onClick={() => setPreviewMode('yours')}
            >
              👤 With My Info
            </button>
          </div>
        </div>

        {/* Modal Resume Preview Scroll Area */}
        <div className="template-modal-body">
          <div className="template-modal-page-wrapper">
            <div className={`resume-page font-${settings.fontSize || 'medium'} spacing-${settings.sectionSpacing || 'normal'}${previewMode === 'demo' ? ' tmpl-outline-mode' : ''}`}>
              <TemplateComponent
                data={activeData}
                accentColor={previewMode === 'demo' ? template.accentDefault : (settings.accentColor || template.accentDefault)}
                secondaryColor={previewMode === 'demo' ? template.secondaryDefault : (settings.secondaryColor || template.secondaryDefault)}
                fontFamily={previewMode === 'demo' ? template.fontDefault : (settings.fontFamily || template.fontDefault)}
                fontSize={settings.fontSize || 'medium'}
                sectionSpacing={settings.sectionSpacing || 'normal'}
                sidebarPosition={settings.sidebarPosition || 'left'}
                showPhoto={previewMode === 'demo' ? !template.isAts : (settings.showPhoto !== false)}
                photoShape={settings.photoShape || 'circle'}
                photoAlign={settings.photoAlign || 'auto'}
                photoFocus={settings.photoFocus || 'center'}
              />
            </div>
          </div>
        </div>

        {/* Modal Footer */}
        <div className="template-modal-footer">
          <button
            type="button"
            className="btn btn-ghost btn-sm"
            onClick={onClose}
          >
            Close Preview
          </button>
          <button
            type="button"
            className="btn btn-primary"
            onClick={handleApply}
          >
            Select &amp; Apply "{template.label}"
          </button>
        </div>
      </div>
    </div>
  )
}
