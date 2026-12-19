import { ExpItem, EduItem, ProjectItem, ProjectLink, SimpleEntry, ProfilePhoto, getPhotoRowStyle, ContactBlock, getSummaryTitle, getCategorizedSkills, getSkillsTitle, ResumeAdditionalSections } from './shared/TemplateHelpers'

/**
 * 5. Data Analyst Template
 * Quantitative, analytical, structured format emphasizing metrics, BI tools, and data insights.
 */
export default function DataAnalystTemplate({
  data,
  accentColor = '#0d9488',
  secondaryColor = '#134e4a',
  fontFamily = 'Inter',
  showPhoto,
  photoShape,
  photoAlign,
  photoFocus
}) {
  const { personal, career, education, skills, experience, projects, certifications, achievements, workshops, leadership, languages, interests, volunteer, settings } = data
  const hidden = settings?.hiddenSections || []
  const show = (k) => !hidden.includes(k)

  const isPhotoVisible = showPhoto !== undefined ? showPhoto : (settings?.showPhoto !== false)
  const shape = photoShape || settings?.photoShape || 'circle'
  const align = photoAlign || settings?.photoAlign || 'auto'
  const focus = photoFocus || settings?.photoFocus || 'center'

  const ff = fontFamily === 'Georgia' ? 'Georgia, serif' : `${fontFamily}, sans-serif`

  const analyticalSkills = getCategorizedSkills(skills)

  return (
    <div className="rt-data-analyst" style={{ fontFamily: ff }}>
      {/* Header */}
      <div className="rt-da-header">
        <div className="rt-da-header-left" style={getPhotoRowStyle(align, 'left', { gap: 14 })}>
          {isPhotoVisible && personal.photoUrl && (
            <ProfilePhoto
              photoUrl={personal.photoUrl}
              fullName={personal.fullName}
              shape={shape}
              focus={focus}
              size={58}
              border={`2px solid ${accentColor}`}
            />
          )}
          <div>
            {personal.fullName && (
              <h1 className="rt-da-name" style={{ color: secondaryColor || '#134e4a' }}>
                {personal.fullName}
              </h1>
            )}
            {career.desiredRole && (
              <div className="rt-da-role" style={{ color: accentColor }}>
                {career.desiredRole}
              </div>
            )}
          </div>
        </div>
        <div className="rt-da-header-right">
          <ContactBlock personal={personal} layout="stack" />
        </div>
      </div>
      <div className="rt-da-divider" style={{ background: accentColor }} />

      {/* Summary / Objective */}
      {show('summary') && (career.summary || career.objective) && (
        <section className="rt-da-sec">
          <div className="rt-da-sec-h" style={{ color: accentColor }}>
            {getSummaryTitle(career)}
          </div>
          <div className="rt-text">{career.summary || career.objective}</div>
        </section>
      )}

      {/* Skills Matrix */}
      {show('skills') && analyticalSkills.length > 0 && (
        <section className="rt-da-sec">
          <div className="rt-da-sec-h" style={{ color: accentColor }}>
            {getSkillsTitle(skills)}
          </div>
          <div className="rt-da-skill-matrix">
            {analyticalSkills.map(as => (
              <div key={as.label} className="rt-da-skill-row">
                <span className="rt-da-skill-label">{as.label}:</span>
                <span className="rt-da-skill-vals">{as.list.join(', ')}</span>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Projects */}
      {show('projects') && projects.length > 0 && (
        <section className="rt-da-sec">
          <div className="rt-da-sec-h" style={{ color: accentColor }}>
            PROJECTS
          </div>
          {projects.map(p => (
            <div key={p.id} className="rt-da-proj-item">
              <div className="rt-entry-title">
                {p.title}
              </div>
              <ProjectLink link={p.link} accentColor={accentColor} />
              {p.tech && <div className="rt-da-proj-tools">Tools: {p.tech}</div>}
              {p.description && <div className="rt-entry-desc">{p.description}</div>}
            </div>
          ))}
        </section>
      )}

      {/* Work Experience */}
      {show('experience') && experience.some(e => e.company || e.role) && (
        <section className="rt-da-sec">
          <div className="rt-da-sec-h" style={{ color: accentColor }}>
            PROFESSIONAL EXPERIENCE
          </div>
          {experience.filter(e => e.company || e.role).map(e => (
            <ExpItem key={e.id} {...e} accentColor={secondaryColor} />
          ))}
        </section>
      )}

      {/* Education */}
      {show('education') && education.some(e => e.degree || e.institution) && (
        <section className="rt-da-sec">
          <div className="rt-da-sec-h" style={{ color: accentColor }}>
            EDUCATION
          </div>
          {education.filter(e => e.degree || e.institution).map(e => (
            <EduItem key={e.id} {...e} />
          ))}
        </section>
      )}

      {/* Certifications */}
      {show('certifications') && certifications.length > 0 && (
        <section className="rt-da-sec">
          <div className="rt-da-sec-h" style={{ color: accentColor }}>
            CERTIFICATIONS
          </div>
          {certifications.map(c => (
            <SimpleEntry key={c.id} title={c.name} subtitle={c.issuer} date={c.year} />
          ))}
        </section>
      )}

      <ResumeAdditionalSections
        data={data}
        show={show}
        sections={['achievements', 'workshops', 'leadership', 'languages', 'interests', 'volunteer']}
        renderSection={(title, content, key) => (
          <section key={key} className="rt-da-sec">
            <div className="rt-da-sec-h" style={{ color: accentColor }}>
              {title}
            </div>
            {content}
          </section>
        )}
      />
    </div>
  )
}
