import { ExpItem, EduItem, ProjectItem, SimpleEntry, ProfilePhoto, getPhotoJustify, getOrderedContactItems, getSummaryTitle, ResumeAdditionalSections } from './shared/TemplateHelpers'

/**
 * 6. Academic CV Template
 * Classical academic styling, Georgia serif font, structured research, publications & teaching credentials.
 */
export default function AcademicCvTemplate({
  data,
  accentColor = '#1e40af',
  secondaryColor = '#0f172a',
  fontFamily = 'Georgia',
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

  const ff = fontFamily === 'Inter' ? 'Inter, sans-serif' : 'Georgia, serif'

  return (
    <div className="rt-academic" style={{ fontFamily: ff }}>
      {/* Centered Academic Header */}
      <div className="rt-acad-header">
        {isPhotoVisible && personal.photoUrl && (
          <div style={{ marginBottom: 12, display: 'flex', justifyContent: getPhotoJustify(align, 'center') }}>
            <ProfilePhoto
              photoUrl={personal.photoUrl}
              fullName={personal.fullName}
              shape={shape}
              focus={focus}
              size={64}
              border={`2px solid ${accentColor}`}
            />
          </div>
        )}
        {personal.fullName && <h1 className="rt-acad-name" style={{ color: accentColor }}>{personal.fullName}</h1>}
        {career.desiredRole && <div className="rt-acad-role">{career.desiredRole}</div>}
        <div className="rt-acad-contact">
          {getOrderedContactItems(personal).map(c => c.text).join('  •  ')}
        </div>
      </div>
      <div className="rt-acad-rule" style={{ borderTopColor: accentColor, borderTopWidth: 2 }} />

      {/* Summary / Objective */}
      {show('summary') && (career.summary || career.objective) && (
        <section className="rt-acad-sec">
          <h2 className="rt-acad-sec-h" style={{ color: accentColor, borderBottomColor: `${accentColor}40` }}>{getSummaryTitle(career)}</h2>
          <div className="rt-text">{career.summary || career.objective}</div>
        </section>
      )}

      {/* Education */}
      {show('education') && education.some(e => e.degree || e.institution) && (
        <section className="rt-acad-sec">
          <h2 className="rt-acad-sec-h" style={{ color: accentColor, borderBottomColor: `${accentColor}40` }}>EDUCATION</h2>
          {education.filter(e => e.degree || e.institution).map(e => (
            <EduItem key={e.id} {...e} />
          ))}
        </section>
      )}

      {/* Experience */}
      {show('experience') && experience.some(e => e.company || e.role) && (
        <section className="rt-acad-sec">
          <h2 className="rt-acad-sec-h" style={{ color: accentColor, borderBottomColor: `${accentColor}40` }}>EXPERIENCE</h2>
          {experience.filter(e => e.company || e.role).map(e => (
            <ExpItem key={e.id} {...e} accentColor={accentColor} />
          ))}
        </section>
      )}

      {/* Projects */}
      {show('projects') && projects.length > 0 && (
        <section className="rt-acad-sec">
          <h2 className="rt-acad-sec-h" style={{ color: accentColor, borderBottomColor: `${accentColor}40` }}>PROJECTS</h2>
          {projects.map(p => (
            <ProjectItem key={p.id} {...p} accentColor={accentColor} />
          ))}
        </section>
      )}

      {/* Workshops & Conferences */}
      {show('workshops') && workshops.length > 0 && (
        <section className="rt-acad-sec">
          <h2 className="rt-acad-sec-h" style={{ color: accentColor, borderBottomColor: `${accentColor}40` }}>WORKSHOPS &amp; CONFERENCES</h2>
          {workshops.map(w => (
            <SimpleEntry key={w.id} title={w.name} subtitle={w.organizer} date={w.year} />
          ))}
        </section>
      )}

      {/* Achievements & Honors */}
      {show('achievements') && achievements.length > 0 && (
        <section className="rt-acad-sec">
          <h2 className="rt-acad-sec-h" style={{ color: accentColor, borderBottomColor: `${accentColor}40` }}>ACHIEVEMENTS &amp; HONORS</h2>
          {achievements.map(a => (
            <SimpleEntry key={a.id} title={a.title} description={a.description} />
          ))}
        </section>
      )}

      {/* Certifications */}
      {show('certifications') && certifications.length > 0 && (
        <section className="rt-acad-sec">
          <h2 className="rt-acad-sec-h" style={{ color: accentColor, borderBottomColor: `${accentColor}40` }}>CERTIFICATIONS</h2>
          {certifications.map(c => (
            <SimpleEntry key={c.id} title={c.name} subtitle={c.issuer} date={c.year} />
          ))}
        </section>
      )}

      {/* Languages */}
      {show('languages') && languages.length > 0 && (
        <section className="rt-acad-sec">
          <h2 className="rt-acad-sec-h" style={{ color: accentColor, borderBottomColor: `${accentColor}40` }}>LANGUAGES</h2>
          <div className="rt-text">
            {languages.map(l => `${l.language}${l.proficiency ? ` (${l.proficiency})` : ''}`).join(', ')}
          </div>
        </section>
      )}

      <ResumeAdditionalSections
        data={data}
        show={show}
        sections={['skills', 'leadership', 'interests', 'volunteer']}
        renderSection={(title, content, key) => (
          <section key={key} className="rt-acad-sec">
            <h2 className="rt-acad-sec-h" style={{ color: accentColor, borderBottomColor: `${accentColor}40` }}>{title}</h2>
            {content}
          </section>
        )}
      />
    </div>
  )
}
