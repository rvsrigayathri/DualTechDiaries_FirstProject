/**
 * Realistic demo resume profiles used by TemplateSelector & TemplatePreviewModal
 * so every template displays an authentic, filled-in preview instead of empty placeholders.
 */

// Clean inline SVG portrait headshot (zero external network dependencies, crisp at any scale)
export const DEMO_AVATAR_SVG =
  'data:image/svg+xml;utf8,' +
  encodeURIComponent(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#e2e8f0"/>
      <stop offset="100%" stop-color="#cbd5e1"/>
    </linearGradient>
    <linearGradient id="suit" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#1e293b"/>
      <stop offset="100%" stop-color="#0f172a"/>
    </linearGradient>
  </defs>
  <rect width="120" height="120" fill="url(#bg)"/>
  <path d="M18 120 C18 88, 38 78, 60 78 C82 78, 102 88, 102 120 Z" fill="url(#suit)"/>
  <path d="M47 78 L60 98 L73 78 Z" fill="#ffffff"/>
  <path d="M57 84 L60 99 L63 84 Z" fill="#2457d6"/>
  <rect x="52" y="65" width="16" height="16" rx="6" fill="#e2a886"/>
  <circle cx="60" cy="48" r="21" fill="#f1bfa0"/>
  <path d="M39 46 C39 28, 49 22, 61 22 C73 22, 81 30, 81 46 C77 35, 68 32, 60 33 C50 32, 43 36, 39 46 Z" fill="#1e293b"/>
  <circle cx="52" cy="48" r="2.2" fill="#1e293b"/>
  <circle cx="68" cy="48" r="2.2" fill="#1e293b"/>
  <path d="M54 57 Q60 62 66 57" fill="none" stroke="#9a5b44" stroke-width="2" stroke-linecap="round"/>
</svg>
`.trim())

const ROLE_PRESETS = {
  tech: {
    desiredRole: 'Senior Software Engineer',
    summary:
      'Results-driven Full Stack Engineer with 5+ years of experience designing scalable cloud microservices, high-performance React interfaces, and resilient PostgreSQL data pipelines.',
    skills: {
      languages: ['Java', 'Python', 'TypeScript', 'SQL'],
      frontend: ['React', 'Next.js', 'Tailwind CSS'],
      backend: ['Spring Boot', 'Node.js', 'REST APIs'],
      databases: ['PostgreSQL', 'MongoDB', 'Redis'],
      tools: ['Docker', 'AWS', 'Git', 'Kubernetes'],
      soft: ['System Design', 'Agile Leadership', 'Mentoring']
    },
    experience: [
      {
        id: 'demo-exp-1',
        type: 'fulltime',
        company: 'DualTechDiaries Cloud',
        role: 'Senior Software Engineer',
        location: 'Chennai, India',
        startDate: '2024',
        current: true,
        description:
          '• Architected Spring Boot & React platforms serving 120K+ active monthly users with 99.95% uptime.\n• Reduced API P95 latency by 42% through query optimization and Redis caching.'
      },
      {
        id: 'demo-exp-2',
        type: 'fulltime',
        company: 'Apex Digital Systems',
        role: 'Software Developer',
        location: 'Bengaluru, India',
        startDate: '2021',
        endDate: '2024',
        current: false,
        description:
          '• Built automated CI/CD deployment workflows and modular UI component libraries.\n• Collaborated across product and QA squads to ship 18+ enterprise releases.'
      }
    ]
  },
  executive: {
    desiredRole: 'Marketing & Growth Director',
    summary:
      'Strategic leader with 8+ years of experience driving brand positioning, revenue growth, and cross-functional team execution across enterprise SaaS and digital markets.',
    skills: {
      languages: ['Strategic Planning', 'P&L Management'],
      frontend: ['Brand Positioning', 'Campaign Strategy'],
      backend: ['Revenue Operations', 'Market Analytics'],
      databases: ['CRM Automation', 'HubSpot', 'Salesforce'],
      tools: ['Tableau', 'Google Analytics', 'Asana'],
      soft: ['Executive Leadership', 'Stakeholder Alignment', 'Public Relations']
    },
    experience: [
      {
        id: 'demo-exp-1',
        type: 'fulltime',
        company: 'Borcelle Studio',
        role: 'Marketing Director & Lead Strategist',
        location: 'Chennai, India',
        startDate: '2023',
        current: true,
        description:
          '• Directed comprehensive omnichannel marketing strategies aligned with enterprise revenue goals.\n• Led a 14-member cross-functional team, lifting qualified pipeline conversion by 38%.'
      },
      {
        id: 'demo-exp-2',
        type: 'fulltime',
        company: 'Fauget Enterprises',
        role: 'Senior Brand Manager',
        location: 'Mumbai, India',
        startDate: '2020',
        endDate: '2023',
        current: false,
        description:
          '• Managed annual marketing budgets of ₹2.5 Cr while optimizing ROI across paid and organic channels.\n• Conducted competitive market research to launch 4 flagship product lines.'
      }
    ]
  },
  creative: {
    desiredRole: 'Lead Product & Brand Designer',
    summary:
      'Creative Product Designer crafting intuitive digital experiences, cohesive design systems, and high-converting visual campaigns for web and mobile products.',
    skills: {
      languages: ['UI/UX Design', 'Design Systems'],
      frontend: ['Figma', 'Adobe XD', 'HTML/CSS', 'Framer'],
      backend: ['User Research', 'Prototyping'],
      databases: ['A/B Testing', 'Heatmaps'],
      tools: ['Photoshop', 'Illustrator', 'Webflow'],
      soft: ['Visual Storytelling', 'Creative Direction', 'Client Collaboration']
    },
    experience: [
      {
        id: 'demo-exp-1',
        type: 'fulltime',
        company: 'Studio Shodwe Creative',
        role: 'Senior Product Designer',
        location: 'Chennai, India',
        startDate: '2023',
        current: true,
        description:
          '• Redesigned core customer onboarding journeys, improving activation rate by 31%.\n• Established a unified multi-brand Figma design token system used by 25+ engineers.'
      },
      {
        id: 'demo-exp-2',
        type: 'fulltime',
        company: 'PixelCraft Agency',
        role: 'UI/UX Designer',
        location: 'Remote',
        startDate: '2021',
        endDate: '2023',
        current: false,
        description:
          '• Delivered responsive web interfaces, brand identity kits, and interactive prototypes.'
      }
    ]
  },
  academic: {
    desiredRole: 'Computer Science Graduate & Research Associate',
    summary:
      'Dedicated researcher and top-performing graduate focusing on applied machine learning, distributed software systems, and accessible educational technology.',
    skills: {
      languages: ['Python', 'Java', 'R', 'LaTeX'],
      frontend: ['React', 'Data Visualization'],
      backend: ['PyTorch', 'TensorFlow', 'Scikit-Learn'],
      databases: ['PostgreSQL', 'SQLite'],
      tools: ['Jupyter', 'Git', 'Docker'],
      soft: ['Technical Writing', 'Peer Review', 'Teaching Assistance']
    },
    experience: [
      {
        id: 'demo-exp-1',
        type: 'internship',
        company: 'IIT Madras Research Lab',
        role: 'Undergraduate Research Fellow',
        location: 'Chennai, India',
        startDate: '2025',
        current: true,
        description:
          '• Published peer-reviewed findings on lightweight NLP document indexing models.\n• Built automated evaluation pipelines cutting experiment turnaround by 45%.'
      },
      {
        id: 'demo-exp-2',
        type: 'internship',
        company: 'DualTechDiaries Innovation',
        role: 'Software Engineering Intern',
        location: 'Remote',
        startDate: '2024',
        endDate: '2025',
        current: false,
        description:
          '• Contributed accessible frontend modules and REST endpoints for production web tools.'
      }
    ]
  },
  ats: {
    desiredRole: 'Full Stack Software Developer',
    summary:
      'Detail-oriented Software Developer experienced in building clean, accessible web applications with React, Java Spring Boot, and relational cloud databases.',
    skills: {
      languages: ['Java', 'JavaScript', 'Python', 'SQL'],
      frontend: ['React', 'HTML5', 'CSS3'],
      backend: ['Spring Boot', 'Node.js', 'REST APIs'],
      databases: ['PostgreSQL', 'MySQL'],
      tools: ['Git', 'Docker', 'AWS', 'Maven'],
      soft: ['Problem Solving', 'Team Collaboration', 'Agile Delivery']
    },
    experience: [
      {
        id: 'demo-exp-1',
        type: 'fulltime',
        company: 'DualTechDiaries Solutions',
        role: 'Full Stack Developer',
        location: 'Chennai, India',
        startDate: '2024',
        current: true,
        description:
          '• Engineered modular React UI and Spring Boot JWT authentication for multi-tenant SaaS.\n• Optimized database schemas and automated cloud deployments on Render and Vercel.'
      },
      {
        id: 'demo-exp-2',
        type: 'internship',
        company: 'TechSpark Systems',
        role: 'Associate Software Engineer',
        location: 'Chennai, India',
        startDate: '2022',
        endDate: '2024',
        current: false,
        description:
          '• Maintained RESTful backend services and reduced build defects by 28%.'
      }
    ]
  }
}

function hasAnySkill(skills = {}) {
  return Object.values(skills).some(arr => Array.isArray(arr) && arr.length > 0)
}

function hasValidEntries(arr = [], key) {
  return Array.isArray(arr) && arr.some(item => item && item[key] && String(item[key]).trim())
}

/**
 * Returns a clean structural outline payload (topic titles only, no dummy body text)
 * when `useUserData` is false, or the user's real data when `useUserData` is true.
 */
export function getDemoResumeData(templateMeta = {}, userResumeData = null, useUserData = false) {
  const cat = templateMeta?.category || 'ats'
  const preset = ROLE_PRESETS[cat] || ROLE_PRESETS.ats

  if (!useUserData) {
    return {
      personal: {
        fullName: '\u00A0',
        email: '',
        phone: '',
        countryCode: '',
        location: '',
        photoUrl: DEMO_AVATAR_SVG,
        linkedin: '',
        github: '',
        portfolio: ''
      },
      career: {
        category: cat === 'academic' ? 'fresher' : 'experienced',
        desiredRole: '',
        objective: '\u00A0',
        summary: '\u00A0'
      },
      education: [{ id: 'out-edu', degree: '\u00A0', institution: '\u00A0' }],
      skills: {
        languages: ['\u00A0'],
        frontend: ['\u00A0'],
        backend: ['\u00A0'],
        databases: ['\u00A0'],
        tools: ['\u00A0'],
        soft: ['\u00A0']
      },
      experience: [{ id: 'out-exp', company: '\u00A0', role: '\u00A0' }],
      projects: [{ id: 'out-proj', title: '\u00A0' }],
      certifications: [{ id: 'out-cert', name: '\u00A0' }],
      achievements: [{ id: 'out-ach', title: '\u00A0' }],
      workshops: [{ id: 'out-work', name: '\u00A0' }],
      leadership: [{ id: 'out-lead', role: '\u00A0' }],
      languages: [{ id: 'out-lang', language: '\u00A0' }],
      interests: ['\u00A0'],
      volunteer: [{ id: 'out-vol', role: '\u00A0' }],
      settings: {
        ...(userResumeData?.settings || {}),
        template: templateMeta?.id || 'ats_professional',
        showPhoto: templateMeta?.isAts ? false : (userResumeData?.settings?.showPhoto ?? true),
        photoShape: userResumeData?.settings?.photoShape || 'circle',
        photoAlign: userResumeData?.settings?.photoAlign || 'auto',
        photoFocus: userResumeData?.settings?.photoFocus || 'center',
        hiddenSections: []
      }
    }
  }

  const baseDemo = {
    personal: {
      fullName: 'Sri Rajkumar',
      email: 'sri@example.com',
      phone: '98765 43210',
      countryCode: '+91',
      location: 'Chennai, Tamil Nadu',
      photoUrl: DEMO_AVATAR_SVG,
      linkedin: 'linkedin.com/in/sri',
      github: 'github.com/sri',
      portfolio: 'https://sri.dev'
    },
    career: {
      category: cat === 'academic' ? 'fresher' : 'experienced',
      desiredRole: preset.desiredRole,
      objective: preset.summary,
      summary: preset.summary
    },
    education: [
      {
        id: 'demo-edu-1',
        degree: cat === 'executive' ? 'Master of Business Administration' : 'B.E. / B.Tech',
        specialization: cat === 'executive' ? 'Marketing & Strategy' : 'Computer Science & Engineering',
        institution: 'Anna University College of Engineering',
        university: 'Anna University',
        startYear: '2020',
        gradYear: '2024',
        cgpa: '8.9 CGPA'
      },
      {
        id: 'demo-edu-2',
        degree: 'Higher Secondary Certificate',
        specialization: 'Mathematics & Computer Science',
        institution: 'National Model Academy',
        startYear: '2018',
        gradYear: '2020',
        cgpa: '94%'
      }
    ],
    skills: preset.skills,
    experience: preset.experience,
    projects: [
      {
        id: 'demo-proj-1',
        title: 'ResumeCraft SaaS Platform',
        tech: 'React, Spring Boot, PostgreSQL',
        link: 'github.com/sri/resumecraft',
        description:
          'Built a multi-template resume builder with live preview, interactive photo cropper, and A4 PDF export.'
      },
      {
        id: 'demo-proj-2',
        title: 'Analytics & Insights Hub',
        tech: 'TypeScript, Node.js, Charting',
        link: 'sri.dev/analytics',
        description:
          'Created real-time KPI dashboards tracking conversion funnels and user engagement metrics.'
      }
    ],
    certifications: [
      {
        id: 'demo-cert-1',
        name: 'AWS Certified Cloud Practitioner',
        issuer: 'Amazon Web Services',
        year: '2025'
      },
      {
        id: 'demo-cert-2',
        name: 'Oracle Certified Java SE Developer',
        issuer: 'Oracle',
        year: '2024'
      }
    ],
    achievements: [
      {
        id: 'demo-ach-1',
        title: '1st Place — National Innovation Hackathon 2025',
        year: '2025',
        description: 'Recognized for accessible developer tooling among 150+ teams.'
      }
    ],
    workshops: [],
    leadership: [
      {
        id: 'demo-lead-1',
        role: 'Technical Lead',
        org: 'Campus Developer Society',
        duration: '2023 – 2024',
        description: 'Mentored 60+ students in full-stack architecture and open-source sprints.'
      }
    ],
    languages: [
      { id: 'demo-lang-1', language: 'English', proficiency: 'Fluent' },
      { id: 'demo-lang-2', language: 'Tamil', proficiency: 'Native' }
    ],
    interests: ['Open Source', 'UI Architecture', 'Mentoring'],
    volunteer: [],
    settings: {
      ...(userResumeData?.settings || {}),
      template: templateMeta?.id || 'ats_professional',
      showPhoto: templateMeta?.isAts ? false : (userResumeData?.settings?.showPhoto ?? true),
      photoShape: userResumeData?.settings?.photoShape || 'circle',
      photoAlign: userResumeData?.settings?.photoAlign || 'auto',
      photoFocus: userResumeData?.settings?.photoFocus || 'center',
      hiddenSections: []
    }
  }

  if (!useUserData || !userResumeData) {
    return baseDemo
  }

  const uPersonal = userResumeData.personal || {}
  const uCareer = userResumeData.career || {}

  return {
    ...baseDemo,
    personal: {
      fullName: uPersonal.fullName?.trim() || baseDemo.personal.fullName,
      email: uPersonal.email?.trim() || baseDemo.personal.email,
      phone: uPersonal.phone?.trim() || baseDemo.personal.phone,
      countryCode: uPersonal.countryCode || baseDemo.personal.countryCode,
      location: uPersonal.location?.trim() || baseDemo.personal.location,
      photoUrl: uPersonal.photoUrl || baseDemo.personal.photoUrl,
      linkedin: uPersonal.linkedin?.trim() || baseDemo.personal.linkedin,
      github: uPersonal.github?.trim() || baseDemo.personal.github,
      portfolio: uPersonal.portfolio?.trim() || baseDemo.personal.portfolio
    },
    career: {
      ...baseDemo.career,
      category: uCareer.category || baseDemo.career.category,
      desiredRole: uCareer.desiredRole?.trim() || baseDemo.career.desiredRole,
      objective: uCareer.objective?.trim() || baseDemo.career.objective,
      summary: uCareer.summary?.trim() || baseDemo.career.summary
    },
    education: hasValidEntries(userResumeData.education, 'degree') || hasValidEntries(userResumeData.education, 'institution')
      ? userResumeData.education
      : baseDemo.education,
    skills: hasAnySkill(userResumeData.skills) ? userResumeData.skills : baseDemo.skills,
    experience: hasValidEntries(userResumeData.experience, 'company') || hasValidEntries(userResumeData.experience, 'role')
      ? userResumeData.experience
      : baseDemo.experience,
    projects: hasValidEntries(userResumeData.projects, 'title') ? userResumeData.projects : baseDemo.projects,
    certifications: hasValidEntries(userResumeData.certifications, 'name') ? userResumeData.certifications : baseDemo.certifications,
    achievements: hasValidEntries(userResumeData.achievements, 'title') ? userResumeData.achievements : baseDemo.achievements,
    languages: hasValidEntries(userResumeData.languages, 'language') ? userResumeData.languages : baseDemo.languages,
    interests: Array.isArray(userResumeData.interests) && userResumeData.interests.length > 0
      ? userResumeData.interests
      : baseDemo.interests
  }
}
