import { ExpItem, EduItem, ProjectItem, SimpleEntry, ProfilePhoto, getPhotoJustify, getOrderedContactItems, getSummaryTitle, getAllSkills, getSkillsTitle, ResumeAdditionalSections } from './shared/TemplateHelpers'

/**
 * 8. Senior Executive Template
 * High-stature layout emphasizing corporate governance, strategic leadership,
 * career timeline, board roles, and organizational achievements.
 */
export default function SeniorExecutiveTemplate({
  data,
  accentColor = '#4338ca',
  secondaryColor = '#312e81',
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
  const leadershipSkills = getAllSkills(skills)

  return (
    <div className="rt-sr-exec" style={{ fontFamily: ff }}>
      {/* Executive Letterhead Header */}
      <header className="rt-sr-exec-head">
        {isPhotoVisible && personal.photoUrl && (
          <div style={{ marginBottom: 12, display: 'flex', justifyContent: getPhotoJustify(align, 'center') }}>
            <ProfilePhoto
              photoUrl={personal.photoUrl}
              fullName={personal.fullName}
              shape={shape}
              focus={focus}
              size={68}
              border={`2.5px solid ${accentColor}`}
            />
          </div>
        )}
        {personal.fullName && <h1 className="rt-sr-exec-name">{personal.fullName}</h1>}
        {career.desiredRole && <div className="rt-sr-exec-role" style={{ color: accentColor }}>{career.desiredRole}</div>}
        <div className="rt-sr-exec-contact">
          {getOrderedContactItems(personal).map(c => c.text).join('  |  ')}
        </div>
      </header>
      <div className="rt-sr-exec-double-rule" style={{ borderColor: accentColor }} />

      {/* Summary / Objective */}
      {show('summary') && (career.summary || career.objective) && (
        <section className="rt-sr-exec-sec">
          <h2 className="rt-sr-exec-sec-title">{getSummaryTitle(career)}</h2>
          <div className="rt-text">{career.summary || career.objective}</div>
        </section>
      )}

      {/* Skills */}
      {show('skills') && leadershipSkills.length > 0 && (
        <section className="rt-sr-exec-sec">
          <h2 className="rt-sr-exec-sec-title">{getSkillsTitle(skills)}</h2>
          <div className="rt-sr-exec-grid-skills">
            {leadershipSkills.map((s, i) => (
              <div key={i} className="rt-sr-exec-skill-pill">{s}</div>
            ))}
          </div>
        </section>
      )}

      {/* Experience */}
      {show('experience') && experience.some(e => e.company || e.role) && (
        <section className="rt-sr-exec-sec">
          <h2 className="rt-sr-exec-sec-title">PROFESSIONAL EXPERIENCE</h2>
          {experience.filter(e => e.company || e.role).map(e => (
            <ExpItem key={e.id} {...e} accentColor={accentColor} />
          ))}
        </section>
      )}

      {/* Leadership & Activities */}
      {show('leadership') && leadership.length > 0 && (
        <section className="rt-sr-exec-sec">
          <h2 className="rt-sr-exec-sec-title">LEADERSHIP &amp; ACTIVITIES</h2>
          {leadership.map(l => (
            <SimpleEntry key={l.id} title={l.role} subtitle={l.org} description={l.description} />
          ))}
        </section>
      )}

      {/* Projects */}
      {show('projects') && projects.length > 0 && (
        <section className="rt-sr-exec-sec">
          <h2 className="rt-sr-exec-sec-title">PROJECTS</h2>
          {projects.map(p => (
            <ProjectItem key={p.id} {...p} />
          ))}
        </section>
      )}

      {/* Education */}
      {show('education') && education.some(e => e.degree || e.institution) && (
        <section className="rt-sr-exec-sec">
          <h2 className="rt-sr-exec-sec-title">EDUCATION</h2>
          {education.filter(e => e.degree || e.institution).map(e => (
            <EduItem key={e.id} {...e} />
          ))}
        </section>
      )}

      {/* Achievements */}
      {show('achievements') && achievements.length > 0 && (
        <section className="rt-sr-exec-sec">
          <h2 className="rt-sr-exec-sec-title">ACHIEVEMENTS</h2>
          {achievements.map(a => (
            <SimpleEntry key={a.id} title={a.title} description={a.description} />
          ))}
        </section>
      )}

      <ResumeAdditionalSections
        data={data}
        show={show}
        sections={['certifications', 'workshops', 'languages', 'interests', 'volunteer']}
        renderSection={(title, content, key) => (
          <section key={key} className="rt-sr-exec-sec">
            <h2 className="rt-sr-exec-sec-title">{title}</h2>
            {content}
          </section>
        )}
      />
    </div>
  )
}
