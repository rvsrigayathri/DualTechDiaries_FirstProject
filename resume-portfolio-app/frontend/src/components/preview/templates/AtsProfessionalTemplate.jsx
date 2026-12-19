import { ExpItem, EduItem, ProjectItem, SimpleEntry, formatDateRange, ProfilePhoto, getPhotoRowStyle, getOrderedContactItems, getSummaryTitle, getCategorizedSkills, getSkillsTitle } from './shared/TemplateHelpers'

/**
 * 1. ATS Professional Template
 * Ultra-clean, single-column, strictly linear structure designed for optimal ATS parsing.
 * High contrast, standard dividers, tabular alignment.
 */
export default function AtsProfessionalTemplate({
  data,
  accentColor = '#1e3a8a',
  fontFamily = 'Inter',
  showPhoto,
  photoShape,
  photoAlign,
  photoFocus
}) {
  const { personal, career, education, skills, experience, projects, certifications, achievements, workshops, leadership, languages, interests, volunteer, settings } = data
  const hidden = settings?.hiddenSections || []
  const show = (k) => !hidden.includes(k)

  // ATS templates default to photo hidden for parsing compliance, but respect explicit user toggle
  const isPhotoVisible = showPhoto === true || (settings?.showPhoto === true)
  const shape = photoShape || settings?.photoShape || 'circle'
  const align = photoAlign || settings?.photoAlign || 'auto'
  const focus = photoFocus || settings?.photoFocus || 'center'

  const ff = fontFamily === 'Georgia' ? 'Georgia, serif' : `${fontFamily}, sans-serif`
  const contactParts = getOrderedContactItems(personal).map(c => c.text)

  const skillCategories = getCategorizedSkills(skills)

  const effAlign = (!align || align === 'auto') ? 'right' : align
  const atsHeaderStyle = !isPhotoVisible || !personal.photoUrl
    ? undefined
    : effAlign === 'center'
      ? { display: 'flex', flexDirection: 'column-reverse', alignItems: 'center', textAlign: 'center', gap: 10 }
      : effAlign === 'left'
        ? { display: 'flex', flexDirection: 'row-reverse', alignItems: 'center', justifyContent: 'space-between', gap: 16 }
        : { display: 'flex', flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 16 }

  return (
    <div className="rt-ats-pro" style={{ fontFamily: ff }}>
      {/* Header */}
      <div className="rt-ats-pro-header" style={atsHeaderStyle}>
        <div style={isPhotoVisible && personal.photoUrl && effAlign !== 'center' ? { flex: 1 } : undefined}>
          {personal.fullName && <h1 className="rt-ats-pro-name" style={{ color: accentColor }}>{personal.fullName}</h1>}
          {career.desiredRole && <div className="rt-ats-pro-role">{career.desiredRole}</div>}
          {contactParts.length > 0 && (
            <div className="rt-ats-pro-contact">
              {contactParts.join('  •  ')}
            </div>
          )}
        </div>
        {isPhotoVisible && personal.photoUrl && (
          <ProfilePhoto
            photoUrl={personal.photoUrl}
            fullName={personal.fullName}
            shape={shape}
            focus={focus}
            size={60}
            border={`2px solid ${accentColor}`}
          />
        )}
      </div>

      {/* Summary */}
      {show('summary') && (career.summary || career.objective) && (
        <section className="rt-ats-pro-sec">
          <div className="rt-ats-pro-sec-title" style={{ color: accentColor, borderBottomColor: accentColor }}>{getSummaryTitle(career)}</div>
          <div className="rt-text">{career.summary || career.objective}</div>
        </section>
      )}

      {/* Experience */}
      {show('experience') && experience.some(e => e.company || e.role) && (
        <section className="rt-ats-pro-sec">
          <div className="rt-ats-pro-sec-title" style={{ color: accentColor, borderBottomColor: accentColor }}>PROFESSIONAL EXPERIENCE</div>
          {experience.filter(e => e.company || e.role).map(e => (
            <ExpItem key={e.id} {...e} accentColor={accentColor} />
          ))}
        </section>
      )}

      {/* Education */}
      {show('education') && education.some(e => e.degree || e.institution) && (
        <section className="rt-ats-pro-sec">
          <div className="rt-ats-pro-sec-title" style={{ color: accentColor, borderBottomColor: accentColor }}>EDUCATION</div>
          {education.filter(e => e.degree || e.institution).map(e => (
            <EduItem key={e.id} {...e} />
          ))}
        </section>
      )}

      {/* Skills */}
      {show('skills') && skillCategories.length > 0 && (
        <section className="rt-ats-pro-sec">
          <div className="rt-ats-pro-sec-title" style={{ color: accentColor, borderBottomColor: accentColor }}>{getSkillsTitle(skills)}</div>
          {skillCategories.map(sc => (
            <div key={sc.label} className="rt-ats-skill-line">
              <strong>{sc.label}: </strong>{sc.list.join(', ')}
            </div>
          ))}
        </section>
      )}

      {/* Projects */}
      {show('projects') && projects.length > 0 && (
        <section className="rt-ats-pro-sec">
          <div className="rt-ats-pro-sec-title" style={{ color: accentColor, borderBottomColor: accentColor }}>PROJECTS</div>
          {projects.map(p => (
            <ProjectItem key={p.id} {...p} accentColor={accentColor} />
          ))}
        </section>
      )}

      {/* Certifications */}
      {show('certifications') && certifications.length > 0 && (
        <section className="rt-ats-pro-sec">
          <div className="rt-ats-pro-sec-title" style={{ color: accentColor, borderBottomColor: accentColor }}>CERTIFICATIONS</div>
          {certifications.map(c => (
            <SimpleEntry key={c.id} title={c.name} subtitle={c.issuer} date={c.year} />
          ))}
        </section>
      )}

      {/* Achievements */}
      {show('achievements') && achievements.length > 0 && (
        <section className="rt-ats-pro-sec">
          <div className="rt-ats-pro-sec-title" style={{ color: accentColor, borderBottomColor: accentColor }}>KEY ACHIEVEMENTS</div>
          {achievements.map(a => (
            <SimpleEntry key={a.id} title={a.title} description={a.description} />
          ))}
        </section>
      )}

      {/* Workshops */}
      {show('workshops') && workshops.length > 0 && (
        <section className="rt-ats-pro-sec">
          <div className="rt-ats-pro-sec-title" style={{ color: accentColor, borderBottomColor: accentColor }}>TRAINING &amp; WORKSHOPS</div>
          {workshops.map(w => (
            <SimpleEntry key={w.id} title={w.name} subtitle={w.organizer} date={w.year} />
          ))}
        </section>
      )}

      {/* Leadership */}
      {show('leadership') && leadership.length > 0 && (
        <section className="rt-ats-pro-sec">
          <div className="rt-ats-pro-sec-title" style={{ color: accentColor, borderBottomColor: accentColor }}>LEADERSHIP &amp; ACTIVITIES</div>
          {leadership.map(l => (
            <SimpleEntry key={l.id} title={l.role} subtitle={l.org} description={l.description} />
          ))}
        </section>
      )}

      {/* Languages & Interests */}
      {(show('languages') || show('interests')) && (languages.length > 0 || interests.length > 0) && (
        <section className="rt-ats-pro-sec">
          <div className="rt-ats-pro-sec-title" style={{ color: accentColor, borderBottomColor: accentColor }}>
            {show('languages') && languages.length > 0 && show('interests') && interests.length > 0
              ? 'LANGUAGES & INTERESTS'
              : show('languages') && languages.length > 0
                ? 'LANGUAGES'
                : 'INTERESTS'}
          </div>
          {show('languages') && languages.length > 0 && (
            <div className="rt-ats-skill-line">
              <strong>Languages: </strong>
              {languages.map(l => `${l.language}${l.proficiency ? ` (${l.proficiency})` : ''}`).join(', ')}
            </div>
          )}
          {show('interests') && interests.length > 0 && (
            <div className="rt-ats-skill-line">
              <strong>Interests: </strong>{interests.join(', ')}
            </div>
          )}
        </section>
      )}

      {/* Volunteer */}
      {show('volunteer') && volunteer.length > 0 && (
        <section className="rt-ats-pro-sec">
          <div className="rt-ats-pro-sec-title" style={{ color: accentColor, borderBottomColor: accentColor }}>VOLUNTEER SERVICE</div>
          {volunteer.map(v => (
            <SimpleEntry key={v.id} title={v.role} subtitle={v.org} description={v.description} />
          ))}
        </section>
      )}
    </div>
  )
}
