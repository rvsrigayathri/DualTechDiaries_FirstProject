import { ExpItem, EduItem, ProjectItem, SimpleEntry, ProfilePhoto, getPhotoRowStyle, ContactBlock, getSummaryTitle, getCategorizedSkills, getSkillsTitle, ResumeAdditionalSections } from './shared/TemplateHelpers'

/**
 * 10. Engineering Professional Template
 * Disciplined technical layout for civil, mechanical, electrical & hardware engineers.
 * Clear specifications, standards, project scopes, and credentials.
 */
export default function EngineeringProfessionalTemplate({
  data,
  accentColor = '#0284c7',
  secondaryColor = '#0369a1',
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
  const engineeringSkills = getCategorizedSkills(skills)

  return (
    <div className="rt-eng" style={{ fontFamily: ff }}>
      {/* Header */}
      <div className="rt-eng-header" style={{ borderLeft: `6px solid ${accentColor}` }}>
        <div className="rt-eng-title-group" style={getPhotoRowStyle(align, 'left', { gap: 14 })}>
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
            {personal.fullName && <h1 className="rt-eng-name">{personal.fullName}</h1>}
            {career.desiredRole && <div className="rt-eng-role" style={{ color: accentColor }}>{career.desiredRole}</div>}
          </div>
        </div>
        <div className="rt-eng-contact-block">
          <ContactBlock personal={personal} layout="stack" />
        </div>
      </div>

      {/* Profile / Objective */}
      {show('summary') && (career.summary || career.objective) && (
        <section className="rt-eng-sec">
          <h2 className="rt-eng-sec-h" style={{ color: secondaryColor }}>
            {getSummaryTitle(career)}
          </h2>
          <div className="rt-text">{career.summary || career.objective}</div>
        </section>
      )}

      {/* Skills */}
      {show('skills') && engineeringSkills.length > 0 && (
        <section className="rt-eng-sec">
          <h2 className="rt-eng-sec-h" style={{ color: secondaryColor }}>
            {getSkillsTitle(skills)}
          </h2>
          <div className="rt-eng-skills-list">
            {engineeringSkills.map(es => (
              <div key={es.label} style={{ marginBottom: 4, fontSize: 11 }}>
                <strong style={{ color: '#1e293b' }}>{es.label}: </strong>{es.list.join(', ')}
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Experience */}
      {show('experience') && experience.some(e => e.company || e.role) && (
        <section className="rt-eng-sec">
          <h2 className="rt-eng-sec-h" style={{ color: secondaryColor }}>
            PROFESSIONAL EXPERIENCE
          </h2>
          {experience.filter(e => e.company || e.role).map(e => (
            <ExpItem key={e.id} {...e} accentColor={accentColor} />
          ))}
        </section>
      )}

      {/* Projects */}
      {show('projects') && projects.length > 0 && (
        <section className="rt-eng-sec">
          <h2 className="rt-eng-sec-h" style={{ color: secondaryColor }}>
            PROJECTS
          </h2>
          {projects.map(p => (
            <ProjectItem key={p.id} {...p} />
          ))}
        </section>
      )}

      {/* Education */}
      {show('education') && education.some(e => e.degree || e.institution) && (
        <section className="rt-eng-sec">
          <h2 className="rt-eng-sec-h" style={{ color: secondaryColor }}>
            EDUCATION
          </h2>
          {education.filter(e => e.degree || e.institution).map(e => (
            <EduItem key={e.id} {...e} />
          ))}
        </section>
      )}

      {/* Certifications */}
      {show('certifications') && certifications.length > 0 && (
        <section className="rt-eng-sec">
          <h2 className="rt-eng-sec-h" style={{ color: secondaryColor }}>
            CERTIFICATIONS
          </h2>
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
          <section key={key} className="rt-eng-sec">
            <h2 className="rt-eng-sec-h" style={{ color: secondaryColor }}>
              {title}
            </h2>
            {content}
          </section>
        )}
      />
    </div>
  )
}
