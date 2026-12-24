import { useEffect, useRef, useState } from 'react'
import { fetchHealth } from '../api/health'
import { fetchResumeById } from '../api/resume'
import { useResumeStore } from '../hooks/useResumeStore'
import { useValidation } from '../hooks/useValidation'

import Layout from '../components/layout/Layout'
import ActionBar from '../components/ActionBar'

import PersonalInfo from '../components/sections/PersonalInfo'
import CareerObjective from '../components/sections/CareerObjective'
import Education from '../components/sections/Education'
import Skills from '../components/sections/Skills'
import Experience from '../components/sections/Experience'
import AdditionalSections from '../components/sections/AdditionalSections'
import TemplateSelector from '../components/TemplateSelector'
import ResumePreview from '../components/preview/ResumePreview'

const PAGE_2_SECTIONS = new Set(['additional', 'templates', 'preview'])

function PageSwitcherBar({ activePage, onSelectPage }) {
  return (
    <div className="builder-page-bar" role="navigation" aria-label="Resume Builder Pages">
      <button
        type="button"
        className={`builder-page-step${activePage === 1 ? ' active' : ''}`}
        onClick={() => onSelectPage(1)}
      >
        <span className="builder-page-num">Page 1</span>
        <span className="builder-page-meta">
          <strong>Core Info</strong>
          <small>Personal, Career, Education, Skills, Experience</small>
        </span>
      </button>

      <button
        type="button"
        className={`builder-page-step${activePage === 2 ? ' active' : ''}`}
        onClick={() => onSelectPage(2)}
      >
        <span className="builder-page-num">Page 2</span>
        <span className="builder-page-meta">
          <strong>Extras &amp; Design</strong>
          <small>Additional Sections, Templates &amp; Live Preview</small>
        </span>
      </button>
    </div>
  )
}

