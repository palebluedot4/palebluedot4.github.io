import { resume, type Degree } from "../content/resume.ts";
import { staggerStyle } from "../motion.ts";
import { Section } from "./Section.tsx";
import { Card, PeriodText } from "./primitives.tsx";

/** The degrees grouped by school, each school where it first appears. */
const schools = resume.education.degrees.reduce<
  { school: string; degrees: Degree[] }[]
>((acc, degree) => {
  const found = acc.find((entry) => entry.school === degree.school);
  if (found) found.degrees.push(degree);
  else acc.push({ school: degree.school, degrees: [degree] });
  return acc;
}, []);

/**
 * A gold card per school, the school as its heading, and each degree a
 * purple panel in it: the degree and its note, then the period, beside them
 * or, on a phone, under them.
 */
export function Education() {
  return (
    <Section id="education" heading={resume.education.heading}>
      <div className="schools">
        {schools.map((school, i) => (
          <Card
            key={school.school}
            tone="gold"
            className="school-card reveal"
            style={staggerStyle(i)}
            aria-labelledby={`school-${i}`}
          >
            <h3 id={`school-${i}`} className="school">
              {school.school}
            </h3>
            <ul className="entries">
              {school.degrees.map((degree) => (
                <Card
                  key={degree.degree}
                  tone="purple"
                  as="li"
                  className="entry"
                >
                  <div className="entry-text">
                    <p className="degree">{degree.degree}</p>
                    {degree.lab && <p className="lab">{degree.lab}</p>}
                  </div>
                  <p className="period">
                    <PeriodText period={degree.period} />
                  </p>
                </Card>
              ))}
            </ul>
          </Card>
        ))}
      </div>
    </Section>
  );
}
