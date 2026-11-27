import { StrictMode, type ReactNode } from "react";
import { CosmicBackground } from "./CosmicBackground.tsx";
import { resume, type Period } from "./content/resume.ts";
import { icons } from "./icons.tsx";

/** Renders text between backticks as inline code. */
function withCode(text: string): ReactNode[] {
  const parts = text.split("`");
  // An unpaired backtick would turn the rest of the line into code; fail the
  // prerender instead.
  if (parts.length % 2 === 0) {
    throw new Error(`Unpaired backtick in: ${text}`);
  }
  return parts.map((part, i) =>
    i % 2 === 1 ? <code key={i}>{part}</code> : part,
  );
}

function PeriodText({ period }: { period: Period }) {
  return period.map((part) =>
    typeof part === "string" ? (
      part
    ) : (
      <time key={part.datetime} dateTime={part.datetime}>
        {part.text}
      </time>
    ),
  );
}

function App() {
  const { links, about, experience, education, contact } = resume;
  return (
    <>
      <CosmicBackground />
      <header>
        <div className="container">
          <h1 className="name">{resume.name}</h1>
          <p className="title">{resume.headline}</p>
          <nav className="contact-info" aria-label={links.label}>
            {links.items.map((link) => (
              <a
                key={link.href}
                href={link.href}
                target={link.external ? "_blank" : undefined}
                rel={link.external ? "noopener noreferrer" : undefined}
                aria-label={link.label}
              >
                {icons[link.icon]}
              </a>
            ))}
          </nav>
        </div>
      </header>

      <main className="container">
        <section id="about" aria-labelledby="about-heading">
          <h2 id="about-heading">{about.heading}</h2>
          <div className="about-card">
            {about.paragraphs.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
            <ul className="about-values">
              {about.values.map((value) => (
                <li key={value}>{value}</li>
              ))}
            </ul>
          </div>
        </section>

        <section id="experience" aria-labelledby="experience-heading">
          <h2 id="experience-heading">{experience.heading}</h2>
          {experience.roles.map((role) => (
            <article
              key={`${role.title} ${role.company}`}
              className="experience-item"
            >
              <header className="experience-header">
                <h3 className="job-title">{role.title}</h3>
                <p className="company">{role.company}</p>
                <p className="duration">
                  <PeriodText period={role.period} />
                </p>
              </header>
              <ul className="achievements">
                {role.achievements.map((achievement) => (
                  <li key={achievement}>{withCode(achievement)}</li>
                ))}
              </ul>
            </article>
          ))}
        </section>

        <section id="education" aria-labelledby="education-heading">
          <h2 id="education-heading">{education.heading}</h2>
          {education.degrees.map((degree) => (
            <article
              key={`${degree.school} ${degree.department}`}
              className="degree"
            >
              <h3 className="school">{degree.school}</h3>
              <p className="department">{degree.department}</p>
              {"program" in degree && (
                <p className="program">{degree.program}</p>
              )}
              <p className="year">
                <PeriodText period={degree.period} />
              </p>
            </article>
          ))}
        </section>

        <section className="contact-section" aria-labelledby="contact-heading">
          <h2 id="contact-heading">{contact.heading}</h2>
          <address>
            <a href={contact.href} className="contact-link">
              {contact.text}
            </a>
          </address>
        </section>
      </main>

      <footer>
        <div className="container">
          <small>{resume.footer}</small>
        </div>
      </footer>
    </>
  );
}

/**
 * The page as both entries render it: src/entry-server.tsx prerenders it at
 * build time and src/main.tsx hydrates it, so the two trees cannot differ.
 */
export function Root() {
  return (
    <StrictMode>
      <App />
    </StrictMode>
  );
}
