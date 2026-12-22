/**
 * Categorized programming, hardware, and industrial languages across Core and IT sectors
 * for interactive multi-select in the Technical Skills section.
 */
export const PROGRAMMING_LANGUAGE_SECTORS = [
  {
    id: 'both',
    label: '1. Both Core & IT Sectors',
    shortLabel: 'Core & IT',
    subtitle: 'These are the most versatile languages, bridging the gap between software engineering and hardware/physical systems.',
    groups: [
      {
        id: 'both-general',
        title: null,
        note: null,
        items: [
          {
            name: 'C',
            description: 'Operating systems, compilers, and databases (IT); microcontrollers, embedded firmware, and device drivers (Core).'
          },
          {
            name: 'C++',
            description: 'Game engines, web browsers, and high-frequency trading (IT); robotics, automotive software, aerospace systems, and real-time processing (Core).'
          },
          {
            name: 'Python',
            description: 'Web backends, AI/ML, and data analytics (IT); hardware testing automation, scientific computing, Raspberry Pi/IoT, and CAD/EDA tool scripting (Core).'
          },
          {
            name: 'Java',
            description: 'Enterprise web applications, Android apps, and big data (IT); industrial IoT gateways, smart meters, and embedded Linux systems (Core).'
          },
          {
            name: 'Rust',
            description: 'Cloud infrastructure, CLI tools, and WebAssembly (IT); safety-critical embedded systems, automotive, and aerospace firmware (Core).'
          },
          {
            name: 'C#',
            description: 'Enterprise software, web backends (.NET), and Unity game development (IT); industrial automation HMI interfaces and Windows-based hardware test benches (Core).'
          },
          {
            name: 'JavaScript / TypeScript',
            description: 'Full-stack web development (IT); IoT dashboards, Node.js edge devices, and Espruino microcontrollers (Core).'
          },
          {
            name: 'Go (Golang)',
            description: 'Cloud computing, microservices, and DevOps tools (IT); edge computing and IoT network infrastructure (Core).'
          },
          {
            name: 'Lua',
            description: 'Game scripting (Roblox, World of Warcraft) and web servers (IT); embedded systems via NodeMCU/ESP8266 (Core).'
          }
        ]
      }
    ]
  },
  {
    id: 'it',
    label: '2. IT Sector Programming Languages',
    shortLabel: 'IT Sector',
    subtitle: 'These languages focus on web/mobile applications, enterprise software, cloud architecture, and data management.',
    groups: [
      {
        id: 'it-web-app',
        title: 'Web & Application Development',
        note: null,
        items: [
          {
            name: 'PHP',
            description: 'Server-side web development (WordPress, Laravel).'
          },
          {
            name: 'Ruby',
            description: 'Web applications (Ruby on Rails).'
          },
          {
            name: 'Dart',
            description: 'Cross-platform mobile and web apps (Flutter).'
          },
          {
            name: 'Swift',
            description: 'iOS, macOS, and watchOS app development.'
          },
          {
            name: 'Kotlin',
            description: 'Modern Android app development and JVM backends.'
          },
          {
            name: 'Objective-C',
            description: 'Legacy Apple ecosystem development.'
          }
        ]
      },
      {
        id: 'it-data-db',
        title: 'Data Science, Analytics & Databases',
        note: null,
        items: [
          {
            name: 'SQL',
            description: 'Relational database querying (MySQL, PostgreSQL, Oracle, SQL Server).'
          },
          {
            name: 'PL/SQL & T-SQL',
            description: 'Procedural database extensions for Oracle and Microsoft SQL Server.'
          },
          {
            name: 'R',
            description: 'Statistical computing, bioinformatics, and data visualization.'
          },
          {
            name: 'Julia',
            description: 'High-performance numerical analysis and computational science.'
          },
          {
            name: 'Scala',
            description: 'Big data processing (Apache Spark) and functional JVM backends.'
          },
          {
            name: 'SAS',
            description: 'Enterprise statistical analysis and business intelligence.'
          }
        ]
      },
      {
        id: 'it-functional-legacy',
        title: 'Functional, Scripting & Legacy Enterprise',
        note: null,
        items: [
          {
            name: 'Bash / Shell',
            description: 'Linux/Unix server administration and DevOps automation.'
          },
          {
            name: 'PowerShell',
            description: 'Windows system administration and cloud automation.'
          },
          {
            name: 'Perl',
            description: 'Text processing, legacy web CGI, and system administration.'
          },
          {
            name: 'Haskell / Elixir / Erlang',
            description: 'Fault-tolerant telecom systems, distributed backends, and functional programming.'
          },
          {
            name: 'COBOL',
            description: 'Legacy banking, insurance, and mainframe systems.'
          },
          {
            name: 'ABAP',
            description: 'Enterprise resource planning (SAP systems).'
          }
        ]
      }
    ]
  },
  {
    id: 'core',
    label: '3. Core Sector Programming, Hardware & Industrial Languages',
    shortLabel: 'Core & Hardware',
    subtitle: 'The core sector (ECE, EEE, Mechanical, Aerospace, Chemical, Civil) relies on languages designed for hardware synthesis, real-time control, mathematics, and industrial machinery.',
    groups: [
      {
        id: 'core-embedded',
        title: 'Embedded Systems & Low-Level Hardware',
        note: null,
        items: [
          {
            name: 'Embedded C',
            description: 'Specialized dialect of C for bare-metal microcontrollers (ARM, AVR, PIC).'
          },
          {
            name: 'Assembly Language (x86, ARM, MIPS, RISC-V)',
            description: 'Direct processor instruction programming for ultra-tight memory/timing constraints.'
          },
          {
            name: 'MicroPython / CircuitPython',
            description: 'Lightweight Python implementations for microcontrollers.'
          },
          {
            name: 'Ada / SPARK',
            description: 'Ultra-reliable, safety-critical languages used in aviation, defense, railway systems, and space exploration.'
          }
        ]
      },
      {
        id: 'core-vlsi',
        title: 'VLSI, Chip Design & Digital Logic (HDLs)',
        note: 'Technically Hardware Description/Verification Languages rather than software languages.',
        items: [
          {
            name: 'Verilog',
            description: 'Digital circuit modeling and FPGA/ASIC design.'
          },
          {
            name: 'SystemVerilog',
            description: 'Hardware design and complex chip verification (UVM).'
          },
          {
            name: 'VHDL',
            description: 'Hardware description heavily used in defense, aerospace, and European semiconductor industries.'
          },
          {
            name: 'SystemC',
            description: 'C++ library for system-level hardware/software co-design.'
          },
          {
            name: 'TCL (Tool Command Language)',
            description: 'Standard scripting language for automating VLSI/EDA tools (Cadence, Synopsys) and ANSYS.'
          }
        ]
      },
      {
        id: 'core-control-sim',
        title: 'Control Systems, DSP & Scientific Simulation',
        note: null,
        items: [
          {
            name: 'MATLAB',
            description: 'Matrix math, signal processing (DSP), control systems, and image processing.'
          },
          {
            name: 'Simulink',
            description: 'Visual block-diagram environment for modeling dynamic and embedded systems.'
          },
          {
            name: 'LabVIEW (G Language)',
            description: 'Graphical programming for test, measurement, and laboratory instrumentation.'
          },
          {
            name: 'Fortran',
            description: 'High-performance physics simulations, computational fluid dynamics (CFD), and weather modeling.'
          },
          {
            name: 'Modelica',
            description: 'Object-oriented modeling of complex physical systems (mechanical, electrical, thermal).'
          }
        ]
      },
      {
        id: 'core-plc',
        title: 'Industrial Automation & PLC Programming (IEC 61131-3)',
        note: null,
        items: [
          {
            name: 'Ladder Logic (LD)',
            description: 'Graphical relay-logic programming for factory automation (Siemens, Allen-Bradley).'
          },
          {
            name: 'Structured Text (ST)',
            description: 'High-level, Pascal-like text language for complex PLC algorithms.'
          },
          {
            name: 'Function Block Diagram (FBD)',
            description: 'Graphical blocks for continuous process control.'
          },
          {
            name: 'Instruction List (IL) & Sequential Function Chart (SFC)',
            description: 'Low-level PLC instructions and state-machine sequencing.'
          }
        ]
      },
      {
        id: 'core-cad-cam',
        title: 'Manufacturing & CAD/CAM',
        note: null,
        items: [
          {
            name: 'G-Code / M-Code',
            description: 'Numerical control (CNC) programming for automated machining, 3D printing, and milling.'
          },
          {
            name: 'RAPID / KRL / Karel',
            description: 'Proprietary languages for programming industrial robotic arms (ABB, KUKA, FANUC).'
          }
        ]
      }
    ]
  }
]
