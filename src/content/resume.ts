// Every word of the page's body, and the only place it lives besides the
// <head> of index.html. Each display string is stored verbatim, dates
// included, and never derived in code, so a change to the copy shows up here
// and nowhere else. Text between backticks renders as inline code.

/** A date shown as written, with its machine-readable form. */
export interface Time {
  datetime: string;
  text: string;
}

/** Text and dates in the order they are shown, as in "Jun 2024 – Present". */
export type Period = readonly (string | Time)[];

export type Icon = "github" | "linkedin" | "email" | "document";

/** A link and its visible text. */
export interface Link {
  href: string;
  text: string;
}

export interface ProfileLink extends Link {
  icon: Icon;
  /** Opens in a new tab. */
  external: boolean;
}

/** One figure of the highlights row and what it measures. */
export interface Highlight {
  /** Its first number counts up when the row comes into view. */
  figure: string;
  label: string;
  /**
   * Where on the page the evidence for the figure is: `#` and the id of a
   * case study or of an experience group. Any other fails the prerender.
   */
  href: string;
}

/** One labeled part of a case study: a sentence, or a list of them. */
export interface Fact {
  /** Its part in the story, which the case study marks apart. */
  kind: "problem" | "action" | "result";
  term: string;
  detail: string | readonly string[];
  /** A qualifier on the whole fact, shown after it. */
  note?: string;
}

export interface CaseStudy {
  /** Its fragment id, so a link can point straight at it. */
  id: string;
  title: string;
  facts: readonly Fact[];
  /**
   * The phrase its card shows large, copied verbatim from one line of a
   * result fact; the card shows that whole line under it.
   */
  excerpt: string;
  stack: readonly string[];
}

/** A title held at one employer, for the dates shown. */
export interface Position {
  title: string;
  period: Period;
}

/** One figure of a product's scale and the words after it. */
export interface Scale {
  figure: string;
  label: string;
}

export interface Group {
  /** Its fragment id, where a link needs to point at it. */
  id?: string;
  name: string;
  items: readonly string[];
  /** The tools this group's work used, shown as tags. */
  stack?: readonly string[];
}

export interface Role {
  company: string;
  /** Most recent first. */
  positions: readonly Position[];
  /** The product's scale, shown as short separate figures. */
  scale: readonly Scale[];
  groups: readonly Group[];
}

export interface Project {
  name: string;
  description: string;
  link: Link;
}

export interface Degree {
  degree: string;
  school: string;
  period: Period;
  /** A line under the degree, such as the lab or department. */
  lab?: string;
}

export interface Resume {
  name: string;
  /** The name in Traditional Chinese, shown under the English one. */
  nativeName: { text: string; lang: string };
  headline: string;
  /** The domains under the headline, shown as separate items. */
  focus: { label: string; items: readonly string[] };
  summary: string;
  location: string;
  links: {
    label: string;
    items: readonly ProfileLink[];
    /**
     * The resume PDF. The link renders only when this is set, so the page
     * never points at a file that is not in dist/.
     */
    resumePdf?: ProfileLink;
  };
  /** The section links that stay at the top of the screen. */
  nav: { label: string };
  /** The link under the highlights, to the first section. */
  scrollCue: string;
  highlights: { heading: string; items: readonly Highlight[] };
  selectedWork: {
    heading: string;
    /** The button that opens a case study. */
    open: string;
    /** The button that closes an open case study. */
    close: string;
    stackLabel: string;
    items: readonly CaseStudy[];
  };
  experience: {
    heading: string;
    positionsLabel: string;
    scaleLabel: string;
    stackLabel: string;
    roles: readonly Role[];
  };
  howIWork: {
    heading: string;
    text: string;
    /** The label over each project the text cites as its example. */
    exampleLabel: string;
    projects: readonly Project[];
  };
  education: { heading: string; degrees: readonly Degree[] };
  contact: Link & { heading: string };
  footer: string;
}

