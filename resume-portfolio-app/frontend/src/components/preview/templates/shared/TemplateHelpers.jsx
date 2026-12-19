/**
 * Shared presentation helpers for ResumeCraft templates.
 * Null-safe, cleanly formatted, consistent typography.
 */

/**
 * Strips http://, https://, and www. for clean visual resume display.
 */
export function cleanUrl(url) {
  if (!url) return ''
  return url.replace(/^https?:\/\//i, '').replace(/^www\./i, '').replace(/\/$/, '')
}

/**
 * Formats date range safely without trailing or isolated dashes.
 */
export function formatDateRange(startDate, endDate, current) {
  const end = current ? 'Present' : endDate
  return [startDate, end].filter(s => s && s.trim()).join(' – ')
}

/**
 * Joins degree and specialization safely (e.g. "B.Tech in Computer Science").
 */
export function formatDegree(degree, specialization) {
  return [degree, specialization].filter(s => s && s.trim()).join(' in ')
}

/**
 * Joins organization and location safely.
 */
export function formatOrgLocation(org, location) {
  return [org, location].filter(s => s && s.trim()).join(' · ')
}

/**
 * Returns the relevant heading ('Professional Summary' vs 'Career Objective')
 * matching whichever narrative field the user populated.
 */
export function getSummaryTitle(career = {}, { upper = true, fresherFirst = false } = {}) {
  const hasSummary = Boolean(career?.summary?.trim())
  const hasObjective = Boolean(career?.objective?.trim())
  let label = 'Professional Summary'
  if (fresherFirst) {
    label = hasObjective ? 'Career Objective' : 'Professional Summary'
  } else if (!hasSummary && hasObjective) {
    label = 'Career Objective'
  }
  return upper ? label.toUpperCase() : label
}

/**
 * Returns non-empty categorized skill groups using consistent form-aligned labels.
 */
export function getCategorizedSkills(skills = {}) {
  return [
    { label: 'Programming Languages', list: skills?.languages || [] },
    { label: 'Frontend', list: skills?.frontend || [] },
    { label: 'Backend', list: skills?.backend || [] },
    { label: 'Databases', list: skills?.databases || [] },
    { label: 'Tools & Platforms', list: skills?.tools || [] },
    { label: 'Soft Skills', list: skills?.soft || [] }
  ].filter(g => g.list.length > 0)
}

/**
 * Returns a combined flat skill array across all categories (optionally including soft skills).
 */
export function getAllSkills(skills = {}, { includeSoft = true } = {}) {
  return [
    ...(skills?.languages || []),
    ...(skills?.frontend || []),
    ...(skills?.backend || []),
    ...(skills?.databases || []),
    ...(skills?.tools || []),
    ...(includeSoft ? (skills?.soft || []) : [])
  ]
}

/**
 * Returns an accurate Skills section title matching whether technical and/or soft skills are rendered.
 */
export function getSkillsTitle(skills = {}, { upper = true, includeSoft = true } = {}) {
  const hasTech = getAllSkills(skills, { includeSoft: false }).length > 0
  const hasSoft = includeSoft && (skills?.soft?.length || 0) > 0
  let label = 'Technical Skills'
  if (hasTech && hasSoft) label = 'Technical & Soft Skills'
  else if (!hasTech && hasSoft) label = 'Soft Skills'
  return upper ? label.toUpperCase() : label
}

/**
 * Smart description parser:
 * Automatically formats multi-line bullet points (lines starting with -, *, •)
 * into semantic lists, and multiline text with proper spacing.
 */
export function FormattedText({ content, className = 'rt-text' }) {
  if (!content || !content.trim()) return null

  const lines = content.split('\n').map(l => l.trim()).filter(Boolean)
  const isBulletList = lines.some(l => /^[•\-\*]\s+/.test(l))

  if (isBulletList) {
    return (
      <ul className={`${className} rt-bullet-list`}>
        {lines.map((line, idx) => {
          const cleanLine = line.replace(/^[•\-\*]\s+/, '')
          return <li key={idx} className="rt-bullet-item">{cleanLine}</li>
        })}
      </ul>
    )
  }

  return <div className={className}>{content}</div>
}

/**
 * Reusable Experience Entry with clean hierarchy and bullet formatting.
 */
export function ExpItem({ role, company, location, startDate, endDate, current, description, type, accentColor }) {
  const orgLine = formatOrgLocation(company, location)
  const dates = formatDateRange(startDate, endDate, current)
  return (
    <div className="rt-exp-entry">
      {role && (
        <div className="rt-exp-title" style={accentColor ? { color: accentColor } : undefined}>
          {role}
        </div>
      )}
      {orgLine && <div className="rt-exp-org">{orgLine}</div>}
      {dates && <div className="rt-exp-date">{dates}</div>}
      {description && <FormattedText content={description} className="rt-exp-desc" />}
    </div>
  )
}

/**
 * Reusable Education Entry.
 */
export function EduItem({ degree, specialization, institution, university, startYear, gradYear, cgpa }) {
  const degLine = formatDegree(degree, specialization)
  const instLine = [institution, university].filter(s => s && s.trim()).join(' · ')
  const dates = [startYear, gradYear].filter(s => s && s.trim()).join(' – ')
  return (
    <div className="rt-entry">
      {degLine && <div className="rt-entry-title">{degLine}</div>}
      {instLine && <div className="rt-entry-org">{instLine}</div>}
      {(dates || cgpa) && (
        <div className="rt-entry-date">
          {dates}
          {dates && cgpa && ' · '}
          {cgpa && `CGPA/Score: ${cgpa}`}
        </div>
      )}
    </div>
  )
}

/**
 * Normalizes a user-provided project URL into a safe clickable href.
 */
export function formatProjectHref(url) {
  const trimmed = url?.trim()
  if (!trimmed) return ''
  if (/^(?:javascript|data|vbscript):/i.test(trimmed)) return ''
  return /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`
}

/**
 * Prominent clickable project repository / demo badge rendered beneath the project title
 * so GitHub and demo links stay clearly visible instead of tucked into a corner.
 */
export function ProjectLink({ link, accentColor = '#2563eb' }) {
  const trimmed = link?.trim()
  if (!trimmed) return null
  const href = formatProjectHref(trimmed)
  const isGitHub = /github\.com/i.test(trimmed)
  const label = isGitHub ? 'GitHub' : 'Link'
  const style = {
    color: accentColor,
    backgroundColor: `${accentColor}12`,
    borderColor: `${accentColor}40`
  }
  const inner = (
    <>
      <span className="rt-proj-link-icon">
        <ContactIcon type={isGitHub ? 'github' : 'portfolio'} size={11} />
      </span>
      <span className="rt-proj-link-label">{label}:</span>
      <span className="rt-proj-link-url">{trimmed}</span>
    </>
  )

  return (
    <div className="rt-proj-link-wrap">
      {href ? (
        <a
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          className="rt-proj-link-badge"
          style={style}
        >
          {inner}
        </a>
      ) : (
        <span className="rt-proj-link-badge" style={style}>
          {inner}
        </span>
      )}
    </div>
  )
}

/**
 * Reusable Project Entry with prominent link badge and bullet description.
 */
export function ProjectItem({ title, tech, link, description, accentColor = '#2563eb' }) {
  return (
    <div className="rt-entry">
      {title && <div className="rt-entry-title">{title}</div>}
      <ProjectLink link={link} accentColor={accentColor} />
      {tech && <div className="rt-entry-sub">Tech: {tech}</div>}
      {description && <FormattedText content={description} className="rt-entry-desc" />}
    </div>
  )
}

/**
 * Reusable Simple Entry (Certifications, Achievements, Workshops, Leadership).
 */
export function SimpleEntry({ title, subtitle, date, description }) {
  return (
    <div className="rt-entry">
      {title && <div className="rt-entry-title">{title}</div>}
      {(subtitle || date) && (
        <div className="rt-entry-sub">
          {[subtitle, date].filter(Boolean).join(' · ')}
        </div>
      )}
      {description && <FormattedText content={description} className="rt-entry-desc" />}
    </div>
  )
}

/**
 * Reusable Skill Badge Group.
 */
export function SkillBadgeGroup({ label, skills = [], variant = 'chip', accentColor }) {
  if (!skills || skills.length === 0) return null

  if (variant === 'inline') {
    return (
      <div className="rt-skill-line">
        {label && <strong>{label}: </strong>}
        <span>{skills.join(', ')}</span>
      </div>
    )
  }

  return (
    <div className="rt-skill-group">
      {label && <div className="rt-skill-group-label">{label}</div>}
      <div className="rt-tags">
        {skills.map((s, i) => (
          <span
            key={i}
            className="rt-tag"
            style={accentColor ? { background: `${accentColor}15`, color: accentColor } : undefined}
          >
            {s}
          </span>
        ))}
      </div>
    </div>
  )
}

/**
 * Returns non-empty contact items in canonical display order:
 * Email -> Phone -> Location -> LinkedIn -> GitHub -> Portfolio.
 */
export function getOrderedContactItems(personal = {}, { stripUrl = false } = {}) {
  const email = personal?.email?.trim()
  const phoneNum = personal?.phone?.trim()
  const countryCode = personal?.countryCode?.trim()
  const phone = phoneNum ? [countryCode, phoneNum].filter(Boolean).join(' ') : ''
  const location = personal?.location?.trim()
  const formatLink = (val) => {
    const trimmed = val?.trim()
    if (!trimmed) return ''
    return stripUrl ? cleanUrl(trimmed) : trimmed
  }
  const linkedin = formatLink(personal?.linkedin)
  const github = formatLink(personal?.github)
  const portfolio = formatLink(personal?.portfolio)

  return [
    email && { key: 'email', text: email },
    phone && { key: 'phone', text: phone },
    location && { key: 'location', text: location },
    linkedin && { key: 'linkedin', text: linkedin },
    github && { key: 'github', text: github },
    portfolio && { key: 'portfolio', text: portfolio }
  ].filter(Boolean)
}

/**
 * Crisp monochrome inline SVG contact icon using currentColor so dark, light,
 * and PDF print contexts all render uniformly without mismatched emojis.
 */
export function ContactIcon({ type, size = 11.5 }) {
  const shared = {
    width: size,
    height: size,
    viewBox: '0 0 24 24',
    'aria-hidden': 'true',
    style: { display: 'block', flexShrink: 0 }
  }

  switch (type) {
    case 'email':
      return (
        <svg {...shared} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <rect x="2" y="4" width="20" height="16" rx="2" />
          <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
        </svg>
      )
    case 'phone':
      return (
        <svg {...shared} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
        </svg>
      )
    case 'location':
      return (
        <svg {...shared} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z" />
          <circle cx="12" cy="10" r="3" />
        </svg>
      )
    case 'linkedin':
      return (
        <svg {...shared} fill="currentColor">
          <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z" />
        </svg>
      )
    case 'github':
      return (
        <svg {...shared} fill="currentColor">
          <path d="M12 2A10 10 0 0 0 2 12c0 4.42 2.87 8.17 6.84 9.5.5.08.66-.23.66-.5v-1.69c-2.77.6-3.36-1.34-3.36-1.34-.46-1.16-1.11-1.47-1.11-1.47-.91-.62.07-.6.07-.6 1 .07 1.53 1.03 1.53 1.03.87 1.52 2.34 1.07 2.91.83.09-.65.35-1.09.63-1.34-2.22-.25-4.55-1.11-4.55-4.92 0-1.11.38-2 1.03-2.71-.1-.25-.45-1.29.1-2.64 0 0 .84-.27 2.75 1.02.79-.22 1.65-.33 2.5-.33.85 0 1.71.11 2.5.33 1.91-1.29 2.75-1.02 2.75-1.02.55 1.35.2 2.39.1 2.64.65.71 1.03 1.6 1.03 2.71 0 3.82-2.34 4.66-4.57 4.91.36.31.69.92.69 1.85V21c0 .27.16.59.67.5C19.14 20.16 22 16.42 22 12A10 10 0 0 0 12 2z" />
        </svg>
      )
    case 'portfolio':
    default:
      return (
        <svg {...shared} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="12" cy="12" r="10" />
          <path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20" />
          <path d="M2 12h20" />
        </svg>
      )
  }
}

/**
 * Renders aligned, canonically ordered contact details with uniform monochrome SVG icons.
 */
export function ContactBlock({
  personal,
  layout = 'stack',
  itemClassName = '',
  iconSize = 11.5,
  stripUrl = false
}) {
  const items = getOrderedContactItems(personal, { stripUrl })
  if (!items.length) return null

  const rowClass = layout === 'inline'
    ? `rt-contact-inline-chip${itemClassName ? ` ${itemClassName}` : ''}`
    : `rt-contact-row${itemClassName ? ` ${itemClassName}` : ''}`

  return items.map((item) => {
    const Tag = layout === 'inline' ? 'span' : 'div'
    return (
      <Tag key={item.key} className={rowClass}>
        <span className="rt-contact-svg-slot">
          <ContactIcon type={item.key} size={iconSize} />
        </span>
        <span className="rt-contact-text">{item.text}</span>
      </Tag>
    )
  })
}

const FOCUS_POSITIONS = {
  top: 'center 15%',
  center: 'center center',
  bottom: 'center 85%',
  left: '15% center',
  right: '85% center'
}

/**
 * Resolves header flex layout for templates placing photo beside title/info.
 */
export function getPhotoRowStyle(photoAlign = 'auto', defaultPos = 'left', extra = {}) {
  const effective = !photoAlign || photoAlign === 'auto' ? defaultPos : photoAlign
  if (effective === 'center') {
    return { display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', ...extra }
  }
  if (effective === 'right') {
    return { display: 'flex', flexDirection: 'row-reverse', alignItems: 'center', justifyContent: 'space-between', ...extra }
  }
  return { display: 'flex', flexDirection: 'row', alignItems: 'center', ...extra }
}

/**
 * Resolves flex justifyContent for standalone photo blocks (e.g. centered headers, sidebars).
 */
export function getPhotoJustify(photoAlign = 'auto', defaultAlign = 'center') {
  const effective = !photoAlign || photoAlign === 'auto' ? defaultAlign : photoAlign
  if (effective === 'left') return 'flex-start'
  if (effective === 'right') return 'flex-end'
  return 'center'
}

/**
 * Reusable, responsive Profile Photo component.
 * Features:
 * - Preserves aspect ratio with object-fit: cover and customizable focal alignment
 * - Supports circular ('circle'), rounded rectangle ('rounded'), and square ('square') shapes
 * - Synchronous eager decoding for flawless PDF print cloning
 * - Customizable size, borders, and shadows
 */
export function ProfilePhoto({
  photoUrl,
  fullName = 'Profile Photo',
  size = 64,
  shape = 'circle',
  focus = 'center',
  className = '',
  border = '2px solid rgba(255,255,255,0.4)',
  style = {}
}) {
  if (!photoUrl) return null

  const borderRadius =
    shape === 'square' ? '2px' :
    shape === 'rounded' ? '8px' : '50%'

  const objectPosition = FOCUS_POSITIONS[focus] || 'center center'

  return (
    <div
      className={`rt-photo-frame ${className}`}
      style={{
        width: size,
        height: size,
        minWidth: size,
        minHeight: size,
        borderRadius,
        border,
        overflow: 'hidden',
        display: 'inline-block',
        flexShrink: 0,
        boxShadow: '0 2px 6px rgba(0,0,0,0.1)',
        backgroundColor: '#f1f5f9',
        ...style
      }}
    >
      <img
        src={photoUrl}
        alt={fullName}
        loading="eager"
        decoding="sync"
        style={{
          width: '100%',
          height: '100%',
          objectFit: 'cover',
          objectPosition,
          display: 'block'
        }}
      />
    </div>
  )
}

/**
 * Renders any user-populated optional/additional resume sections (Skills, Certifications,
 * Achievements, Workshops, Leadership, Languages, Interests, Volunteer) using the
 * host template's exact section layout so no entered user content is ever dropped.
 */
export function ResumeAdditionalSections({
  data,
  show,
  sections = ['skills', 'certifications', 'achievements', 'workshops', 'leadership', 'languages', 'interests', 'volunteer'],
  upper = true,
  renderSection
}) {
  if (!renderSection) return null

  const {
    skills = {},
    certifications = [],
    achievements = [],
    workshops = [],
    leadership = [],
    languages = [],
    interests = [],
    volunteer = []
  } = data || {}

  const fmt = (title) => (upper ? title.toUpperCase() : title)
  const skillCategories = getCategorizedSkills(skills)
  const items = []

  if (sections.includes('skills') && show('skills') && skillCategories.length > 0) {
    items.push({
      key: 'skills',
      title: getSkillsTitle(skills, { upper }),
      content: (
        <div>
          {skillCategories.map(sc => (
            <div key={sc.label} className="rt-ats-skill-line">
              <strong>{sc.label}: </strong>{sc.list.join(', ')}
            </div>
          ))}
        </div>
      )
    })
  }

  if (sections.includes('certifications') && show('certifications') && certifications.length > 0) {
    items.push({
      key: 'certifications',
      title: fmt('Certifications'),
      content: certifications.map(c => (
        <SimpleEntry key={c.id} title={c.name} subtitle={c.issuer} date={c.year} />
      ))
    })
  }

  if (sections.includes('achievements') && show('achievements') && achievements.length > 0) {
    items.push({
      key: 'achievements',
      title: fmt('Achievements'),
      content: achievements.map(a => (
        <SimpleEntry key={a.id} title={a.title} description={a.description} />
      ))
    })
  }

  if (sections.includes('workshops') && show('workshops') && workshops.length > 0) {
    items.push({
      key: 'workshops',
      title: fmt('Workshops & Training'),
      content: workshops.map(w => (
        <SimpleEntry key={w.id} title={w.name} subtitle={w.organizer} date={w.year} />
      ))
    })
  }

  if (sections.includes('leadership') && show('leadership') && leadership.length > 0) {
    items.push({
      key: 'leadership',
      title: fmt('Leadership & Activities'),
      content: leadership.map(l => (
        <SimpleEntry key={l.id} title={l.role} subtitle={l.org} description={l.description} />
      ))
    })
  }

  if (sections.includes('languages') && show('languages') && languages.length > 0) {
    items.push({
      key: 'languages',
      title: fmt('Languages'),
      content: (
        <div className="rt-text">
          {languages.map(l => `${l.language}${l.proficiency ? ` (${l.proficiency})` : ''}`).join(' · ')}
        </div>
      )
    })
  }

  if (sections.includes('interests') && show('interests') && interests.length > 0) {
    items.push({
      key: 'interests',
      title: fmt('Interests'),
      content: <div className="rt-text">{interests.join(' · ')}</div>
    })
  }

  if (sections.includes('volunteer') && show('volunteer') && volunteer.length > 0) {
    items.push({
      key: 'volunteer',
      title: fmt('Volunteer Experience'),
      content: volunteer.map(v => (
        <SimpleEntry key={v.id} title={v.role} subtitle={v.org} description={v.description} />
      ))
    })
  }

  return items.map((item, idx) => renderSection(item.title, item.content, item.key, idx))
}
