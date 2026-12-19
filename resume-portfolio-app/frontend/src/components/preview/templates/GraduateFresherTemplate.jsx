import { ExpItem, EduItem, ProjectItem, SimpleEntry, ProfilePhoto, getPhotoJustify, getOrderedContactItems, getSummaryTitle, getAllSkills, getSkillsTitle, ResumeAdditionalSections } from './shared/TemplateHelpers'

/**
 * 7. Graduate Fresher Template
 * Student/entry-level friendly: Education & Academic Projects up front,
 * coursework, campus leadership, and technical proficiencies.
 */
export default function GraduateFresherTemplate({
  data,
  accentColor = '#3b82f6',
  secondaryColor = '#1d4ed8',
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
  const allSkills = getAllSkills(skills, { includeSoft: false })

  return (
    <div className="rt-fresher" style={{ fontFamily: ff }}>
      {/* Header */}
      <div className="rt-fresher-header">
        {isPhotoVisible && personal.photoUrl && (
          <div style={{ marginBottom: 10, display: 'flex', justifyContent: getPhotoJustify(align, 'center') }}>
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
        {personal.fullName && <h1 className="rt-fresher-name" style={{ color: secondaryColor }}>{personal.fullName}</h1>}
        {career.desiredRole && <div className="rt-fresher-role" style={{ color: accentColor }}>{career.desiredRole}</div>}
        <div className="rt-fresher-contact">
          {getOrderedContactItems(personal).map(c => c.text).join('  •  ')}
        </div>
      </div>
      <div className="rt-fresher-bar" style={{ background: accentColor }} />

      {/* Career Objective / Summary */}
      {show('summary') && (career.objective || career.summary) && (
        <section className="rt-fresher-sec">
          <div className="rt-fresher-sec-h" style={{ color: secondaryColor }}>
            {getSummaryTitle(career, { fresherFirst: true })}
          </div>
          <div className="rt-text">{career.objective || career.summary}</div>
        </section>
      )}

      {/* Education (Top Highlight for Freshers) */}
      {show('education') && education.some(e => e.degree || e.institution) && (
        <section className="rt-fresher-sec">
          <div className="rt-fresher-sec-h" style={{ color: secondaryColor }}>EDUCATION</div>
          {education.filter(e => e.degree || e.institution).map(e => (
            <EduItem key={e.id} {...e} />
          ))}
        </section>
      )}

      {/* Technical & Soft Skills */}
      {show('skills') && (allSkills.length > 0 || skills.soft?.length > 0) && (
        <section className="rt-fresher-sec">
          <div className="rt-fresher-sec-h" style={{ color: secondaryColor }}>{getSkillsTitle(skills)}</div>
          {allSkills.length > 0 && (
            <div className="rt-fresher-tags">
              {allSkills.map((s, i) => (
                <span key={i} className="rt-fresher-tag" style={{ borderColor: accentColor }}>{s}</span>
              ))}
            </div>
          )}
          {skills.soft?.length > 0 && (
            <div style={{ marginTop: allSkills.length > 0 ? 6 : 0, fontSize: 11 }}>
              <strong>Soft Skills: </strong>{skills.soft.join(', ')}
            </div>
          )}
        </section>
      )}

      {/* Projects */}
      {show('projects') && projects.length > 0 && (
        <section className="rt-fresher-sec">
          <div className="rt-fresher-sec-h" style={{ color: secondaryColor }}>PROJECTS</div>
          {projects.map(p => (
            <ProjectItem key={p.id} {...p} />
          ))}
        </section>
      )}

      {/* Internships & Experience */}
      {show('experience') && experience.some(e => e.company || e.role) && (
        <section className="rt-fresher-sec">
          <div className="rt-fresher-sec-h" style={{ color: secondaryColor }}>INTERNSHIPS &amp; EXPERIENCE</div>
          {experience.filter(e => e.company || e.role).map(e => (
            <ExpItem key={e.id} {...e} accentColor={accentColor} />
          ))}
        </section>
      )}

      {/* Certifications */}
      {show('certifications') && certifications.length > 0 && (
        <section className="rt-fresher-sec">
          <div className="rt-fresher-sec-h" style={{ color: secondaryColor }}>CERTIFICATIONS</div>
          {certifications.map(c => (
            <SimpleEntry key={c.id} title={c.name} subtitle={c.issuer} date={c.year} />
          ))}
        </section>
      )}

      {/* Leadership & Activities */}
      {show('leadership') && leadership.length > 0 && (
        <section className="rt-fresher-sec">
          <div className="rt-fresher-sec-h" style={{ color: secondaryColor }}>LEADERSHIP &amp; ACTIVITIES</div>
          {leadership.map(l => (
            <SimpleEntry key={l.id} title={l.role} subtitle={l.org} description={l.description} />
          ))}
        </section>
      )}

      {/* Achievements */}
      {show('achievements') && achievements.length > 0 && (
        <section className="rt-fresher-sec">
          <div className="rt-fresher-sec-h" style={{ color: secondaryColor }}>ACHIEVEMENTS</div>
          {achievements.map(a => (
            <SimpleEntry key={a.id} title={a.title} description={a.description} />
          ))}
        </section>
      )}

      <ResumeAdditionalSections
        data={data}
        show={show}
        sections={['workshops', 'languages', 'interests', 'volunteer']}
        renderSection={(title, content, key) => (
          <section key={key} className="rt-fresher-sec">
            <div className="rt-fresher-sec-h" style={{ color: secondaryColor }}>{title}</div>
            {content}
          </section>
        )}
      />
    </div>
  )
}
