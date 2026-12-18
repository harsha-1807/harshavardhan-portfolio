// All site content lives here. Source: public/Harshavardhan_SR_SDE_Resume.pdf

export type Link = { label: string; href: string };

export type Experience = {
  role: string;
  company: string;
  period: string;
  location?: string;
  points: string[];
};

export type Project = {
  name: string;
  description: string;
  stack: string[];
  repo?: string;
  live?: string;
};

export type SkillGroup = { group: string; items: string[] };

export const profile = {
  name: "Harshavardhan S R",
  role: "Software Development Engineer",
  location: "Trichy, Tamil Nadu",
  tagline: "I build backend services, cross-platform apps, and AI-integrated systems.",
  about: [
    "Software engineer with experience across backend services, cross-platform apps, and AI-integrated systems in Python, TypeScript, Scala, and Dart.",
    "I've shipped production features on a Flutter and Next.js team management platform (100+ PRs), built an AI lead enrichment platform on Zoho CRM that cut manual research time by 70%, and refactored 2,000+ lines of Scala at Morgan Stanley.",
    "Strong in REST API design, data modeling, authentication, and debugging data pipelines end to end.",
  ],
  email: "harshaemail2020@gmail.com",
  resumeUrl: "/Harshavardhan_SR_SDE_Resume.pdf",
  links: [
    { label: "GitHub", href: "https://github.com/harsha-1807" },
    { label: "LinkedIn", href: "https://www.linkedin.com/in/harshavardhansr" },
  ] as Link[],

  experience: [
    {
      role: "AI Fellow",
      company: "Bodhrik",
      period: "Aug 2026 – Present",
      points: [
        "Shipped 5+ features and stability fixes across Flutter and Next.js apps; raised 100+ PRs.",
        "Managed the AI pipeline across a 5-repo backend with Service Bus and workers for video analysis and reports.",
        "Built a Flutter teacher resource library and video upload system used by 100+ teachers, with 2k+ videos uploaded.",
      ],
    },
    {
      role: "AI Developer Intern",
      company: "Spikra Pvt Ltd",
      period: "Aug 2025 – Jun 2026",
      points: [
        "Architected an AI-driven lead enrichment platform integrated with Zoho CRM, reducing manual research time by 70%.",
        "Improved the RAG-based enrichment pipeline using Python, Gemini API, and SearXNG, raising lead accuracy by 50%.",
        "Engineered AI lead scoring and hallucination mitigation using source grounding and prompt validation for reliable outputs.",
      ],
    },
    {
      role: "Technology Apprentice",
      company: "Morgan Stanley",
      period: "Aug 2024 – Jan 2025",
      points: [
        "Refactored 2,000+ lines of Scala for an enterprise application used by 100+ teams, improving maintainability.",
        "Improved backend workflows and automated reporting, increasing report readability by 25%.",
        "Reviewed 20+ pull requests in a 6-member Agile team, reducing review iterations by 25%.",
      ],
    },
  ] as Experience[],

  projects: [
    {
      name: "BRD Agent",
      description:
        "AI-powered business requirements discovery. Automates client interviews with Anthropic LLMs and has generated 30+ structured BRDs, with requirement coverage tracking and PDF export.",
      stack: ["Next.js", "Anthropic API", "Firebase"],
      repo: "https://github.com/harsha-1807/Brd_agent",
      live: "https://brd-chatbot.vercel.app",
    },
    {
      name: "AssistBot AI",
      description:
        "No-code chatbot builder that lets non-technical users deploy a chatbot in under 5 minutes. Used by 30+ users, cutting setup time by 60% with 92% user satisfaction.",
      stack: ["Next.js", "PostgreSQL", "JWT"],
      repo: "https://github.com/harsha-1807/AssistBot-AI-App",
      live: "https://assistbot-ai-app.vercel.app",
    },
  ] as Project[],

  skills: [
    { group: "Languages", items: ["Python", "TypeScript", "JavaScript", "Dart", "Java", "Scala", "SQL"] },
    {
      group: "Backend & APIs",
      items: ["Node.js", "Express.js", "FastAPI", "JWT / OAuth", "Prisma ORM", "Mongoose"],
    },
    { group: "Databases", items: ["PostgreSQL", "MongoDB", "NeonDB"] },
    { group: "Frontend", items: ["React.js", "Next.js", "Flutter", "Tailwind CSS", "shadcn/ui"] },
    {
      group: "Cloud & DevOps",
      items: ["Docker", "AWS", "Azure Service Bus", "Azure Blob Storage", "CI/CD", "Git", "Vercel"],
    },
    {
      group: "AI & Automation",
      items: ["RAG pipelines", "LangChain", "Gemini API", "Agentic workflows", "SearXNG", "Zoho CRM API"],
    },
  ] as SkillGroup[],

  education: [
    {
      degree: "B.Tech Computer Science and Engineering · CGPA 8.89 / 10",
      school: "Lovely Professional University, Punjab",
      period: "2023 – 2027",
    },
  ],
};
