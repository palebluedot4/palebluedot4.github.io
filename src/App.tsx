export default function App() {
  return (
    <>
      <header>
        <div className="container">
          <h1 className="name">Bruce Yeh</h1>
          <p className="title">Backend Engineer</p>
          <nav
            className="contact-info"
            aria-label="Social media and contact links"
          >
            <a
              href="https://github.com/palebluedot4"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="GitHub profile"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 512 512"
                width="24"
                height="24"
                fill="currentColor"
                aria-hidden="true"
                focusable="false"
              >
                <path d="M173.9 397.4c0 2-2.3 3.6-5.2 3.6-3.3 .3-5.6-1.3-5.6-3.6 0-2 2.3-3.6 5.2-3.6 3-.3 5.6 1.3 5.6 3.6zm-31.1-4.5c-.7 2 1.3 4.3 4.3 4.9 2.6 1 5.6 0 6.2-2s-1.3-4.3-4.3-5.2c-2.6-.7-5.5 .3-6.2 2.3zm44.2-1.7c-2.9 .7-4.9 2.6-4.6 4.9 .3 2 2.9 3.3 5.9 2.6 2.9-.7 4.9-2.6 4.6-4.6-.3-1.9-3-3.2-5.9-2.9zM252.8 8c-138.7 0-244.8 105.3-244.8 244 0 110.9 69.8 205.8 169.5 239.2 12.8 2.3 17.3-5.6 17.3-12.1 0-6.2-.3-40.4-.3-61.4 0 0-70 15-84.7-29.8 0 0-11.4-29.1-27.8-36.6 0 0-22.9-15.7 1.6-15.4 0 0 24.9 2 38.6 25.8 21.9 38.6 58.6 27.5 72.9 20.9 2.3-16 8.8-27.1 16-33.7-55.9-6.2-112.3-14.3-112.3-110.5 0-27.5 7.6-41.3 23.6-58.9-2.6-6.5-11.1-33.3 2.6-67.9 20.9-6.5 69 27 69 27 20-5.6 41.5-8.5 62.8-8.5s42.8 2.9 62.8 8.5c0 0 48.1-33.6 69-27 13.7 34.7 5.2 61.4 2.6 67.9 16 17.7 25.8 31.5 25.8 58.9 0 96.5-58.9 104.2-114.8 110.5 9.2 7.9 17 22.9 17 46.4 0 33.7-.3 75.4-.3 83.6 0 6.5 4.6 14.4 17.3 12.1 100-33.2 167.8-128.1 167.8-239 0-138.7-112.5-244-251.2-244zM105.2 352.9c-1.3 1-1 3.3 .7 5.2 1.6 1.6 3.9 2.3 5.2 1 1.3-1 1-3.3-.7-5.2-1.6-1.6-3.9-2.3-5.2-1zm-10.8-8.1c-.7 1.3 .3 2.9 2.3 3.9 1.6 1 3.6 .7 4.3-.7 .7-1.3-.3-2.9-2.3-3.9-2-.6-3.6-.3-4.3 .7zm32.4 35.6c-1.6 1.3-1 4.3 1.3 6.2 2.3 2.3 5.2 2.6 6.5 1 1.3-1.3 .7-4.3-1.3-6.2-2.2-2.3-5.2-2.6-6.5-1zm-11.4-14.7c-1.6 1-1.6 3.6 0 5.9s4.3 3.3 5.6 2.3c1.6-1.3 1.6-3.9 0-6.2-1.4-2.3-4-3.3-5.6-2z" />
              </svg>
            </a>
            <a
              href="https://www.linkedin.com/in/palebluedot4/"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="LinkedIn profile"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 448 512"
                width="24"
                height="24"
                fill="currentColor"
                aria-hidden="true"
                focusable="false"
              >
                <path d="M416 32L31.9 32C14.3 32 0 46.5 0 64.3L0 447.7C0 465.5 14.3 480 31.9 480L416 480c17.6 0 32-14.5 32-32.3l0-383.4C448 46.5 433.6 32 416 32zM135.4 416l-66.4 0 0-213.8 66.5 0 0 213.8-.1 0zM102.2 96a38.5 38.5 0 1 1 0 77 38.5 38.5 0 1 1 0-77zM384.3 416l-66.4 0 0-104c0-24.8-.5-56.7-34.5-56.7-34.6 0-39.9 27-39.9 54.9l0 105.8-66.4 0 0-213.8 63.7 0 0 29.2 .9 0c8.9-16.8 30.6-34.5 62.9-34.5 67.2 0 79.7 44.3 79.7 101.9l0 117.2z" />
              </svg>
            </a>
            <a href="mailto:bruce14sparky@gmail.com" aria-label="Send an email">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 512 512"
                width="24"
                height="24"
                fill="currentColor"
                aria-hidden="true"
                focusable="false"
              >
                <path d="M48 64c-26.5 0-48 21.5-48 48 0 15.1 7.1 29.3 19.2 38.4l208 156c17.1 12.8 40.5 12.8 57.6 0l208-156c12.1-9.1 19.2-23.3 19.2-38.4 0-26.5-21.5-48-48-48L48 64zM0 196L0 384c0 35.3 28.7 64 64 64l384 0c35.3 0 64-28.7 64-64l0-188-198.4 148.8c-34.1 25.6-81.1 25.6-115.2 0L0 196z" />
              </svg>
            </a>
          </nav>
        </div>
      </header>

      <main className="container">
        <section id="about" aria-labelledby="about-heading">
          <h2 id="about-heading">About Me</h2>
          <div className="about-card">
            <p>
              A backend engineer who works across every layer a service runs on
              — the application, the data beneath it, and the infrastructure
              beneath that.
            </p>
            <p>
              I work primarily in the Go ecosystem, drawn to high-concurrency
              services and the database design that keeps them fast and correct.
              I don't stop at the code — I like owning what runs it too: the
              infrastructure, the deployment pipeline, and the reliability of
              what ships.
            </p>
            <p>
              I work from first principles, learn fast and deep, and hold my
              work to a high standard — reflecting constantly on how to do
              better. I'm meticulous and deliberate by nature, and I'm at my
              best turning messy, ambiguous problems into simple, reliable
              solutions.
            </p>
            <ul className="about-values">
              <li>🚀 Rapid Growth</li>
              <li>💎 Pursuit of Excellence</li>
              <li>🧬 First Principles</li>
              <li>🧩 Positive Synergy</li>
            </ul>
          </div>
        </section>

        <section id="experience" aria-labelledby="experience-heading">
          <h2 id="experience-heading">Work Experience</h2>
          <article className="experience-item">
            <header className="experience-header">
              <h3 className="job-title">Backend Engineer</h3>
              <p className="company">Spring Trees Technology</p>
              <p className="duration">
                <time dateTime="2024-06">June 2024</time> - Present
              </p>
            </header>
            <ul className="achievements">
              <li>
                Independently designed and built a new AWS ECS platform —
                modular, multi-environment, and fully defined as code with
                Terraform on cost-optimized auto-scaling ARM compute — and
                migrated the company's decade-old, manually-managed services
                onto it, cutting in-scope infrastructure cloud costs by over 75%
                (~$23K/yr), trimming response latency ~16% on average and ~18%
                at the p99 tail, and more than halving deploy time (30+ min →
                ~13.5 min) with automatic rollback and SIGTERM graceful shutdown
                for zero-downtime releases that drop no in-flight requests.
              </li>
              <li>
                As part of the backend team, helped develop and scale a
                high-traffic product serving 3.75M+ users (~1.3M MAU, ~450k DAU)
                — sustaining 5,000 RPS peaks at &lt;50ms through high-traffic
                campaign spikes.
              </li>
              <li>
                Cut a critical daily report from over 11 hours to ~14 minutes
                (~98%) by offloading heavy reporting workloads from the OLTP
                database (PostgreSQL) to an OLAP data warehouse (Amazon
                Redshift); and tuned day-to-day OLTP performance through
                execution-plan analysis, single- and composite-index design, and
                table partitioning, with transactional integrity (ACID,
                row-level locking) keeping critical business data consistent
                under concurrency.
              </li>
              <li>
                Eliminated a decade of accumulated vulnerability debt no one had
                owned — moving off a 10-year-old, untouched base image onto an
                always-latest ECS-optimized image pipeline that cleared 1,052
                CVEs (413 Critical/High) — and hardened access by replacing
                static AWS user keys (previously written into app config, hard
                to rotate or trace) with short-lived, role-based credentials
                (OIDC for CI, ECS task roles for workloads), purging PII from
                request logs, and gating merges on static security analysis and
                image scan-on-push.
              </li>
              <li>
                Built the platform's build-and-delivery pipeline end-to-end — a
                PR-gated GitOps workflow (path-filtered plans on only the
                changed stacks, manual plan-reviewed applies, scheduled drift
                detection keeping code the source of truth), validated by
                real-resource tests at two levels (Terratest for individual
                modules, a production-mirroring sandbox for full-stack
                load/stress testing), plus an advanced BuildKit image build
                (cross-compilation, registry-backed layer caching,
                multi-architecture x86/ARM) that shrank images ~45% and build
                time ~36%.
              </li>
              <li>
                Instrumented the platform with proactive CloudWatch/EventBridge
                alerting on capacity and launch failures (e.g. Spot-pool
                exhaustion) routed to on-call, and authored reusable Terraform
                modules that document why each compute and networking trade-off
                was made — so the whole team can operate and extend it, not just
                its author.
              </li>
              <li>
                As part of the backend team, helped develop and maintain the
                flagship product's Go backend — its main API service,
                back-office (CMS), and supporting microservices — and
                re-architected a business-critical, time-sensitive campaign data
                import into a streaming, progress-tracked pipeline that cut
                runtime ~55% (~14m40s → ~6m34s), kept memory bounded regardless
                of file size, and eliminated a race condition that could corrupt
                data under concurrent uploads.
              </li>
              <li>
                Designed resilient, concurrency-safe Redis client libraries with
                lock strategies matched to the workload — a lock-free{" "}
                <code>atomic.Pointer</code> version for zero-contention hot-path
                reads and a <code>sync.RWMutex</code> version — each with
                circuit breaking and self-healing reconnection to stay
                responsive during cache outages.
              </li>
            </ul>
          </article>
        </section>

        <section id="education" aria-labelledby="education-heading">
          <h2 id="education-heading">Education</h2>
          <article className="degree">
            <h3 className="school">
              M.S., National Taiwan University of Science and Technology
            </h3>
            <p className="department">
              Department of Civil and Construction Engineering
            </p>
            <p className="program">Project Intelligence & Management Lab</p>
            <p className="year">
              <time dateTime="2021-07">2021/07</time> -{" "}
              <time dateTime="2023-08">2023/08</time>
            </p>
          </article>
          <article className="degree">
            <h3 className="school">
              M.S., National Taiwan University of Science and Technology
            </h3>
            <p className="department">Department of Architecture</p>
            <p className="program">Real Estate Management Program</p>
            <p className="year">
              <time dateTime="2021-09">2021/09</time> -{" "}
              <time dateTime="2022-06">2022/06</time>
            </p>
          </article>
          <article className="degree">
            <h3 className="school">B.S., National Chiao Tung University</h3>
            <p className="department">Department of Civil Engineering</p>
            <p className="year">
              <time dateTime="2017-09">2017/09</time> -{" "}
              <time dateTime="2021-06">2021/06</time>
            </p>
          </article>
        </section>

        <section className="contact-section" aria-labelledby="contact-heading">
          <h2 id="contact-heading">Contact Me</h2>
          <address>
            <a href="mailto:bruce14sparky@gmail.com" className="contact-link">
              Get In Touch
            </a>
          </address>
        </section>
      </main>

      <footer>
        <div className="container">
          <small>&copy; 2025&ndash;2026 Bruce Yeh</small>
        </div>
      </footer>
    </>
  );
}
