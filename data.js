// ─────────────────────────────────────────────────────────────
//  Edit this file to fill in your resume. Everything on the page
//  is generated from this object — you don't need to touch the HTML.
//  Any section you leave empty ([]) is hidden automatically.
// ─────────────────────────────────────────────────────────────

const RESUME = {
  name: "Dragan Maric",
  role: "Embedded Software Developer",
  location: "London, Ontario",
  email: "maric.dragan14@gmail.com",
  // Optional: path to a photo, e.g. "assets/me.jpg". Leave "" to show initials.
  avatar: "",
  // One or two sentences shown in the hero.
  tagline:
    "Embedded software developer at ZTR Control Systems, building locomotive communications systems in C++. Nearly a decade of embedded Linux and railway communications experience, from board support packages to the network protocols trains talk over.",
  // Optional: path to a PDF copy of your resume, e.g. "assets/resume.pdf".
  resumePdf: "assets/Dragan_Maric_Resume.pdf",

  // Add e.g. { label: "LinkedIn", url: "https://www.linkedin.com/in/..." }
  links: [
    { label: "GitHub", url: "https://github.com/draganmaric" },
  ],

  about: [
    "I've spent nearly a decade writing software for embedded systems, mostly C applications on embedded Linux platforms that handle railway network communications.",
    "My work covers the whole stack: Buildroot-based board support packages, Linux system and kernel configuration, hardware/software integration, and implementing and troubleshooting railway protocols like TRDP, IPT and EMP alongside custom application-layer protocols. I've also worked in bare-metal environments, integrated Linux device drivers, analysed system performance and built automated test infrastructure.",
    "As a technical lead at Bach-Simpson (Wabtec), I turned customer requirements into designs and plans, ran several projects at once, and mentored the developers I worked with. In November 2026 I joined ZTR Control Systems as an embedded software developer, working on C++ locomotive communications systems that implement AAR Class 1, 2 and 3 messaging over serial and Ethernet.",
  ],

  // Most recent first. Use "Present" for a current role.
  // highlights can be a plain list of strings, or grouped: [{ title, items: [...] }]
  experience: [
    {
      company: "ZTR Control Systems",
      url: "",
      role: "Embedded Software Developer",
      start: "Nov 2026",
      end: "Present",
      location: "London, Ontario",
      summary:
        "Developing C++ locomotive communications systems for embedded platforms, implementing AAR Class 1, 2 and 3 messaging over serial and Ethernet.",
      highlights: [],
      tech: ["C++", "Embedded Linux", "AAR Class 1/2/3 messaging", "Serial", "Ethernet", "Wireshark", "Python", "Docker", "GitLab CI/CD"],
    },
    {
      company: "Bach-Simpson (Wabtec)",
      url: "",
      role: "Embedded Software Developer / Technical Lead",
      start: "2018",
      end: "2026",
      location: "London, Ontario",
      summary:
        "Software for railway Event Recorder systems running on embedded Linux single-board computers.",
      highlights: [
        "Designed, developed, and maintained C applications on embedded Linux single-board computers for railway Event Recorder systems, across Linux-based and bare-metal environments.",
        "Maintained and extended Buildroot/BusyBox board support packages, configuring kernels, system services (DHCP, NTP, syslog), and packages to meet project-specific hardware requirements.",
        "Supported hardware/software integration for custom boards and SPI-connected peripherals, including limited work with Linux device drivers.",
        "Evaluated platform feasibility through baseline performance analysis, including CPU utilization measurements.",
        "Implemented and troubleshot TCP/UDP Ethernet communications and railway protocols (TRDP, IPT, EMP, and custom protocols), using Wireshark and custom dissectors to verify implementations and diagnose field failures.",
        "Performed root-cause analysis of production and field issues across application, operating system, and network boundaries, working with production teams and customers to deliver corrective releases.",
        "Designed Python/Docker integration-test infrastructure that simulates train subsystems and network signals to validate Event Recorder behavior.",
        "Led three concurrent Event Recorder projects, turning customer requirements into technical designs, estimates, plans, and validation activities; mentored junior developers on software design and implementation.",
      ],
      tech: ["C", "Embedded Linux", "Buildroot", "BusyBox", "TRDP", "IPT", "EMP", "Wireshark", "Python", "Docker", "GitLab CI/CD"],
    },
  ],

  // Highlights from your work, drawn from your resume. Add url / repo links if you have any to share.
  projects: [
    {
      name: "snap7-sim: Siemens S7 PLC simulator",
      description:
        "A configurable Siemens S7 PLC server built on Snap7. It serves data blocks defined in JSON, which S7 clients, HMIs and SCADA tools read and write over ISO-on-TCP, so they can be developed without real PLC hardware.",
      tech: ["C++", "CMake", "Snap7", "S7 / ISO-on-TCP", "JSON"],
      url: "",
      repo: "https://github.com/draganmaric/snap-se7en-srv",
    },
    {
      name: "Railway Event Recorder software",
      description:
        "C applications on embedded Linux single-board computers that record train events. Led three concurrent Event Recorder projects.",
      tech: ["C", "Embedded Linux"],
      url: "",
      repo: "",
    },
    {
      name: "Train-subsystem integration test rig",
      description:
        "Python/Docker test infrastructure that simulates train subsystems and network signals to validate Event Recorder behavior automatically.",
      tech: ["Python", "Docker", "GitLab CI/CD"],
      url: "",
      repo: "",
    },
    {
      name: "Railway protocol tooling",
      description:
        "Implementations of TRDP, IPT, EMP and custom protocols, with Wireshark dissectors for verifying them and debugging failures in the field.",
      tech: ["C", "TRDP", "IPT", "EMP", "Wireshark"],
      url: "",
      repo: "",
    },
    {
      name: "Buildroot board support packages",
      description:
        "Reusable Buildroot/BusyBox packages, kernel configuration and system services (DHCP, NTP, syslog) tailored to each project's hardware.",
      tech: ["Buildroot", "BusyBox", "Linux kernel"],
      url: "",
      repo: "",
    },
  ],

  skills: [
    { group: "Languages", items: ["C", "C++", "C#", "Python", "Bash / Shell", "JavaScript"] },
    {
      group: "Embedded & Linux",
      items: ["Embedded Linux", "Buildroot", "BusyBox", "Linux system configuration", "Kernel configuration", "Hardware/software integration"],
    },
    {
      group: "Networking",
      items: ["TCP", "UDP", "Ethernet", "Serial", "Custom protocols", "AAR Class 1/2/3 messaging", "TRDP", "IPT", "EMP", "Wireshark", "Wireshark dissectors"],
    },
    {
      group: "Testing & DevOps",
      items: ["Python automation", "Docker", "GitLab CI/CD", "Git", "System simulation", "Automated integration testing"],
    },
    {
      group: "Tools & engineering",
      items: ["Visual Studio", "VS Code", "CMake", "Make", "GDB", "Software architecture", "Requirements", "Code reviews", "Mentoring", "Root-cause analysis"],
    },
  ],

  education: [
    {
      school: "Fanshawe College, London, Ontario",
      degree: "Computer Programmer Analyst Diploma",
      start: "2015",
      end: "2018",
      notes: "",
    },
    {
      school: "Fanshawe College, London, Ontario",
      degree: "Computer Systems Technician Diploma",
      start: "2012",
      end: "2014",
      notes: "",
    },
  ],

  // Optional. Add { name, issuer, year, url } entries, or leave [] to hide.
  certifications: [],
};
