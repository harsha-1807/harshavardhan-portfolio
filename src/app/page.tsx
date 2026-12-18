import { profile } from "@/data/profile";
import { Agent } from "@/components/agent/Agent";
import { Altimeter } from "@/components/skydive/Altimeter";
import { ClickEffects } from "@/components/skydive/ClickEffects";
import { SkyBackground } from "@/components/skydive/SkyBackground";

const sections = [
  { id: "about", label: "about" },
  { id: "experience", label: "experience" },
  { id: "projects", label: "projects" },
  { id: "skills", label: "skills" },
  { id: "contact", label: "contact" },
];

function SectionHeading({ index, title }: { index: number; title: string }) {
  return (
    <h2 className="mb-8 flex items-center gap-3 font-mono text-sm uppercase tracking-widest text-muted">
      <span className="text-accent">{String(index).padStart(2, "0")}</span>
      <span>/ {title}</span>
      <span className="h-px flex-1 bg-border" />
    </h2>
  );
}

function Tag({ children }: { children: React.ReactNode }) {
  return (
    <span className="rounded border border-border bg-surface px-2 py-0.5 font-mono text-xs text-muted">
      {children}
    </span>
  );
}

export default function Home() {
  return (
    <>
      <SkyBackground />
      <Altimeter />
      <ClickEffects />
      <Agent />
      <header className="sticky top-0 z-10 border-b border-border/60 bg-background/80 backdrop-blur">
        <nav className="mx-auto flex max-w-4xl items-center justify-between px-6 py-4 font-mono text-sm">
          <a href="#top" className="text-foreground hover:text-accent">
            ~/{profile.name.toLowerCase()}
          </a>
          <ul className="hidden gap-6 text-muted sm:flex">
            {sections.map((s) => (
              <li key={s.id}>
                <a href={`#${s.id}`} className="hover:text-accent">
                  {s.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </header>

      <main id="top" className="mx-auto w-full max-w-4xl flex-1 px-6">
        <section className="fade-up flex min-h-[80vh] flex-col justify-center py-20">
          <p className="mb-4 font-mono text-sm text-accent">$ whoami</p>
          <h1 className="text-5xl font-semibold tracking-tight sm:text-7xl">{profile.name}</h1>
          <p className="mt-4 text-xl text-foreground/75 sm:text-2xl">
            {profile.role} · {profile.location}
          </p>
          <p className="mt-6 max-w-xl text-lg">{profile.tagline}</p>
          <div className="mt-10 flex flex-wrap gap-3 font-mono text-sm">
            <a
              href="#projects"
              className="rounded border border-accent px-4 py-2 text-accent transition-colors hover:bg-accent hover:text-background"
            >
              view work
            </a>
            {profile.resumeUrl && (
              <a
                href={profile.resumeUrl}
                className="rounded border border-border px-4 py-2 transition-colors hover:border-foreground"
              >
                resume
              </a>
            )}
            <a
              href={`mailto:${profile.email}`}
              className="rounded border border-border px-4 py-2 transition-colors hover:border-foreground"
            >
              contact
            </a>
          </div>
        </section>

        <section id="about" className="scroll-mt-20 py-16">
          <SectionHeading index={1} title="about" />
          <div className="max-w-2xl space-y-4 text-lg leading-relaxed text-foreground/90">
            {profile.about.map((p) => (
              <p key={p}>{p}</p>
            ))}
          </div>
        </section>

        <section id="experience" className="scroll-mt-20 py-16">
          <SectionHeading index={2} title="experience" />
          <ol className="space-y-10 border-l border-border pl-6">
            {profile.experience.map((job) => (
              <li key={`${job.company}-${job.role}`} className="relative">
                <span className="absolute -left-[29px] top-2 h-2 w-2 rounded-full bg-accent" />
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <h3 className="text-lg font-medium">
                    {job.role} <span className="text-muted">@ {job.company}</span>
                  </h3>
                  <span className="font-mono text-xs text-muted">{job.period}</span>
                </div>
                <ul className="mt-3 list-disc space-y-1 pl-5 text-foreground/80 marker:text-muted">
                  {job.points.map((pt) => (
                    <li key={pt}>{pt}</li>
                  ))}
                </ul>
              </li>
            ))}
          </ol>
        </section>

        <section id="projects" className="scroll-mt-20 py-16">
          <SectionHeading index={3} title="projects" />
          <div className="grid gap-4 sm:grid-cols-2">
            {profile.projects.map((p) => (
              <article
                key={p.name}
                className="flex flex-col rounded-lg border border-border bg-surface p-5 transition-colors hover:border-accent/60"
              >
                <h3 className="text-lg font-medium">{p.name}</h3>
                <p className="mt-2 flex-1 text-foreground/80">{p.description}</p>
                <div className="mt-4 flex flex-wrap gap-2">
                  {p.stack.map((s) => (
                    <Tag key={s}>{s}</Tag>
                  ))}
                </div>
                {(p.repo || p.live) && (
                  <div className="mt-4 flex gap-4 font-mono text-sm">
                    {p.repo && (
                      <a href={p.repo} target="_blank" rel="noreferrer" className="text-accent hover:underline">
                        code ↗
                      </a>
                    )}
                    {p.live && (
                      <a href={p.live} target="_blank" rel="noreferrer" className="text-accent hover:underline">
                        live ↗
                      </a>
                    )}
                  </div>
                )}
              </article>
            ))}
          </div>
        </section>

        <section id="skills" className="scroll-mt-20 py-16">
          <SectionHeading index={4} title="skills" />
          <dl className="space-y-4">
            {profile.skills.map((g) => (
              <div key={g.group} className="grid gap-2 sm:grid-cols-[10rem_1fr]">
                <dt className="font-mono text-sm text-muted">{g.group}</dt>
                <dd className="flex flex-wrap gap-2">
                  {g.items.map((s) => (
                    <Tag key={s}>{s}</Tag>
                  ))}
                </dd>
              </div>
            ))}
          </dl>
          <div className="mt-12 space-y-2">
            {profile.education.map((e) => (
              <p key={e.school} className="text-foreground/80">
                {e.degree} · <span className="text-muted">{e.school}</span>{" "}
                <span className="font-mono text-xs text-muted">({e.period})</span>
              </p>
            ))}
          </div>
        </section>

        <section id="contact" className="scroll-mt-20 py-16">
          <SectionHeading index={5} title="contact" />
          <p className="max-w-xl text-lg text-foreground/90">
            Open to new roles and collaborations. The fastest way to reach me is email.
          </p>
          <a
            href={`mailto:${profile.email}`}
            className="mt-6 inline-block font-mono text-xl text-accent hover:underline"
          >
            {profile.email}
          </a>
          <ul className="mt-8 flex gap-6 font-mono text-sm text-muted">
            {profile.links.map((l) => (
              <li key={l.label}>
                <a href={l.href} target="_blank" rel="noreferrer" className="hover:text-accent">
                  {l.label} ↗
                </a>
              </li>
            ))}
          </ul>
        </section>
      </main>

      <footer className="border-t border-border py-8 text-center font-mono text-xs text-muted">
        built with next.js + tailwind · you landed safely
      </footer>
    </>
  );
}
