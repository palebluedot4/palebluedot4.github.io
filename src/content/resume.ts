// Every word of the page's body, and the only place it lives besides the
// <head> of index.html. Each display string is stored verbatim, dates
// included, and never derived in code, so a change to the copy shows up here
// and nowhere else. Text between backticks renders as inline code.

/** A date shown as written, with its machine-readable form. */
export interface Time {
  datetime: string;
  text: string;
}

/** Text and dates in the order they are shown, as in "June 2024 - Present". */
export type Period = readonly (string | Time)[];

export type Icon = "github" | "linkedin" | "email";

export interface ProfileLink {
  href: string;
  label: string;
  icon: Icon;
  /** Opens in a new tab. */
  external: boolean;
}

export interface Role {
  title: string;
  company: string;
  period: Period;
  achievements: readonly string[];
}

export interface Degree {
  school: string;
  department: string;
  program?: string;
  period: Period;
}

export interface Resume {
  name: string;
  headline: string;
  links: { label: string; items: readonly ProfileLink[] };
  about: {
    heading: string;
    paragraphs: readonly string[];
    values: readonly string[];
  };
  experience: { heading: string; roles: readonly Role[] };
  education: { heading: string; degrees: readonly Degree[] };
  contact: { heading: string; href: string; text: string };
  footer: string;
}

/** Where both email links lead: the header icon and the contact link. */
const emailHref = "mailto:bruce14sparky@gmail.com";

export const resume = {
  name: "Bruce Yeh",
  headline: "Backend Engineer",
  links: {
    label: "Social media and contact links",
    items: [
      {
        href: "https://github.com/palebluedot4",
        label: "GitHub profile",
        icon: "github",
        external: true,
      },
      {
        href: "https://www.linkedin.com/in/palebluedot4/",
        label: "LinkedIn profile",
        icon: "linkedin",
        external: true,
      },
      {
        href: emailHref,
        label: "Send an email",
        icon: "email",
        external: false,
      },
    ],
  },
  about: {
    heading: "About Me",
    paragraphs: [
      "A backend engineer who works across every layer a service runs on — the application, the data beneath it, and the infrastructure beneath that.",
      "I work primarily in the Go ecosystem, drawn to high-concurrency services and the database design that keeps them fast and correct. I don't stop at the code — I like owning what runs it too: the infrastructure, the deployment pipeline, and the reliability of what ships.",
      "I work from first principles, learn fast and deep, and hold my work to a high standard — reflecting constantly on how to do better. I'm meticulous and deliberate by nature, and I'm at my best turning messy, ambiguous problems into simple, reliable solutions.",
    ],
    values: [
      "🚀 Rapid Growth",
      "💎 Pursuit of Excellence",
      "🧬 First Principles",
      "🧩 Positive Synergy",
    ],
  },
  experience: {
    heading: "Work Experience",
    roles: [
      {
        title: "Backend Engineer",
        company: "Spring Trees Technology",
        period: [{ datetime: "2024-06", text: "June 2024" }, " - Present"],
        achievements: [
          "Independently designed and built a new AWS ECS platform — modular, multi-environment, and fully defined as code with Terraform on cost-optimized auto-scaling ARM compute — and migrated the company's decade-old, manually-managed services onto it, cutting in-scope infrastructure cloud costs by over 75% (~$23K/yr), trimming response latency ~16% on average and ~18% at the p99 tail, and more than halving deploy time (30+ min → ~13.5 min) with automatic rollback and SIGTERM graceful shutdown for zero-downtime releases that drop no in-flight requests.",
          "As part of the backend team, helped develop and scale a high-traffic product serving 3.75M+ users (~1.3M MAU, ~450k DAU) — sustaining 5,000 RPS peaks at <50ms through high-traffic campaign spikes.",
          "Cut a critical daily report from over 11 hours to ~14 minutes (~98%) by offloading heavy reporting workloads from the OLTP database (PostgreSQL) to an OLAP data warehouse (Amazon Redshift); and tuned day-to-day OLTP performance through execution-plan analysis, single- and composite-index design, and table partitioning, with transactional integrity (ACID, row-level locking) keeping critical business data consistent under concurrency.",
          "Eliminated a decade of accumulated vulnerability debt no one had owned — moving off a 10-year-old, untouched base image onto an always-latest ECS-optimized image pipeline that cleared 1,052 CVEs (413 Critical/High) — and hardened access by replacing static AWS user keys (previously written into app config, hard to rotate or trace) with short-lived, role-based credentials (OIDC for CI, ECS task roles for workloads), purging PII from request logs, and gating merges on static security analysis and image scan-on-push.",
          "Built the platform's build-and-delivery pipeline end-to-end — a PR-gated GitOps workflow (path-filtered plans on only the changed stacks, manual plan-reviewed applies, scheduled drift detection keeping code the source of truth), validated by real-resource tests at two levels (Terratest for individual modules, a production-mirroring sandbox for full-stack load/stress testing), plus an advanced BuildKit image build (cross-compilation, registry-backed layer caching, multi-architecture x86/ARM) that shrank images ~45% and build time ~36%.",
          "Instrumented the platform with proactive CloudWatch/EventBridge alerting on capacity and launch failures (e.g. Spot-pool exhaustion) routed to on-call, and authored reusable Terraform modules that document why each compute and networking trade-off was made — so the whole team can operate and extend it, not just its author.",
          "As part of the backend team, helped develop and maintain the flagship product's Go backend — its main API service, back-office (CMS), and supporting microservices — and re-architected a business-critical, time-sensitive campaign data import into a streaming, progress-tracked pipeline that cut runtime ~55% (~14m40s → ~6m34s), kept memory bounded regardless of file size, and eliminated a race condition that could corrupt data under concurrent uploads.",
          "Designed resilient, concurrency-safe Redis client libraries with lock strategies matched to the workload — a lock-free `atomic.Pointer` version for zero-contention hot-path reads and a `sync.RWMutex` version — each with circuit breaking and self-healing reconnection to stay responsive during cache outages.",
        ],
      },
    ],
  },
  education: {
    heading: "Education",
    degrees: [
      {
        school: "M.S., National Taiwan University of Science and Technology",
        department: "Department of Civil and Construction Engineering",
        program: "Project Intelligence & Management Lab",
        period: [
          { datetime: "2021-07", text: "2021/07" },
          " - ",
          { datetime: "2023-08", text: "2023/08" },
        ],
      },
      {
        school: "M.S., National Taiwan University of Science and Technology",
        department: "Department of Architecture",
        program: "Real Estate Management Program",
        period: [
          { datetime: "2021-09", text: "2021/09" },
          " - ",
          { datetime: "2022-06", text: "2022/06" },
        ],
      },
      {
        school: "B.S., National Chiao Tung University",
        department: "Department of Civil Engineering",
        period: [
          { datetime: "2017-09", text: "2017/09" },
          " - ",
          { datetime: "2021-06", text: "2021/06" },
        ],
      },
    ],
  },
  contact: {
    heading: "Contact Me",
    href: emailHref,
    text: "Get In Touch",
  },
  footer: "© 2025–2026 Bruce Yeh",
} as const satisfies Resume;
