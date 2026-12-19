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

const SECTION_IDS = [
  'personal', 'career', 'education', 'skills',
  'experience', 'additional', 'templates', 'preview'
]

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

  // ── Active section (sidebar navigation) ──────────────────
  const [activeSection, setActiveSection] = useState('personal')
  const formRef = useRef(null)

  const navigateTo = (sectionId) => {
    setActiveSection(sectionId)
    const el = document.getElementById(`section-${sectionId}`)
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' })
    } else {
      formRef.current?.scrollTo({ top: 0, behavior: 'smooth' })
    }
  }

  // ── Mobile preview tab (shown on screens ≤ 1100px) & Full Preview mode ───────
  const [previewOnly, setPreviewOnly] = useState(initialPreviewOnly)
  const [mobileTab, setMobileTab] = useState(initialMobileTab || (initialPreviewOnly ? 'preview' : 'form'))

  useEffect(() => {
    setPreviewOnly(initialPreviewOnly)
    if (initialPreviewOnly) setMobileTab('preview')
  }, [initialPreviewOnly])

  useEffect(() => {
    if (initialMobileTab) setMobileTab(initialMobileTab)
  }, [initialMobileTab])

  const handleEdit = () => {
    setActiveSection('personal')
    setPreviewOnly(false)
    setMobileTab('form')
    if (window.location.hash.includes('mode=preview')) {
      const cleanHash = window.location.hash.replace(/[?&]mode=preview/, '')
      window.history.replaceState(null, '', cleanHash || '#/builder')
    }
    formRef.current?.scrollTo({ top: 0, behavior: 'smooth' })
  }

  // ── Settings shorthand ────────────────────────────────────
  const updateSettings = (field, value) => store.updateSettings(field, value)

  return (
    <Layout
      activeSection={activeSection}
      onNavigate={navigateTo}
      onGoDashboard={onGoDashboard}
      healthProps={{ status: healthStatus, loading: healthLoading, error: healthError }}
    >
      {/* ── Mobile tab switcher (hidden on wide screens or in full-resume preview-only view) ── */}
      {!previewOnly && (
        <div className="mobile-tab-bar">
          <button
            className={`mobile-tab${mobileTab === 'form' ? ' active' : ''}`}
            onClick={() => setMobileTab('form')}
            type="button"
          >
            ✏️ Edit Form
          </button>
          <button
            className={`mobile-tab${mobileTab === 'preview' ? ' active' : ''}`}
            onClick={() => setMobileTab('preview')}
            type="button"
          >
            👁 Preview
          </button>
        </div>
      )}

      <div className={`builder-columns${previewOnly ? ' preview-only' : ''}`}>

        {/* ════ Left: Form column ════ */}
        <div
          className={`form-column${mobileTab === 'preview' ? ' mobile-hidden' : ''}`}
          ref={formRef}
        >
          <div className="form-column-inner">

            {/* Page header */}
            <div className="page-header">
              <h1>Build Your Resume</h1>
              <p>Fill in each section below — your resume preview updates live on the right.</p>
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

            {/* Bottom spacer for action bar */}
            <div style={{ height: 20 }} />

          </div>
        </div>

        {/* ════ Right: Live Preview ════ */}
        <div className={`preview-column${mobileTab === 'form' ? ' mobile-hidden' : ''}`}>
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
