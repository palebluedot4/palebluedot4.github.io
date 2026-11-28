import { resume, type Role } from "../content/resume.ts";
import { withCode } from "../text.tsx";
import { Section } from "./Section.tsx";
import { Card, Chips, PeriodText } from "./primitives.tsx";

const { experience } = resume;

/**
 * The positions as a centered stack, most recent first as the copy lists
 * them: the current title over its period, then, joined by a short rail,
 * each earlier one a step smaller and muted.
 */
function Positions({ role }: { role: Role }) {
  return (
    <ol className="positions" aria-label={experience.positionsLabel}>
      {role.positions.map((position, i) => (
        <li key={position.title} className={i === 0 ? "is-current" : undefined}>
          <span className="position">{position.title}</span>
          <span className="period">
            <PeriodText period={position.period} />
          </span>
        </li>
      ))}
    </ol>
  );
}

/** The product's scale, as chips with the figure set apart from its words. */
function Scale({ role }: { role: Role }) {
  return (
    <ul className="scale-chips" aria-label={experience.scaleLabel}>
      {role.scale.map((item) => (
        <li key={item.figure}>
          <span className="scale-figure">{item.figure}</span>{" "}
          <span className="scale-label">{item.label}</span>
        </li>
      ))}
    </ul>
  );
}

/**
 * Each employer as a gold card: the company, the positions and the scale,
 * centered, over a flat purple panel per area of the work.
 */
export function Experience() {
  return (
    <Section id="experience" heading={experience.heading}>
      {experience.roles.map((role, roleIndex) => (
        <Card
          key={role.company}
          tone="gold"
          className="outer reveal"
          aria-labelledby={`role-${roleIndex}`}
        >
          <header className="role-head">
            <h3 id={`role-${roleIndex}`} className="company">
              {role.company}
            </h3>
            <Positions role={role} />
            <Scale role={role} />
          </header>
          <div className="groups">
            {role.groups.map((group, groupIndex) => {
              const headingId = `role-${roleIndex}-group-${groupIndex}`;
              return (
                // A group with an id is a highlight's target, which focuses it.
                <Card
                  key={group.name}
                  tone="purple"
                  as="section"
                  id={group.id}
                  tabIndex={group.id ? -1 : undefined}
                  className="group"
                  aria-labelledby={headingId}
                >
                  <h4 id={headingId}>{group.name}</h4>
                  <ul className="group-items">
                    {group.items.map((item, i) => (
                      <li key={i}>{withCode(item)}</li>
                    ))}
                  </ul>
                  {group.stack && (
                    <Chips
                      items={group.stack}
                      label={experience.stackLabel}
                      className="group-stack"
                    />
                  )}
                </Card>
              );
            })}
          </div>
        </Card>
      ))}
    </Section>
  );
}
