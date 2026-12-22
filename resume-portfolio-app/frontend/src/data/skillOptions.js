import { PROGRAMMING_LANGUAGE_SECTORS } from './programmingLanguages.js'

/**
 * Curated selectable skill & topic option catalogs across all 6 Technical Skills categories,
 * covering both IT/Software and Core Engineering/Hardware/Industrial domains.
 */
export const SKILL_OPTION_CATALOGS = {
  languages: {
    heading: 'Quick Select by Sector',
    searchPlaceholder: 'Search language or use case (e.g. Python, VLSI, PLC, Android)…',
    sectors: PROGRAMMING_LANGUAGE_SECTORS
  },
  frontend: {
    heading: 'Select Frontend & UI Technologies',
    searchPlaceholder: 'Search frontend, UI, or embedded HMI options…',
    sectors: [
      {
        id: 'web-core',
        label: 'Core Web & Styling',
        shortLabel: 'Web & CSS',
        subtitle: 'Foundational web markup, styling systems, and responsive layout tools.',
        groups: [
          {
            id: 'fe-web',
            title: 'Markup & Styling',
            items: [
              { name: 'HTML5', description: 'Semantic web page structure and accessibility markup.' },
              { name: 'CSS3', description: 'Responsive Flexbox/Grid layouts, transitions, and styling.' },
              { name: 'Tailwind CSS', description: 'Utility-first CSS framework for rapid custom UI design.' },
              { name: 'Bootstrap', description: 'Responsive grid system and pre-built UI components.' },
              { name: 'SASS / SCSS', description: 'CSS preprocessor with variables, mixins, and modular styles.' }
            ]
          }
        ]
      },
      {
        id: 'js-frameworks',
        label: 'Frontend Frameworks & State',
        shortLabel: 'Frameworks',
        subtitle: 'Modern component libraries, SSR frameworks, and client-side state management.',
        groups: [
          {
            id: 'fe-fw',
            title: 'Libraries & State Management',
            items: [
              { name: 'React', description: 'Component-based UI library for interactive web applications.' },
              { name: 'Next.js', description: 'Full-stack React framework with SSR, routing, and optimization.' },
              { name: 'Angular', description: 'Enterprise TypeScript framework for structured single-page apps.' },
              { name: 'Vue.js', description: 'Progressive reactive JavaScript framework for web interfaces.' },
              { name: 'Svelte', description: 'Lightweight compiler-based reactive UI framework.' },
              { name: 'Redux / Zustand', description: 'Predictable global state management for complex React apps.' },
              { name: 'Material UI (MUI)', description: 'Enterprise React component suite based on Material Design.' }
            ]
          }
        ]
      },
      {
        id: 'cross-hmi',
        label: 'Mobile, Desktop & Core HMI',
        shortLabel: 'Mobile & HMI',
        subtitle: 'Cross-platform mobile apps and hardware/industrial operator displays.',
        groups: [
          {
            id: 'fe-hmi',
            title: 'Cross-Platform & Embedded Display',
            items: [
              { name: 'Flutter', description: 'Cross-platform UI framework for Android, iOS, web, and desktop.' },
              { name: 'React Native', description: 'Native iOS and Android interfaces built with React.' },
              { name: 'Qt / QML', description: 'C++ UI framework for desktop engineering tools and embedded displays.' },
              { name: 'HMI / SCADA Visualization', description: 'Operator panels and industrial control dashboards for Core systems.' }
            ]
          }
        ]
      }
    ]
  },
  backend: {
    heading: 'Select Backend, API & Protocol Technologies',
    searchPlaceholder: 'Search server frameworks, APIs, microservices, or IoT protocols…',
    sectors: [
      {
        id: 'be-frameworks',
        label: 'Server Frameworks & Runtimes',
        shortLabel: 'Frameworks',
        subtitle: 'Backend web and enterprise application frameworks.',
        groups: [
          {
            id: 'be-fw',
            title: 'Enterprise & Web Runtimes',
            items: [
              { name: 'Spring Boot', description: 'Enterprise Java framework for REST APIs, security, and microservices.' },
              { name: 'Hibernate / JPA', description: 'Java object-relational mapping (ORM) for SQL persistence.' },
              { name: 'Node.js', description: 'Asynchronous JavaScript runtime for scalable network servers.' },
              { name: 'Express.js', description: 'Minimalist web and REST API framework for Node.js.' },
              { name: 'Django', description: 'High-level Python web framework with built-in ORM and admin.' },
              { name: 'Flask', description: 'Lightweight Python web micro-framework for APIs and ML services.' },
              { name: 'FastAPI', description: 'High-performance async Python API framework with automatic OpenAPI docs.' },
              { name: '.NET / ASP.NET Core', description: 'Cross-platform C# framework for enterprise web APIs and services.' },
              { name: 'Laravel', description: 'Structured PHP MVC framework for server-side web apps.' },
              { name: 'Ruby on Rails', description: 'Full-stack Ruby framework emphasizing rapid convention-based APIs.' },
              { name: 'Gin / Fiber (Go)', description: 'High-throughput Go frameworks for microservices and APIs.' }
            ]
          }
        ]
      },
      {
        id: 'be-apis-core',
        label: 'APIs, Messaging & Core Industrial Protocols',
        shortLabel: 'APIs & IoT/Core',
        subtitle: 'Distributed communication, cloud messaging, and hardware/industrial telemetry.',
        groups: [
          {
            id: 'be-arch',
            title: 'APIs, Architecture & Industrial Protocols',
            items: [
              { name: 'RESTful APIs', description: 'Standard HTTP/JSON resource-oriented web service design.' },
              { name: 'GraphQL', description: 'Strongly typed query API layer for flexible client data fetching.' },
              { name: 'gRPC', description: 'High-speed Protocol Buffers RPC communication for microservices.' },
              { name: 'Microservices', description: 'Modular, independently deployable distributed backend services.' },
              { name: 'Apache Kafka', description: 'Distributed event streaming platform for real-time pipelines.' },
              { name: 'MQTT / CoAP (IoT)', description: 'Lightweight pub/sub and edge telemetry protocols for embedded devices.' },
              { name: 'OPC UA / Modbus', description: 'Standard industrial automation and PLC communication protocols (Core).' }
            ]
          }
        ]
      }
    ]
  },
  databases: {
    heading: 'Select Databases & Data Storage',
    searchPlaceholder: 'Search SQL, NoSQL, cache, or time-series IoT databases…',
    sectors: [
      {
        id: 'db-sql',
        label: 'Relational Databases (SQL)',
        shortLabel: 'SQL',
        subtitle: 'Structured ACID-compliant relational storage.',
        groups: [
          {
            id: 'db-rel',
            title: 'RDBMS Engines',
            items: [
              { name: 'MySQL', description: 'Popular open-source relational database for web and enterprise apps.' },
              { name: 'PostgreSQL', description: 'Advanced open-source RDBMS supporting JSONB, indexing, and extensions.' },
              { name: 'Oracle Database', description: 'Enterprise database platform widely used in banking and ERP.' },
              { name: 'Microsoft SQL Server', description: 'Enterprise SQL engine integrated with .NET and BI stacks.' },
              { name: 'SQLite', description: 'Embedded zero-config SQL engine for mobile, desktop, and IoT edge apps.' }
            ]
          }
        ]
      },
      {
        id: 'db-nosql-ts',
        label: 'NoSQL, Caching & IoT Time-Series',
        shortLabel: 'NoSQL & Time-Series',
        subtitle: 'Document stores, in-memory caches, cloud warehouses, and sensor telemetry.',
        groups: [
          {
            id: 'db-nosql',
            title: 'NoSQL, Warehousing & Edge Telemetry',
            items: [
              { name: 'MongoDB', description: 'Flexible JSON document NoSQL database for modern applications.' },
              { name: 'Redis', description: 'In-memory key-value store for caching, queues, and session state.' },
              { name: 'Firebase / Firestore', description: 'Real-time cloud NoSQL database for mobile and web apps.' },
              { name: 'DynamoDB', description: 'Serverless AWS key-value and document database.' },
              { name: 'Apache Cassandra', description: 'Distributed high-availability wide-column NoSQL database.' },
              { name: 'Elasticsearch', description: 'Distributed full-text search and observability log engine.' },
              { name: 'InfluxDB / TimescaleDB', description: 'Time-series databases for IoT sensors, telemetry, and Core monitoring.' },
              { name: 'Snowflake / BigQuery', description: 'Cloud data warehouses for large-scale analytics and BI.' }
            ]
          }
        ]
      }
    ]
  },
  tools: {
    heading: 'Select Tools, DevOps & Engineering Platforms',
    searchPlaceholder: 'Search Git, Docker, AWS, Vivado, SolidWorks, TIA Portal…',
    sectors: [
      {
        id: 'tools-it',
        label: 'Software, DevOps & Cloud Platforms (IT)',
        shortLabel: 'IT & Cloud',
        subtitle: 'Source control, containers, cloud providers, testing, and collaboration tools.',
        groups: [
          {
            id: 't-devops',
            title: 'DevOps, Cloud & Developer Workflow',
            items: [
              { name: 'Git', description: 'Distributed version control for tracking code changes.' },
              { name: 'GitHub', description: 'Code collaboration, pull requests, and CI/CD via GitHub Actions.' },
              { name: 'GitLab', description: 'Source control and integrated DevSecOps CI/CD pipelines.' },
              { name: 'Docker', description: 'Containerization for reproducible builds and deployments.' },
              { name: 'Kubernetes', description: 'Container orchestration, scaling, and service management.' },
              { name: 'AWS', description: 'Amazon Web Services cloud compute, S3 storage, and RDS.' },
              { name: 'Microsoft Azure', description: 'Enterprise cloud hosting, DevOps, and AI/data services.' },
              { name: 'Google Cloud (GCP)', description: 'Cloud Run, Compute Engine, and managed cloud tooling.' },
              { name: 'Jenkins / CI/CD', description: 'Automated testing, build, and continuous deployment pipelines.' },
              { name: 'Linux', description: 'Unix/Linux OS administration, bash tooling, and embedded hosts.' },
              { name: 'VS Code', description: 'Extensible multi-language IDE for software and embedded work.' },
              { name: 'Postman', description: 'REST/GraphQL API testing and collection automation.' },
              { name: 'Jira', description: 'Agile project planning, sprint boards, and issue tracking.' },
              { name: 'Figma', description: 'Collaborative UI/UX design and interactive prototyping.' }
            ]
          }
        ]
      },
      {
        id: 'tools-core',
        label: 'Core Hardware, EDA, CAD & Industrial Platforms',
        shortLabel: 'Core & Hardware',
        subtitle: 'Microcontroller IDEs, FPGA/VLSI EDA suites, PCB, CAD/FEA, and PLC platforms.',
        groups: [
          {
            id: 't-core-hw',
            title: 'Embedded, VLSI, CAD/CAE & Automation Suites',
            items: [
              { name: 'Arduino IDE / PlatformIO', description: 'Embedded C/C++ firmware tooling for AVR, ESP32, and ARM boards.' },
              { name: 'Raspberry Pi', description: 'Embedded Linux SBC prototyping, GPIO, and edge IoT.' },
              { name: 'STM32CubeIDE / Keil uVision', description: 'ARM Cortex-M firmware development and hardware debugging.' },
              { name: 'Vivado / Quartus', description: 'FPGA synthesis, place-and-route, and timing analysis tools.' },
              { name: 'Cadence / Synopsys EDA', description: 'ASIC/VLSI RTL simulation, synthesis, and chip layout tools.' },
              { name: 'Proteus / Multisim', description: 'Electronic circuit schematic simulation and microcontroller co-sim.' },
              { name: 'KiCad / Altium Designer', description: 'Schematic capture and multi-layer PCB layout engineering.' },
              { name: 'AutoCAD / SolidWorks', description: '2D engineering drafting and 3D parametric mechanical CAD.' },
              { name: 'ANSYS', description: 'Finite element analysis (FEA) and fluid simulation (CFD).' },
              { name: 'Siemens TIA Portal / Studio 5000', description: 'Industrial PLC ladder/ST programming and SCADA integration.' }
            ]
          }
        ]
      }
    ]
  },
  soft: {
    heading: 'Select Professional Soft Skills',
    searchPlaceholder: 'Search leadership, communication, teamwork, problem solving…',
    sectors: [
      {
        id: 'soft-comm',
        label: 'Communication & Collaboration',
        shortLabel: 'Communication',
        subtitle: 'Interpersonal, cross-team, and client communication strengths.',
        groups: [
          {
            id: 's-comm',
            title: 'Team & Stakeholder Skills',
            items: [
              { name: 'Communication', description: 'Clear verbal, written, and technical documentation clarity.' },
              { name: 'Team Collaboration', description: 'Working seamlessly across software, hardware, and product teams.' },
              { name: 'Active Listening', description: 'Accurately gathering requirements and incorporating feedback.' },
              { name: 'Presentation Skills', description: 'Delivering clear technical demos and stakeholder reviews.' },
              { name: 'Stakeholder Management', description: 'Aligning deliverables with user and organizational goals.' }
            ]
          }
        ]
      },
      {
        id: 'soft-exec',
        label: 'Leadership & Analytical Execution',
        shortLabel: 'Leadership & Execution',
        subtitle: 'Problem-solving, ownership, planning, and engineering discipline.',
        groups: [
          {
            id: 's-exec',
            title: 'Execution & Ownership',
            items: [
              { name: 'Leadership', description: 'Mentoring peers, coordinating deliverables, and driving outcomes.' },
              { name: 'Problem Solving', description: 'Root-cause debugging and pragmatic solutions under constraints.' },
              { name: 'Analytical Thinking', description: 'Decomposing complex algorithms, circuits, or workflows systematically.' },
              { name: 'Critical Thinking', description: 'Evaluating design trade-offs objectively with data.' },
              { name: 'Time Management', description: 'Prioritizing tasks effectively to meet deadlines.' },
              { name: 'Adaptability', description: 'Quickly learning new languages, tools, and evolving requirements.' },
              { name: 'Attention to Detail', description: 'Ensuring test coverage, safety tolerances, and specification accuracy.' },
              { name: 'Project Management', description: 'Coordinating milestones, risk mitigation, and end-to-end delivery.' },
              { name: 'Decision Making', description: 'Making timely, well-reasoned technical and operational choices.' },
              { name: 'Agile / Scrum Teamwork', description: 'Iterative sprint planning, stand-ups, and continuous improvement.' }
            ]
          }
        ]
      }
    ]
  }
}
