// ============================================
// PORTFOLIO CONTENT — All data in one place
// ============================================

export interface Project {
  id: string;
  title: string;
  description: string;
  /** Result line shown as a label above the title, e.g. "Champion · IUT 12th ICT Fest 2026" */
  achievement?: string;
  /** True for real recognition (awards, selections, production use) — gets the accent label */
  highlight?: boolean;
  /** Round-by-round progression, for competition entries without screenshots */
  rounds?: { label: string; figure: string; detail: string }[];
  /** A quiet closing line under the description */
  note?: string;
  tech: string[];
  github?: string;
  live?: string;
}

export interface SkillCategory {
  label: string;
  skills: string[];
}

export interface Education {
  institution: string;
  degree: string;
  cgpa: string;
  location: string;
  graduation: string;
  coursework: string[];
}

// --- Profile ---
export const PROFILE = {
  name: "Shahriar Alam Patwary",
  tagline: "CSE at BUET · AI/ML, systems, embedded",
  statement:
    "Third-year CSE student at BUET. I build agentic AI tools, software that real organizations run on, and embedded prototypes.",
  email: "shahriar246d@gmail.com",
  github: "https://github.com/chikara9099",
  linkedin: "https://www.linkedin.com/in/shahriar-alam-patwary-9173b8211/",
  bio: "Third-year CSE undergraduate at BUET interested in AI/ML, systems, embedded systems, research, and technology-driven product development. Experienced in building software and hardware prototypes, developing systems used by real organizations, and working on technical projects in small teams. Interested in transforming research and experimentation into functional prototypes and real-world products.",
};

// --- Education ---
export const EDUCATION: Education = {
  institution: "Bangladesh University of Engineering and Technology (BUET)",
  degree: "B.Sc. in Computer Science and Engineering",
  cgpa: "3.97 / 4.00",
  location: "Dhaka, Bangladesh",
  graduation: "Expected July 2028",
  coursework: [
    "Data Structures & Algorithms",
    "Object-Oriented Programming",
    "Software Engineering",
    "Discrete Mathematics",
    "Calculus",
    "Linear Algebra",
    "Probability & Statistics",
    "Artificial Intelligence",
    "Operating Systems",
    "Compiler",
    "Computer Architecture",
    "Microcontrollers & Embedded Systems",
  ],
};

// --- Projects ---
export const PROJECTS: Project[] = [
  {
    id: "agrisense",
    title: "AgriSense",
    description:
      "Agentic AI platform for agricultural decision support built in a 3-member team. Workflows for crop recommendation, seasonal planning, and financial projections using LLMs, vector search, weather, SMS, voice, and payment services.",
    achievement: "Champion · IUT 12th ICT Fest 2026",
    highlight: true,
    tech: ["React", "Node.js", "Express", "Supabase", "LanceDB", "OpenAI", "Gemini", "Groq", "OpenRouter"],
    github: "https://github.com/rayhannn2003/Cive_Voders_AgriSense",
  },
  {
    id: "badhan",
    title: "BADHAN Report Management System",
    description:
      "Digital reporting platform currently used by 180+ BADHAN units nationwide. Built reporting workflows, role-based access, audit logging, bilingual interfaces, automated PDF generation, and deployment infrastructure.",
    achievement: "In production · 180+ units nationwide",
    highlight: true,
    tech: ["React", "Node.js", "Express", "PostgreSQL", "Docker", "Puppeteer"],
    live: "https://rms.badhan.org/",
  },
  {
    id: "robi-privacy",
    title: "Robi Data Privacy Avengers 2026",
    description:
      "With Team Cive Voders, we looked at how to protect customer data and handle privacy concerns as telecom services turn to AI. Our proposal covered responsible AI adoption, data governance, consent management and privacy compliance in the telecommunications industry. In both the solution pitch and the final we presented it to senior corporate and technical leadership at Robi, which sharpened how I explain complex privacy problems and their solutions to industry professionals.",
    achievement: "8th of 700+ teams nationally · Team Cive Voders",
    highlight: true,
    rounds: [
      { label: "Entered", figure: "700+", detail: "Teams nationwide" },
      { label: "Concept paper", figure: "Top 20", detail: "Round one" },
      { label: "Solution pitch", figure: "Top 10", detail: "At Robi's corporate office" },
      { label: "Final", figure: "8th", detail: "National ranking" },
    ],
    note: "I missed the prize-giving ceremony because it overlapped with semester finals. Exploring Robi's corporate office along the way made up for it.",
    tech: ["Responsible AI", "Data governance", "Consent management", "Privacy compliance"],
  },
  {
    id: "companion-buddy",
    title: "Desktop Companion Buddy",
    description:
      "Interactive desktop companion robot using ATmega32 with DC motors, servos, IR cliff detection, ultrasonic obstacle detection, and OLED display. Responsive movement and expressive eye animations via timers, PWM, interrupts, and embedded C.",
    achievement: "CSE 316 · Microcontroller & Microprocessor Sessional",
    tech: ["ATmega32", "AVR C", "PWM", "I2C", "OLED", "Sensors"],
    github: "https://github.com/Project-BOwOt/BOwOt",
  },
  {
    id: "dheu",
    title: "Dheu",
    description:
      "Project using SAR satellite data to observe ocean health. Advanced from local round to national level selection. Built a functional prototype under strict competition constraints.",
    achievement: "National selection · NASA Space Apps Challenge 2025",
    highlight: true,
    tech: ["FastAPI", "Gemini API", "React", "AI/ML"],
    github: "https://github.com/chikara9099/dheu-ocean-watch",
    live: "https://dheu.netlify.app/",
  },
];

// --- Availability status (shown in About and Contact) ---
// Keep this current — edit this one line when your status changes
export const AVAILABILITY = 'Open to internships and research for summer 2027';

// --- Technical Skills (4 groups) ---
export const SKILLS: SkillCategory[] = [
  {
    label: "Languages",
    skills: ["C", "C++", "Python", "Java", "JavaScript", "TypeScript", "Bash"],
  },
  {
    label: "AI / ML",
    skills: ["Machine Learning", "LLM APIs", "Agentic AI", "RAG", "Vector Search", "Computer Vision"],
  },
  {
    label: "Systems & Web",
    skills: ["Linux", "xv6", "Operating Systems", "ANTLR4", "Compiler Construction", "React", "Node.js", "Express", "PostgreSQL", "Supabase", "REST APIs"],
  },
  {
    label: "Embedded & Tools",
    skills: ["ATmega32", "AVR C", "Timers", "PWM", "ADC", "Interrupts", "UART", "I2C", "SPI", "Sensors & Actuators", "Git", "GitHub", "Docker", "VS Code", "WSL"],
  },
];

// --- Leadership ---
export const LEADERSHIP = {
  role: "Deputy Head of Media & Outreach Team",
  organization: "BUET Robotics Society",
  description:
    "Involved in organizing robotics competitions, workshops, technical programs, and student initiatives. Contributed to event planning, communications, partnerships, and coordination.",
};

// --- Research Interests ---
export const RESEARCH_INTERESTS: string[] = [
  "AI/ML",
  "AI Systems",
  "Multimodal & Agentic AI",
  "Systems Research",
  "Embedded Intelligence & Robotics",
  "Quantum Computing",
  "Technology Entrepreneurship",
];
