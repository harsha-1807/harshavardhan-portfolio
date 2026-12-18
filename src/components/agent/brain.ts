// Scripted guide brain. Answers come only from profile data, so the agent
// never makes things up. Swap `answer` for an LLM call later if wanted.
import { profile } from "@/data/profile";

export type SectionId = "top" | "about" | "experience" | "projects" | "skills" | "contact";

export type Reply = { text: string; scrollTo?: SectionId; href?: string };

type Intent = { keywords: string[]; reply: () => Reply };

const firstName = profile.name.split(" ")[0];

const intents: Intent[] = [
  {
    keywords: ["resume", "cv", "pdf", "download"],
    reply: () => ({
      text: `Here's ${firstName}'s resume. Opens as a PDF.`,
      href: profile.resumeUrl,
    }),
  },
  {
    keywords: ["project", "built", "build", "portfolio", "demo", "work sample"],
    reply: () => ({
      text: `Projects: ${profile.projects
        .map((p) => `${p.name} (${p.stack.join(", ")})`)
        .join("; ")}. Diving to them now.`,
      scrollTo: "projects",
    }),
  },
  {
    keywords: ["experience", "worked", "work", "job", "company", "intern", "career"],
    reply: () => ({
      text: `${firstName} has worked at ${profile.experience
        .map((e) => `${e.company} as ${e.role} (${e.period})`)
        .join(", ")}.`,
      scrollTo: "experience",
    }),
  },
  {
    keywords: ["skill", "stack", "tech", "language", "framework", "tools", "know"],
    reply: () => ({
      text: `Main stack: ${profile.skills
        .slice(0, 4)
        .map((g) => `${g.group}: ${g.items.slice(0, 4).join(", ")}`)
        .join(". ")}.`,
      scrollTo: "skills",
    }),
  },
  {
    keywords: ["contact", "reach", "email", "hire", "mail", "linkedin", "github", "talk"],
    reply: () => ({
      text: `Email ${profile.email}, or find ${firstName} on ${profile.links
        .map((l) => l.label)
        .join(" and ")}. Landing at contact.`,
      scrollTo: "contact",
    }),
  },
  {
    keywords: ["about", "who", "yourself", "background", "education", "study", "college"],
    reply: () => ({
      text: `${profile.about[0]} Studying ${profile.education[0].degree} at ${profile.education[0].school}.`,
      scrollTo: "about",
    }),
  },
  {
    keywords: ["hi", "hello", "hey", "yo", "top", "start", "jump"],
    reply: () => ({
      text: `Hey! I'm ${firstName}'s guide. We're at 12,000 ft. Ask about projects, experience, skills or contact.`,
      scrollTo: "top",
    }),
  },
];

const FALLBACK: Reply = {
  text: "Not sure about that one. Try asking about projects, experience, skills, the resume, or how to get in touch.",
};

export function answer(query: string): Reply {
  const words = query.toLowerCase().match(/[a-z]+/g) ?? [];
  if (words.length === 0) return FALLBACK;
  const text = words.join(" ");
  for (const intent of intents) {
    const hit = intent.keywords.some((k) =>
      k.includes(" ")
        ? text.includes(k)
        : // short keywords ("hi", "yo", "cv") must be whole words; longer ones also match plurals/-ing
          words.some((w) => w === k || (k.length >= 4 && w.startsWith(k))),
    );
    if (hit) return intent.reply();
  }
  return FALLBACK;
}

const chips: Record<SectionId, string[]> = {
  top: ["Who are you?", "Show projects", "Download resume"],
  about: ["Where have you worked?", "What's your stack?", "Show projects"],
  experience: ["Show projects", "What's your stack?", "Download resume"],
  projects: ["What's your stack?", "Where have you worked?", "How do I reach you?"],
  skills: ["Show projects", "Download resume", "How do I reach you?"],
  contact: ["Download resume", "Show projects", "Back to the top"],
};

export function suggestionsFor(section: SectionId): string[] {
  return chips[section];
}
