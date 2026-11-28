import { resume } from "./content/resume.ts";

/**
 * The page's sections in order, as the nav lists them and the scroll-spy
 * reads them. Each label is its section's heading.
 */
export const sections = [
  { id: "highlights", label: resume.highlights.heading },
  { id: "selected-work", label: resume.selectedWork.heading },
  { id: "experience", label: resume.experience.heading },
  { id: "how-i-work", label: resume.howIWork.heading },
  { id: "education", label: resume.education.heading },
  { id: "contact", label: resume.contact.heading },
] as const;

export type SectionId = (typeof sections)[number]["id"];

/** The hero's id, where the nav's name link leads. */
export const topId = "top";