/** Where both email links lead: the header link and the contact link. */
const emailHref = "mailto:bruce14sparky@gmail.com";

const pulsar = "https://github.com/palebluedot4/pulsar";

export const resume = {
  name: "Bruce Yeh",
  nativeName: { text: "葉芃承", lang: "zh-Hant" },
  headline: "Senior Backend Engineer",
  focus: { label: "Focus", items: ["Go", "Cloud platform & reliability"] },
  summary:
    "Backend engineer in Go who also built the cloud platform the services run on: from APIs and PostgreSQL tuning to Terraform, CI/CD and zero-downtime releases.",
  location: "Taipei, Taiwan",
  links: {
    label: "Social media and contact links",
    items: [
      {
        href: "https://github.com/palebluedot4",
        text: "GitHub",
        icon: "github",
        external: true,
      },
      {
        href: "https://www.linkedin.com/in/palebluedot4/",
        text: "LinkedIn",
        icon: "linkedin",
        external: true,
      },
      {
        href: emailHref,
        text: "Email",
        icon: "email",
        external: false,
      },
    ],
  },
  nav: { label: "Sections" },
  scrollCue: "Scroll to Selected work",
  highlights: {
    heading: "Highlights",
    items: [
      {
        figure: "over 75%",
        label: "in-scope infrastructure cost cut",
        href: "#platform",
      },
      {
        figure: "5,000+ RPS",
        label: "campaign peak at a 34 ms average response time",
        href: "#campaign-peaks",
      },
      {
        figure: "~55% faster",
        label: "time-critical bulk import",
        href: "#bulk-import",
      },
      {
        figure: "1,052 CVEs",
        label: "cleared by retiring a 10-year-old AMI",
        href: "#security",
      },
    ],
  },
  selectedWork: {
    heading: "Selected work",
    open: "Read the case study",
    close: "Close",
    stackLabel: "Stack",
    items: [
      {
        id: "platform",
        title: "Rebuilding a decade-old platform as code",
        facts: [
          {
            kind: "problem",
            term: "Problem",
            detail:
              "The company's services ran on manually managed infrastructure, about ten years old, with nobody owning it.",
          },
          {
            kind: "action",
            term: "What I did",
            detail:
              "Independently designed a new AWS ECS platform (ECS on EC2, Graviton ARM64, Spot plus On-Demand capacity providers) and migrated the services onto it.",
          },
          {
            kind: "action",
            term: "Decisions",
            detail: [
              "Brought the infrastructure under Terraform for the first time, importing live resources without disruption: ~50 stacks and 7 in-house modules across 3 environments.",
              "Every change is PR-gated: the reviewed plan is the one applied, using separate read-only and write OIDC roles.",
              "Replaced static AWS keys with OIDC for the Terraform CI and ECS task roles for workloads.",
              "Cut traffic over with a weighted canary (99/1 → 90/10 → 50/50 → 100) and zero downtime.",
            ],
          },
          {
            kind: "result",
            term: "Results",
            detail: [
              "In-scope infrastructure cost down by over 75% (~$23K/yr).",
              "Response latency down ~16% on average and ~18% at p99.",
              "Deploy time from 30+ min to ~13.5 min, with automatic rollback and graceful SIGTERM shutdown, so releases don't drop requests.",
            ],
          },
        ],
        excerpt: "over 75%",
        stack: [
          "Terraform",
          "AWS ECS/EC2",
          "Graviton",
          "Spot",
          "GitHub Actions",
          "Terratest",
        ],
      },
      {
        id: "campaign-peaks",
        title:
          "Campaign peaks: finding why latency spiked while CPU stayed low",
        facts: [
          {
            kind: "problem",
            term: "Problem",
            detail:
              "On the legacy fleet, each bimonthly campaign peak needed at least 80 `t3.medium` instances, and p99 latency in the busiest hour reached 565–742 ms while average CPU stayed under 8%.",
          },
          {
            kind: "action",
            term: "Diagnosis",
            detail:
              "Measured it at the peak. Latency rose 4–5× while CPU was at 10–15%, and the ENA `bw_in_allowance_exceeded` counters kept climbing (`ethtool`), so the burstable network was being throttled. Scale-out also lagged ~4–6 min: the target-tracking threshold (2,200 req/min per instance) sat well above the measured safe load of 1,200–1,600, and each new instance then waited 150 s for the load balancer's health check (5 checks × 30 s) before it received any traffic.",
          },
          {
            kind: "action",
            term: "What I did",
            detail:
              "The new ECS platform fixed the scaling lag: three overlapping scaling policies became per-task targets; a new instance's warm-up went from 180 s to 60 s, and it receives traffic after 20 s of health checks instead of 150 s. Measured: a new task takes traffic within 30 s when a host has room, and new hosts launch in ~2 min, several at once. For each campaign I designed and run a Surge Mode: a Terraform variable overlay that moves the fleet to 100% On-Demand compute-optimized Graviton (`c9g.medium`: no CPU credits, and over twice the baseline network bandwidth of `t3.medium`), pre-warms capacity, rolls instances with zero downtime (instance refresh at 100% min-healthy, managed draining, and a 100% task floor), and reverts the same day.",
          },
          {
            kind: "result",
            term: "Results",
            detail: [
              "At most 60 instances instead of at least 80, at ~25% lower EC2 cost per peak hour.",
              "15–23% more requests in the busiest hour, yet average latency 20–36% lower (54–67 → 43 ms) and p99 18–38% lower (565–742 → 462 ms).",
              "5,000+ RPS at the peak minute, at a 34 ms average.",
            ],
            note: "Compared with the legacy fleet, and credited to the new platform and Surge Mode together.",
          },
        ],
        excerpt: "~25% lower EC2 cost per peak hour",
        stack: ["Terraform", "EC2 Graviton", "Auto Scaling", "ECS"],
      },
      {
        id: "bulk-import",
        title: "A time-critical import, more than twice as fast",
        facts: [
          {
            kind: "problem",
            term: "Problem",
            detail:
              "Large official data releases have to be imported before the users waiting on them can see their results. The old chunked upload loaded each file into memory and keyed its temporary chunks by the client-supplied file name, so two uploads at once could overwrite each other: the release's tiers had to be imported one at a time, 14m40s in all.",
          },
          {
            kind: "action",
            term: "What I did",
            detail:
              "Rebuilt it as a streaming pipeline: Go iterators feed a bounded channel to a pool of 10 concurrent database workers that stops on the first error, so memory stays constant whatever the file size. Made it asynchronous, with status tracking and cancellation, and a Redis lock (`SETNX` per tier) so tiers import in parallel while the same tier can never run twice at once.",
          },
          {
            kind: "result",
            term: "Results",
            detail: [
              "All tiers now import at once: the whole release is done in ~6m34s, the time of the largest tier, instead of 14m40s one after another (~55% faster).",
              "Memory held constant whatever the file size.",
            ],
          },
        ],
        excerpt: "~55% faster",
        stack: [
          "Go",
          "goroutines & channels",
          "worker pool",
          "Redis",
          "PostgreSQL",
          "Cloudflare R2",
        ],
      },
    ],
  },
  experience: {
    heading: "Experience",
    positionsLabel: "Positions, most recent first",
    scaleLabel: "Scale",
    stackLabel: "Stack",
    roles: [
      {
        company: "Spring Trees Technology",
        positions: [
          {
            title: "Senior Backend Engineer",
            period: [{ datetime: "2026-06", text: "Jun 2026" }, " – Present"],
          },
          {
            title: "Backend Engineer",
            period: [
              { datetime: "2024-06", text: "Jun 2024" },
              " – ",
              { datetime: "2026-06", text: "Jun 2026" },
            ],
          },
        ],
        scale: [
          { figure: "3.6M", label: "users" },
          { figure: "~1.2M", label: "MAU" },
          { figure: "~480k", label: "DAU" },
          { figure: "5,000+", label: "RPS at campaign peaks" },
        ],
        groups: [
          {
            id: "backend",
            name: "Backend",
            items: [
              "Rebuilt the time-critical bulk import of large official data releases as a streaming pipeline (see Selected work).",
              "Cut a critical daily report from 11h 24m to 14m 22s (~98%) by moving its reads off the PostgreSQL primary onto the Amazon Redshift warehouse (fed by an existing ETL pipeline) and batching its writes; for two sibling reports, which also narrowed one's aggregation to a 7-day window, runtimes dropped from 23 min to 20 s and from 51 min to under 2 min.",
              "Built the main API's ES256 JWT/JWKS validation on my own and migrated it from a legacy token without forcing anyone to sign in again: both tokens were accepted side by side (JWT first, legacy as the fallback), and the legacy path was removed only after a forced app update and its 3-month maximum token lifetime.",
              "Co-designed table partitioning and indexing for high-growth tables, validated through execution-plan analysis.",
              "Co-develop the main API, the back-office CMS and 8 supporting services (Go, Python), including webhook integrations, batch jobs and async processing over SQS.",
              "Built and shipped a self-hosted NSFW image-moderation service (Python, FastAPI, PyTorch on CPU) that replaces per-image AWS Rekognition calls: a bounded inference pool with load shedding and deadlines, sized with k6 load tests, and a multi-arch release pipeline that smoke-tests the pushed image before deploying.",
            ],
            stack: [
              "Go",
              "PostgreSQL",
              "SQL",
              "Amazon Redshift",
              "Redis",
              "Cloudflare R2",
              "SQS",
              "Gin",
              "Beego",
              "GORM",
              "Python",
              "FastAPI",
              "JWT/JWKS",
              "PyTorch",
              "k6",
            ],
          },
          {
            id: "platform-reliability",
            name: "Platform & reliability",
            items: [
              "Independently designed and built the new AWS ECS platform in Terraform and migrated the services onto it (see Selected work).",
              "Designed and run the Surge Mode for campaign peaks (see Selected work).",
              "Built the infrastructure delivery pipeline: a PR-based Terraform workflow with path-filtered plans, where the reviewed plan is the one applied, plus weekly drift detection, and 26 Terratest tests against real AWS.",
              "Rebuilt the container images of 8 services on one Dockerfile template. Go cross-compiles natively, so the builder stage runs on the CI runner's own x86 (`FROM --platform=$BUILDPLATFORM`) and emits linux/arm64 binaries for Graviton through GOOS/GOARCH, with no QEMU emulation. Toolchains and base images are pinned, and the private-module token is passed as a BuildKit secret mount instead of a build argument, so the layer cache exported to ECR never holds it. CI runs on Spot instances that get replaced, so a cache on the runner's disk rarely survived; an ECR registry cache that exports every layer (`mode=max`) is now shared across runners. On the main API the image shrank ~45% and the build ~36%.",

              "Replaced SSH-to-EC2 deploys for 8 services with one Drone pipeline template (Jsonnet): buildx images pushed to per-environment ECR, a new ECS task definition rolled out, and success reported only once the service is stable. With health checks, SIGTERM graceful shutdown and the ECS deployment circuit breaker, a 30+ minute manual deploy became an automatic one that rolls back on failure (a deliberately broken image rolled back in ~4 min, with the old tasks serving throughout), ending the old process's repeated mistakes, such as a deploy that finished with the wrong version still running.",

              "Wrote a self-healing Lambda (EventBridge-driven, with a 5-minute sweep and a dead-letter queue) that reclaims empty instances stuck in scale-in within minutes: left alone they waited up to an hour in `Terminating:Wait`, or indefinitely when scale-in protection was not released. Added a capacity-shortfall alarm.",
              "Put ECR under lifecycle policies, with immutable tags and scan-on-push, replacing a repository that had grown past 40 GB with no cleanup and cutting ECR cost ~88%; each environment now pulls from a repository in its own region, with no cross-region transfer.",
              "Moved the CMS front end's hosting from Azure Blob to Cloudflare R2, then, so that an outage at one provider can never leave operations without the CMS, built a backup that does not depend on Cloudflare: a private S3 origin (versioning, encryption, Block Public Access) behind CloudFront with origin access control and Route 53, in Terraform for all three environments, with CI deploying every release to both R2 and S3.",
            ],
            stack: [
              "AWS ECS (container orchestration)",
              "EC2 (Graviton, Spot)",
              "Auto Scaling",
              "ALB",
              "Route 53",
              "CloudFront",
              "S3",
              "Lambda",
              "EventBridge",
              "SNS",
              "Terraform",
              "Terratest",
              "Docker",
              "BuildKit",
              "GitHub Actions",
              "Drone CI",
              "CloudWatch",
            ],
          },
          {
            id: "security",
            name: "Security",
            items: [
              "Ended a decade of unowned vulnerability debt. The old fleet ran one ancient AMI that had been patched in place with package updates for ten years; I replaced it with the latest ECS-optimized AMI, resolved from AWS's SSM parameter, which cleared 1,052 CVEs (413 Critical/High). That turned a one-time cleanup into continuous patching: each new AMI shows up as Terraform drift, I evaluate it and roll it out, and the 21-day maximum instance lifetime and every deploy replace instances, so vulnerabilities no longer pile up on a frozen image.",
              "Moved the migrated services off a shared security group with 32 inbound rules, including SSH open to the internet, onto dedicated groups that allow only SSH from the VPN and, from inside the VPC, the load balancer's traffic to the containers' bridge-mode ports; deleted 16 unused security groups.",
              "Replaced static AWS keys with short-lived role credentials (OIDC for the Terraform CI, ECS task roles for workloads); removed an auth key and device tokens from the logs, cutting log ingestion ~42%; and gated merges on static analysis and image scan-on-push.",
            ],
            stack: ["IAM", "OIDC", "SSM", "Trivy", "gitleaks"],
          },
        ],
      },
    ],
  },
  howIWork: {
    heading: "How I work",
    text: "I build with AI coding agents (Claude Code) under engineered harnesses: deterministic check gates, guard hooks that block unsafe actions, decisions recorded as ADRs, and an eval before any new agent skill is trusted. pulsar documents every control and the evidence behind it.",
    exampleLabel: "Example",
    projects: [
      {
        name: "pulsar",
        description:
          "An OpenID Provider in Go, built by AI agents under a harness in which every control names its evidence.",
        link: { href: pulsar, text: "github.com/palebluedot4/pulsar" },
      },
    ],
  },
  education: {
    heading: "Education",
    degrees: [
      {
        degree: "M.S., Civil and Construction Engineering",
        school: "National Taiwan University of Science and Technology",
        period: [
          { datetime: "2021-07", text: "Jul 2021" },
          " – ",
          { datetime: "2023-08", text: "Aug 2023" },
        ],
        lab: "Project Intelligence & Management Lab",
      },
      {
        degree:
          "Certificate of Completion, graduate Real Estate Management Program",
        school: "National Taiwan University of Science and Technology",
        period: [
          { datetime: "2021-09", text: "Sep 2021" },
          " – ",
          { datetime: "2022-06", text: "Jun 2022" },
        ],
        lab: "Department of Architecture",
      },
      {
        degree: "B.S., Civil Engineering",
        school: "National Chiao Tung University",
        period: [
          { datetime: "2017-09", text: "Sep 2017" },
          " – ",
          { datetime: "2021-06", text: "Jun 2021" },
        ],
      },
    ],
  },
  contact: {
    heading: "Contact",
    href: emailHref,
    text: "bruce14sparky@gmail.com",
  },
  footer: "© 2025–2026 Bruce Yeh",
} as const satisfies Resume;
