import { resume, type ProfileLink, type Resume } from "../content/resume.ts";
import { glyphs, icons } from "../icons.tsx";
import { goToSection } from "../scroll.ts";
import { topId } from "../sections.ts";
import { newTab } from "../links.ts";
import { Highlights } from "./Highlights.tsx";

function LinkPills() {
  // Typed as Resume, so the optional PDF link is visible to the check below
  // even while the copy does not set it.
  const { links }: Resume = resume;
  const items: ProfileLink[] = [...links.items];
  // Unset for now; the owner asked to keep this slot for a resume PDF.
  if (links.resumePdf) items.push(links.resumePdf);
  return (
    <ul className="hero-links" aria-label={links.label}>
      {items.map((link) => (
        <li key={link.href}>
          <a
            className="pill"
            href={link.href}
            {...(link.external ? newTab : undefined)}
          >
            {icons[link.icon]}
            <span>{link.text}</span>
          </a>
        </li>
      ))}
    </ul>
  );
}

/** The first screen: who, what, the links and the highlights. */
export function Hero() {
  return (
    <header className="hero" id={topId}>
      <div className="hero-inner">
        {/* Takes focus from code only, after the nav's name link. */}
        <h1 className="name" tabIndex={-1}>
          {resume.name}
        </h1>
        <p className="native-name" lang={resume.nativeName.lang}>
          {resume.nativeName.text}
        </p>
        <p className="headline">{resume.headline}</p>
        <ul className="focus" aria-label={resume.focus.label}>
          {resume.focus.items.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
        <p className="summary">{resume.summary}</p>
        <p className="location">
          {glyphs.location}
          {resume.location}
        </p>
        <LinkPills />
        <Highlights />
      </div>
      <a
        className="cue"
        href="#selected-work"
        onClick={(e) => {
          e.preventDefault();
          goToSection("selected-work");
        }}
      >
        <span className="visually-hidden">{resume.scrollCue}</span>
        <span className="cue-track" aria-hidden="true">
          <span className="cue-dot" />
        </span>
      </a>
    </header>
  );
}
