import { useState, useEffect } from 'react'
import { TEMPLATE_MAP, getTemplateById } from '../../registry/templateRegistry'

const PRIMARY_COLORS = [
  { hex: '#2457d6', label: 'Royal Blue' },
  { hex: '#1e3a8a', label: 'Executive Navy' },
  { hex: '#0d9488', label: 'Teal' },
  { hex: '#0284c7', label: 'Sky Blue' },
  { hex: '#7c3aed', label: 'Purple' },
  { hex: '#881337', label: 'Burgundy' },
  { hex: '#ec4899', label: 'Rose Pink' },
  { hex: '#f97316', label: 'Orange' },
  { hex: '#18181b', label: 'Monochrome Dark' }
]

const SECONDARY_COLORS = [
  { hex: '#0f172a', label: 'Slate Dark' },
  { hex: '#1e293b', label: 'Charcoal' },
  { hex: '#134e4a', label: 'Deep Teal' },
  { hex: '#312e81', label: 'Deep Indigo' },
  { hex: '#4c0519', label: 'Deep Wine' },
  { hex: '#27272a', label: 'Carbon' }
]

const FONTS = [
  { value: 'Inter', label: 'Inter (Modern Clean)' },
  { value: 'Georgia', label: 'Georgia (Editorial Serif)' },
  { value: 'Arial', label: 'Arial (Standard)' },
  { value: 'Roboto', label: 'Roboto (Tech Standard)' },
  { value: 'Merriweather', label: 'Merriweather (Academic)' }
]

const FONT_SIZES = [
  { value: 'small', label: 'Compact (10.5pt)' },
  { value: 'medium', label: 'Standard (11.5pt)' },
  { value: 'large', label: 'Readable (12.5pt)' }
]

const SPACINGS = [
  { value: 'compact', label: 'Tight / 1-Page' },
  { value: 'normal', label: 'Balanced' },
  { value: 'relaxed', label: 'Spacious' }
]

const ALL_SECTIONS = [
  { key: 'summary',         label: 'Summary' },
  { key: 'education',       label: 'Education' },
  { key: 'skills',          label: 'Skills' },
  { key: 'experience',      label: 'Experience' },
  { key: 'projects',        label: 'Projects' },
  { key: 'certifications',  label: 'Certifications' },
  { key: 'achievements',    label: 'Achievements' },
  { key: 'workshops',       label: 'Workshops' },
  { key: 'leadership',      label: 'Leadership' },
  { key: 'languages',       label: 'Languages' },
  { key: 'interests',       label: 'Interests' },
  { key: 'volunteer',       label: 'Volunteer' }
]

