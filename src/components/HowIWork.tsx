import { useRef } from "react";
import { resume, type Project } from "../content/resume.ts";
import { glyphs, icons } from "../icons.tsx";
import { newTab } from "../links.ts";
import { useClickArea } from "../pointer.ts";
import { breakAfterSlashes, withCode, withNames } from "../text.tsx";
import { Section } from "./Section.tsx";
import { Card } from "./primitives.tsx";

const { howIWork } = resume;

/**
 * A project as a purple panel: the label, the name and the description,
 * then the link as a gold pill centered under them.
 */
function ProjectPanel({ project, index }: { project: Project; index: number }) {
  const panel = useRef<HTMLElement>(null);
  const link = useRef<HTMLAnchorElement>(null);
  useClickArea(panel, link);
  const titleId = `project-${index}`;
  return (
    <Card
      ref={panel}
      tone="purple"
      as="section"
      className="project"
      aria-labelledby={titleId}
    >
      <div className="project-text">
        <p className="project-eyebrow">{howIWork.exampleLabel}</p>
        <h3 id={titleId} className="project-name">
          {project.name}
        </h3>
        <p className="project-desc">{withCode(project.description)}</p>
      </div>
      {/* Its text is the address, so print does not repeat it. */}
      <a
        ref={link}
        className="project-link shows-address"
        href={project.link.href}
        {...newTab}
      >
        {icons.github}
        <span>{breakAfterSlashes(project.link.text)}</span>
        {glyphs.arrow}
      </a>
    </Card>
  );
}

/**
 * One gold card: the paragraph, with the projects it names marked, over
 * each project as its worked example.
 */
export function HowIWork() {
  const { projects } = howIWork;
  return (
    <Section id="how-i-work" heading={howIWork.heading}>
      <Card tone="gold" className="outer how reveal">
        <p className="prose">
          {withNames(
            howIWork.text,
            projects.map((project) => project.name),
          )}
        </p>
        <div className="how-examples">
          {projects.map((project, i) => (
            <ProjectPanel key={project.name} project={project} index={i} />
          ))}
        </div>
      </Card>
    </Section>
  );
}
