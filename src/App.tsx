import { StrictMode, useEffect } from "react";
import { Education } from "./components/Education.tsx";
import { Experience } from "./components/Experience.tsx";
import { Hero } from "./components/Hero.tsx";
import { HowIWork } from "./components/HowIWork.tsx";
import { Section } from "./components/Section.tsx";
import { SectionNav } from "./components/SectionNav.tsx";
import { SelectedWork } from "./components/SelectedWork.tsx";
import { resume } from "./content/resume.ts";
import { usePointerLight } from "./pointer.ts";
import { Starfield } from "./Starfield.tsx";

function App() {
  usePointerLight();

  // Marks the page once hydration has committed. The browser tests wait for
  // it before checking that hydration logged no error.
  useEffect(() => {
    document.documentElement.dataset.hydrated = "";
  }, []);

  const { contact } = resume;
  return (
    <>
      <Starfield />
      <Hero />
      <SectionNav />
      <main className="main">
        <SelectedWork />
        <Experience />
        <HowIWork />
        <Education />
        <Section id="contact" heading={contact.heading} className="contact">
          <p className="reveal">
            <a className="mailto" href={contact.href}>
              {contact.text}
            </a>
          </p>
        </Section>
      </main>
      <footer className="footer">{resume.footer}</footer>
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