export default function ResumePreview({
  data,
  onUpdateSettings,
  previewOnly = false,
  defaultControlsOpen = true,
  onEditResume
}) {
  const settings = data?.settings || {}
  const templateId = settings.template || 'ats_professional'
  const Template = TEMPLATE_MAP[templateId] || TEMPLATE_MAP['ats_professional']
  const hidden = settings.hiddenSections || []

  const [controlsOpen, setControlsOpen] = useState(defaultControlsOpen)
  useEffect(() => {
    setControlsOpen(defaultControlsOpen)
  }, [defaultControlsOpen])

  const curTmplMeta = getTemplateById(templateId)
  const isAts = curTmplMeta?.isAts

  return (
    <div className="preview-panel" id="section-preview">
      {/* ── Active Template Indicator & View Controls Bar ── */}
      <div className="preview-template-banner">
        <div className="preview-banner-info">
          <span className="preview-tmpl-title">
            Active: <strong>{curTmplMeta?.label || templateId}</strong>
          </span>
          {isAts && <span className="rec-ats-pill">ATS-Friendly</span>}
          <span className="preview-tmpl-cat">
            ({curTmplMeta?.category || 'General'})
          </span>
        </div>
        <div className="preview-banner-actions">
          <button
            type="button"
            className="btn btn-ghost btn-xs"
            onClick={() => setControlsOpen(v => !v)}
          >
            {controlsOpen ? '▲ Hide Customize' : '🎨 Customize'}
          </button>
          {previewOnly && onEditResume && (
            <button
              type="button"
              className="btn btn-primary btn-xs"
              onClick={onEditResume}
            >
              ✏️ Edit Resume
            </button>
          )}
        </div>
      </div>

      {/* ── Customization Controls Toolbar (collapsible so complete resume stays visible) ── */}
      {controlsOpen && (
        <div className="preview-controls">
        {/* Row 1: Primary + Secondary Colors & Font */}
        <div className="preview-controls-row">
          <span className="preview-controls-label">Primary</span>
          <div className="color-swatches">
            {PRIMARY_COLORS.map(c => (
              <button
                key={c.hex}
                type="button"
                className={`color-swatch${settings.accentColor === c.hex ? ' active' : ''}`}
                style={{ background: c.hex }}
                title={c.label}
                onClick={() => onUpdateSettings('accentColor', c.hex)}
              />
            ))}
            <label className="color-custom-label" title="Pick custom hex color">
              <input
                type="color"
                className="color-custom-input"
                value={settings.accentColor || '#2457d6'}
                onChange={e => onUpdateSettings('accentColor', e.target.value)}
              />
              <span className="color-custom-icon">🎨</span>
            </label>
          </div>

          <span className="preview-controls-label" style={{ marginLeft: 8 }}>Secondary</span>
          <div className="color-swatches">
            {SECONDARY_COLORS.map(c => (
              <button
                key={c.hex}
                type="button"
                className={`color-swatch${settings.secondaryColor === c.hex ? ' active' : ''}`}
                style={{ background: c.hex }}
                title={c.label}
                onClick={() => onUpdateSettings('secondaryColor', c.hex)}
              />
            ))}
            <label className="color-custom-label" title="Pick custom secondary color">
              <input
                type="color"
                className="color-custom-input"
                value={settings.secondaryColor || '#0f172a'}
                onChange={e => onUpdateSettings('secondaryColor', e.target.value)}
              />
              <span className="color-custom-icon">🎨</span>
            </label>
          </div>
        </div>

        {/* Row 2: Typography, Size, Spacing & Layout */}
        <div className="preview-controls-row">
          <span className="preview-controls-label">Font</span>
          <select
            className="font-select"
            value={settings.fontFamily || 'Inter'}
            onChange={e => onUpdateSettings('fontFamily', e.target.value)}
          >
            {FONTS.map(f => <option key={f.value} value={f.value}>{f.label}</option>)}
          </select>

          <span className="preview-controls-label" style={{ marginLeft: 6 }}>Size</span>
          <select
            className="font-select"
            value={settings.fontSize || 'medium'}
            onChange={e => onUpdateSettings('fontSize', e.target.value)}
          >
            {FONT_SIZES.map(s => <option key={s.value} value={s.value}>{s.label}</option>)}
          </select>

          <span className="preview-controls-label" style={{ marginLeft: 6 }}>Spacing</span>
          <select
            className="font-select"
            value={settings.sectionSpacing || 'normal'}
            onChange={e => onUpdateSettings('sectionSpacing', e.target.value)}
          >
            {SPACINGS.map(sp => <option key={sp.value} value={sp.value}>{sp.label}</option>)}
          </select>

          {/* Sidebar position toggle where applicable */}
          <button
            type="button"
            className="btn btn-ghost btn-xs"
            style={{ marginLeft: 'auto', fontSize: 11 }}
            title="Toggle sidebar alignment where supported"
            onClick={() => onUpdateSettings('sidebarPosition', settings.sidebarPosition === 'right' ? 'left' : 'right')}
          >
            ⇄ Sidebar: {settings.sidebarPosition === 'right' ? 'Right' : 'Left'}
          </button>
        </div>

        {/* Row 3: Profile Photo Visibility, Shape & Alignment */}
        <div className="preview-controls-row">
          <span className="preview-controls-label">Photo</span>
          <div className="photo-controls-group">
            <button
              type="button"
              className={`visibility-pill${settings.showPhoto !== false ? ' visible' : ''}`}
              onClick={() => onUpdateSettings('showPhoto', settings.showPhoto === false ? true : false)}
              title={settings.showPhoto !== false ? 'Hide profile photo from resume' : 'Show profile photo on resume'}
            >
              <span>{settings.showPhoto !== false ? '📷' : '🚫'}</span>
              {settings.showPhoto !== false ? 'Photo: Shown' : 'Photo: Hidden'}
            </button>

            <span className="preview-controls-label" style={{ marginLeft: 8 }}>Shape</span>
            <div className="photo-shape-pills">
              {[
                { value: 'circle', label: '◯ Circle' },
                { value: 'rounded', label: '▢ Rounded' },
                { value: 'square', label: '⏹ Square' }
              ].map(sh => (
                <button
                  key={sh.value}
                  type="button"
                  className={`shape-pill${(settings.photoShape || 'circle') === sh.value ? ' active' : ''}`}
                  onClick={() => onUpdateSettings('photoShape', sh.value)}
                >
                  {sh.label}
                </button>
              ))}
            </div>

            <span className="preview-controls-label" style={{ marginLeft: 8 }}>Align</span>
            <div className="photo-shape-pills">
              {[
                { value: 'auto', label: 'Auto' },
                { value: 'left', label: '⬅ Left' },
                { value: 'center', label: '⬛ Center' },
                { value: 'right', label: '➡ Right' }
              ].map(al => (
                <button
                  key={al.value}
                  type="button"
                  className={`shape-pill${(settings.photoAlign || 'auto') === al.value ? ' active' : ''}`}
                  onClick={() => onUpdateSettings('photoAlign', al.value)}
                  title={`Align photo ${al.value} in resume header`}
                >
                  {al.label}
                </button>
              ))}
            </div>

            {data?.personal?.photoUrl && (
              <>
                <span className="preview-controls-label" style={{ marginLeft: 8 }}>Focus</span>
                <div className="photo-shape-pills">
                  {[
                    { value: 'top', label: '⬆ Top' },
                    { value: 'center', label: '⊙ Center' },
                    { value: 'bottom', label: '⬇ Bottom' }
                  ].map(fc => (
                    <button
                      key={fc.value}
                      type="button"
                      className={`shape-pill${(settings.photoFocus || 'center') === fc.value ? ' active' : ''}`}
                      onClick={() => onUpdateSettings('photoFocus', fc.value)}
                      title={`Align image focal crop to ${fc.value}`}
                    >
                      {fc.label}
                    </button>
                  ))}
                </div>
              </>
            )}

            {!data?.personal?.photoUrl && (
              <span className="photo-hint-text">
                (Upload photo in Personal Info to display)
              </span>
            )}
          </div>
        </div>

        {/* Row 4: Section Visibility Toggles */}
        <div className="preview-controls-row">
          <span className="preview-controls-label">Sections</span>
          <div className="visibility-grid">
            {ALL_SECTIONS.map(s => {
              const isVisible = !hidden.includes(s.key)
              return (
                <button
                  key={s.key}
                  type="button"
                  className={`visibility-pill${isVisible ? ' visible' : ''}`}
                  onClick={() => onUpdateSettings('hiddenSections',
                    isVisible
                      ? [...hidden, s.key]
                      : hidden.filter(k => k !== s.key)
                  )}
                  title={isVisible ? `Hide ${s.label}` : `Show ${s.label}`}
                >
                  <span>{isVisible ? '👁' : '🚫'}</span>
                  {s.label}
                </button>
              )
            })}
          </div>
        </div>
        </div>
      )}

      {/* ── Live Resume Page ── */}
      {/* id="resume-page-source" is cloned by ActionBar for PDF printing */}
      <div className="preview-scroll">
        <div
          className={`resume-page font-${settings.fontSize || 'medium'} spacing-${settings.sectionSpacing || 'normal'}`}
          id="resume-page-source"
        >
          <Template
            data={data}
            accentColor={settings.accentColor || '#2457d6'}
            secondaryColor={settings.secondaryColor || '#0f172a'}
            fontFamily={settings.fontFamily || 'Inter'}
            fontSize={settings.fontSize || 'medium'}
            sectionSpacing={settings.sectionSpacing || 'normal'}
            sidebarPosition={settings.sidebarPosition || 'left'}
            showPhoto={settings.showPhoto !== false}
            photoShape={settings.photoShape || 'circle'}
            photoAlign={settings.photoAlign || 'auto'}
            photoFocus={settings.photoFocus || 'center'}
          />
        </div>
      </div>
    </div>
  )
}