export default function HomePage({ onGoDashboard, resumeIdToLoad, initialMobileTab, initialPreviewOnly = false }) {
  // ── Backend health ────────────────────────────────────────
  const [healthStatus, setHealthStatus] = useState('')
  const [healthLoading, setHealthLoading] = useState(true)
  const [healthError, setHealthError] = useState(false)

  useEffect(() => {
    fetchHealth()
      .then(d => { setHealthStatus(d.status); setHealthLoading(false) })
      .catch(() => { setHealthError(true); setHealthLoading(false) })
  }, [])

  const [loadingResume, setLoadingResume] = useState(Boolean(resumeIdToLoad))
  const [loadError, setLoadError] = useState('')
  const [reloadSeq, setReloadSeq] = useState(0)

  // ── Resume store ──────────────────────────────────────────
  const store = useResumeStore(resumeIdToLoad, { paused: loadingResume || Boolean(loadError) })
  const { data, saveToast, autoSaving, lastSaved, saveDraft, clearDraft, loadResume } = store

  // Load specific resume if requested
  useEffect(() => {
    if (!resumeIdToLoad) {
      setLoadingResume(false)
      setLoadError('')
      return
    }
    let cancelled = false
    setLoadingResume(true)
    setLoadError('')
    fetchResumeById(resumeIdToLoad)
      .then(loaded => {
        if (cancelled) return
        if (loaded) {
          loadResume({ ...loaded, _backendId: loaded._backendId || resumeIdToLoad })
        } else {
          setLoadError('Saved content for this resume could not be found.')
        }
      })
      .catch(err => {
        if (cancelled) return
        console.warn('Failed to load resume by ID:', err)
        setLoadError(err?.message || 'Unable to load this resume right now.')
      })
      .finally(() => {
        if (!cancelled) setLoadingResume(false)
      })
    return () => { cancelled = true }
  }, [resumeIdToLoad, reloadSeq])

  // ── Validation ────────────────────────────────────────────
  const { getError, touch, touchAll, isFormValid, validationMessage } = useValidation(data)

  // ── Active page (1 = Core Info, 2 = Extras & Design) & active section ──
  const [activePage, setActivePage] = useState(initialPreviewOnly ? 2 : 1)
  const [activeSection, setActiveSection] = useState(initialPreviewOnly ? 'preview' : 'personal')
  const formRef = useRef(null)

  const scrollToSection = (sectionId) => {
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        const el = document.getElementById(`section-${sectionId}`)
        if (el) {
          el.scrollIntoView({ behavior: 'smooth', block: 'start' })
        } else {
          formRef.current?.scrollTo({ top: 0, behavior: 'smooth' })
          window.scrollTo({ top: 0, behavior: 'smooth' })
        }
      })
    })
  }

  // ── Mobile preview tab (shown on screens ≤ 1100px) & Full Preview mode ───────
  const [previewOnly, setPreviewOnly] = useState(initialPreviewOnly)
  const [mobileTab, setMobileTab] = useState(initialMobileTab || (initialPreviewOnly ? 'preview' : 'form'))

  useEffect(() => {
    setPreviewOnly(initialPreviewOnly)
    if (initialPreviewOnly) {
      setActivePage(2)
      setActiveSection('preview')
      setMobileTab('preview')
    }
  }, [initialPreviewOnly])

  useEffect(() => {
    if (initialMobileTab) setMobileTab(initialMobileTab)
  }, [initialMobileTab])

  const goToPage = (pageNumber) => {
    const nextPage = pageNumber === 2 ? 2 : 1
    setPreviewOnly(false)
    setActivePage(nextPage)
    setActiveSection(nextPage === 2 ? 'additional' : 'personal')
    setMobileTab('form')
    if (window.location.hash.includes('mode=preview')) {
      const cleanHash = window.location.hash.replace(/[?&]mode=preview/, '')
      window.history.replaceState(null, '', cleanHash || '#/builder')
    }
    requestAnimationFrame(() => {
      formRef.current?.scrollTo({ top: 0, behavior: 'smooth' })
      window.scrollTo({ top: 0, behavior: 'smooth' })
    })
  }

  const navigateTo = (sectionId) => {
    const targetPage = PAGE_2_SECTIONS.has(sectionId) ? 2 : 1
    if (previewOnly && sectionId !== 'preview') {
      setPreviewOnly(false)
    }
    setActivePage(targetPage)
    setActiveSection(sectionId)
    if (targetPage === 2) {
      setMobileTab(sectionId === 'preview' ? 'preview' : 'form')
    } else {
      setMobileTab('form')
    }
    scrollToSection(sectionId)
  }

  const handleEdit = () => {
    setActivePage(1)
    setActiveSection('personal')
    setPreviewOnly(false)
    setMobileTab('form')
    if (window.location.hash.includes('mode=preview')) {
      const cleanHash = window.location.hash.replace(/[?&]mode=preview/, '')
      window.history.replaceState(null, '', cleanHash || '#/builder')
    }
    requestAnimationFrame(() => {
      formRef.current?.scrollTo({ top: 0, behavior: 'smooth' })
      window.scrollTo({ top: 0, behavior: 'smooth' })
    })
  }

  // ── Settings shorthand ────────────────────────────────────
  const updateSettings = (field, value) => store.updateSettings(field, value)

  const columnsClass = previewOnly
    ? 'builder-columns preview-only'
    : activePage === 1
      ? 'builder-columns page-one-layout'
      : 'builder-columns page-two-layout'

  return (
    <Layout
      activeSection={activeSection}
      activePage={activePage}
      onNavigate={navigateTo}
      onPageChange={goToPage}
      onGoDashboard={onGoDashboard}
      healthProps={{ status: healthStatus, loading: healthLoading, error: healthError }}
    >
      {/* ── Mobile tab switcher (Page 2 only on screens ≤ 1100px) ── */}
      {!previewOnly && activePage === 2 && (
        <div className="mobile-tab-bar">
          <button
            className={`mobile-tab${mobileTab === 'form' ? ' active' : ''}`}
            onClick={() => setMobileTab('form')}
            type="button"
          >
            ➕ Extras &amp; Templates
          </button>
          <button
            className={`mobile-tab${mobileTab === 'preview' ? ' active' : ''}`}
            onClick={() => setMobileTab('preview')}
            type="button"
          >
            👁 Live Preview &amp; PDF
          </button>
        </div>
      )}

      <div className={columnsClass}>

        {/* ════ Left: Form column ════ */}
        <div
          className={`form-column${activePage === 2 && mobileTab === 'preview' ? ' mobile-hidden' : ''}`}
          ref={formRef}
        >
          <div className="form-column-inner">

            {/* Page header */}
            <div className="page-header">
              <div className="page-header-top">
                <span className="page-step-badge">Page {activePage} of 2</span>
                <h1>{activePage === 1 ? 'Core Resume Information' : 'Extras, Templates & Live Preview'}</h1>
              </div>
              <p>
                {activePage === 1
                  ? 'Step 1: Complete your Personal Info, Career Objective, Education, Technical Skills, and Experience.'
                  : 'Step 2: Add optional Additional Sections, pick a Resume Template, and review or download your PDF.'}
              </p>
            </div>

            {loadingResume && (
              <div className="auth-callout" role="status" aria-live="polite">
                <div className="auth-callout-title">Loading saved resume…</div>
                <div>Fetching this resume&apos;s saved sections and template settings from the server.</div>
              </div>
            )}

            {loadError && (
              <div className="auth-alert auth-alert-error" role="alert" style={{ flexDirection: 'column', gap: 10 }}>
                <div>{loadError}</div>
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                  <button
                    type="button"
                    className="btn btn-primary btn-sm"
                    onClick={() => setReloadSeq(n => n + 1)}
                  >
                    Retry Loading
                  </button>
                  <button
                    type="button"
                    className="btn btn-ghost btn-sm"
                    onClick={onGoDashboard}
                  >
                    Back to Dashboard
                  </button>
                </div>
              </div>
            )}

            {activePage === 1 ? (
              <>
                {/* 1. Personal Info */}
                <PersonalInfo
                  personal={data.personal}
                  onChange={(field, value) => store.updatePersonal(field, value)}
                  getError={getError}
                  onTouch={touch}
                  photoShape={data.settings?.photoShape || 'circle'}
                  onShapeChange={(shape) => updateSettings('photoShape', shape)}
                />

                {/* 2. Career Objective */}
                <CareerObjective
                  career={data.career}
                  onChange={(field, value) => store.updateCareer(field, value)}
                />

                {/* 3. Education */}
                <Education
                  education={data.education}
                  onAdd={store.addEducation}
                  onUpdate={store.updateEducation}
                  onRemove={store.removeEducation}
                />

                {/* 4. Skills */}
                <Skills
                  skills={data.skills}
                  onAdd={store.addSkill}
                  onRemove={store.removeSkill}
                />

                {/* 5. Experience */}
                <Experience
                  experience={data.experience}
                  onAdd={store.addExperience}
                  onUpdate={store.updateExperience}
                  onRemove={store.removeExperience}
                />

                {/* Page 1 → Page 2 Footer Navigation */}
                <div className="builder-page-footer builder-page-footer-stacked">
                  <PageSwitcherBar activePage={activePage} onSelectPage={goToPage} />
                  <div className="builder-page-footer-actions">
                    <div className="builder-page-footer-info">
                      <strong>Finished Core Info?</strong>
                      <span>Continue to Page 2 for Additional Sections, Resume Templates &amp; Live Preview.</span>
                    </div>
                    <button
                      type="button"
                      className="btn btn-primary"
                      onClick={() => goToPage(2)}
                    >
                      Next: Page 2 (Extras &amp; Design) →
                    </button>
                  </div>
                </div>
              </>
            ) : (
              <>
                {/* 6. Additional Sections */}
                <AdditionalSections
                  projects={data.projects}
                  certifications={data.certifications}
                  achievements={data.achievements}
                  workshops={data.workshops}
                  leadership={data.leadership}
                  languages={data.languages}
                  interests={data.interests}
                  volunteer={data.volunteer}
                  addItem={store.addArrayItem}
                  updateItem={store.updateArrayItem}
                  removeItem={store.removeArrayItem}
                  addInterest={store.addInterest}
                  removeInterest={store.removeInterest}
                />

                {/* 7. Template Selector */}
                <TemplateSelector
                  settings={data.settings}
                  onUpdateSettings={updateSettings}
                  resumeData={data}
                />

                {/* Page 2 Footer Navigation */}
                <div className="builder-page-footer builder-page-footer-stacked">
                  <PageSwitcherBar activePage={activePage} onSelectPage={goToPage} />
                  <div className="builder-page-footer-actions">
                    <button
                      type="button"
                      className="btn btn-ghost"
                      onClick={() => goToPage(1)}
                    >
                      ← Back to Page 1 (Core Info)
                    </button>
                    <button
                      type="button"
                      className="btn btn-primary"
                      onClick={() => {
                        setPreviewOnly(true)
                        setActiveSection('preview')
                        setMobileTab('preview')
                      }}
                    >
                      👁 Focus Full Live Preview
                    </button>
                  </div>
                </div>
              </>
            )}

            {/* Bottom spacer for action bar */}
            <div style={{ height: 20 }} />

          </div>
        </div>

        {/* ════ Right: Live Preview (kept mounted on Page 1 off-screen so ActionBar PDF export always works) ════ */}
        <div
          className={`preview-column${activePage === 2 && mobileTab === 'form' ? ' mobile-hidden' : ''}`}
          aria-hidden={activePage === 1 && !previewOnly}
        >
          {loadingResume && (
            <div className="auth-callout" role="status" style={{ margin: '10px 12px 0' }}>
              <div className="auth-callout-title">Loading saved resume…</div>
              <div>Fetching this resume&apos;s exact content before rendering preview.</div>
            </div>
          )}
          <ResumePreview
            data={data}
            onUpdateSettings={updateSettings}
            previewOnly={previewOnly}
            defaultControlsOpen={!previewOnly}
            onEditResume={handleEdit}
          />
        </div>

      </div>

      {/* ════ Sticky bottom action bar ════ */}
      <ActionBar
        onSave={saveDraft}
        onPrint={() => {}}
        onEdit={handleEdit}
        onReset={clearDraft}
        saveToast={saveToast}
        autoSaving={autoSaving}
        lastSaved={lastSaved}
        isValid={isFormValid}
        validationMessage={validationMessage}
        isLoading={loadingResume}
      />
    </Layout>
  )
}
