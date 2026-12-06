export type Link = { label: string; href: string };
export type Media = { type: "image" | "video"; src: string; alt: string; poster?: string };

export type Experience = {
  company: string;
  role: string;
  location: string;
  dates: string;
  current?: boolean;
  summary: string;
  tags: string[];
  monogram: string;
  color: string;
};

export type Project = {
  id: string;
  title: string;
  category: string;
  tagline: string;
  description: string;
  badge: { label: string; kind: "award" | "metric" };
  stack: string[];
  links: Link[];
  tint: "indigo" | "amber" | "teal" | "coral" | "slate";
  media?: Media;
  /** Design trade-offs, each backed by the code or the resume. Drafts for Michael to confirm. */
  thinking?: { lead: string; text: string }[];
};

export type Profile = {
  name: string;
  email: string;
  github: string;
  linkedin: string;
  resume: "/resume.pdf";
  status: string;
  bio: string;
  stats: { value: string; label: string }[];
  interests: string[];
};

export type Honor = { title: string; detail?: string; medal?: "gold" | "bronze" };

export const profile: Profile = {
  name: "Michael Tiburcio",
  email: "mtiburcio@scu.edu",
  github: "https://github.com/michaelt244",
  linkedin: "https://linkedin.com/in/michael-tiburcio",
  resume: "/resume.pdf",
  status: "SWE @ Zoox · SF Bay Area",
  bio: "CSE junior at Santa Clara University (Applied Math minor), currently building map release testing and release gating tools at Zoox. Previously at IBM, Wave, Hispanic Foundation of Silicon Valley, NASA Ames, and Meta.",
  stats: [
    { value: "3×", label: "Hackathon podiums" },
    { value: "10K", label: "Requests/day (Wave)" },
    { value: "SCU '28", label: "CSE + Math" },
  ],
  interests: ["Backend Systems", "Applied ML", "Vision Models", "Real-Time Infra"],
};

export const currently = {
  company: "Zoox",
  role: "Software Engineer (Student Contract)",
  focus: "Map release testing and release gating tools",
} as const satisfies { company: string; role: string; focus: string };

export const experience: Experience[] = [
  {
    company: "Zoox",
    role: "Software Engineer (Student Contract)",
    location: "Foster City, CA",
    dates: "Nov 2026 – Present",
    current: true,
    summary:
      "Built test selection that saves 2–3 hours of scenario simulation testing per map release by running only the sims a map update affects. Building release gating that groups failed sims by map region and failing check, saving 1 hour per release.",
    tags: ["Python", "Test Automation", "CI/CD", "Simulation"],
    monogram: "Z",
    color: "#10B981",
  },
  {
    company: "IBM",
    role: "Software Development Intern",
    location: "Austin, TX",
    dates: "Jun 2026 – Sep 2026",
    summary:
      "Shipped a CI/CD observability dashboard across 20+ repos company-wide, and built a CI failure diagnosis agent that cut hallucinations by 73% versus a plain LLM.",
    tags: ["Python", "ArgoCD", "CI/CD", "RAG"],
    monogram: "IB",
    color: "#3B82F6",
  },
  {
    company: "Wave",
    role: "Co-founder & Lead Software Engineer",
    location: "San Jose, CA",
    dates: "Oct 2025 – Sep 2026",
    summary:
      "Rebuilt the Firebase MVP into a FastAPI, PostgreSQL, and Redis backend serving 120 daily users and 10K requests/day, cutting feed latency from 400ms to 60ms.",
    tags: ["FastAPI", "PostgreSQL", "Redis", "Docker"],
    monogram: "W",
    color: "#F97316",
  },
  {
    company: "Hispanic Foundation of Silicon Valley",
    role: "Data Engineering Intern",
    location: "San Jose, CA",
    dates: "Jun 2025 – Aug 2025",
    summary:
      "Built Python ETL pipelines on Salesforce APIs that cut manual data entry by 60%, plus 23 executive analytics dashboards for board-level stakeholders.",
    tags: ["Python", "Salesforce"],
    monogram: "HF",
    color: "#E11D48",
  },
  {
    company: "NASA Ames Research Center",
    role: "Data Science Intern",
    location: "Mountain View, CA",
    dates: "Jun 2023 – Jul 2023",
    summary:
      "Designed parametric CAD prototypes for VTOL propellers and analyzed their aerodynamics in simulation alongside NASA aeromechanics engineers.",
    tags: ["CAD", "Simulation"],
    monogram: "N",
    color: "#6366F1",
  },
  {
    company: "Meta",
    role: "Software Engineering Intern",
    location: "Menlo Park, CA",
    dates: "Jun 2022 – Jul 2022",
    summary:
      "Prototyped a VR shooting game for Meta Quest with physics-based hand gesture interactions, object pickup, and gesture-driven shooting.",
    tags: ["C#", "Unity"],
    monogram: "M",
    color: "#0EA5E9",
  },
];

export const projects: Project[] = [
  {
    id: "catch",
    title: "Catch",
    category: "AI & Vision",
    tagline: "Real-time fall detection",
    description:
      "Runs YOLOv8 pose tracking with TensorRT at 30+ FPS and under 2s alert latency, using a 3-stage state machine to filter out sitting and leaning. An AWS pipeline places Twilio voice calls and writes Gemini Flash medical reports.",
    badge: { label: "🥇 1st · AWS × INRIX", kind: "award" },
    stack: ["AWS", "YOLOv8", "TensorRT", "Python"],
    links: [{ label: "GitHub", href: "https://github.com/michaelt244/catch" }],
    tint: "amber",
    thinking: [
      { lead: "A fall is a sequence, not a pose.", text: "A fast descent, a horizontal torso within about 0.8 s, then about 1 s of stillness. Lying down slowly doesn't trigger it." },
      { lead: "Score, then suppress.", text: "Severity weighs speed, angle and floor distance, then subtracts for sitting down and bending over." },
      { lead: "Never block the camera loop.", text: "The Gemini report runs on a background thread, so detection keeps going while it's written." },
    ],
  },
  {
    id: "sightline",
    title: "SightLine",
    category: "AI & Vision",
    tagline: "Real-time vision assistant for blind users",
    description:
      "Turns Meta Ray-Ban camera frames into spoken scene descriptions in under 2s, with hazard alerts jumping ahead of general questions in an async priority queue. Skipping semantically similar frames cut redundant vision API calls by 60%.",
    badge: { label: "<2s latency", kind: "metric" },
    stack: ["Python", "LLaVA", "Gemini Flash", "FastAPI"],
    links: [{ label: "GitHub", href: "https://github.com/michaelt244/sightline" }],
    tint: "indigo",
    thinking: [
      { lead: "Filter before inference.", text: "Black or corrupt frames are dropped before any model call, so they cost nothing." },
      { lead: "Audio can't be skimmed.", text: "A description that repeats the last one (>70% word overlap) isn't spoken again." },
      { lead: "Hazards preempt.", text: "Hazard words interrupt current speech and clear the queue; everything else waits its turn." },
    ],
  },
  {
    id: "wave",
    title: "Wave",
    category: "Backend & Systems",
    tagline: "Location-based social media app",
    description:
      "Production FastAPI, PostgreSQL, and Redis backend serving 120 daily users and 10K requests/day. A Redis cache and indexed joins cut feed latency 85%, and a weekly-retrained For You feed improved recommendation match rate by 83% over the chronological feed.",
    badge: { label: "10K req/day", kind: "metric" },
    stack: ["React Native", "Expo", "FastAPI", "Supabase Postgres", "Redis", "Docker", "Railway"],
    links: [
      { label: "App Store", href: "https://apps.apple.com/us/app/wave-ripples-to-world-tides/id6749574718" },
      { label: "Google Play", href: "https://play.google.com/store/apps/details?id=com.diegohsu.wave" },
    ],
    tint: "coral",
    thinking: [
      { lead: "Cache the hot path.", text: "Most feed reads are answered by Redis, so Postgres only sees the misses, through indexed joins." },
      { lead: "Keep slow work off the request.", text: "Resizing photos runs in a separate worker fed by a Redis queue, so posting doesn't wait on it." },
      { lead: "Read the meter.", text: "A worker polling Redis every second would have burned ~7.8M operations a month against a 500K free tier; polling every 30 s when idle brings it to ~86K." },
      { lead: "Judge against a baseline.", text: "The For You feed is measured against the plain chronological feed: +83% recommendation match." },
    ],
  },
  {
    id: "penguin",
    title: "Penguin",
    category: "Backend & AI",
    tagline: "An AI agent inside iMessage group chats",
    description:
      "Relays messages through BlueBubbles and AppleScript on a Mac behind a Cloudflare tunnel to handle @mention requests for Calendar, Gmail, and voice transcription. 5-intent LLM routing sends 65% of queries to the sub-2B model for sub-second latency.",
    badge: { label: "🥇 1st · SCU Hack-a-Stack", kind: "award" },
    stack: ["Python", "FastAPI", "LLM Routing"],
    links: [{ label: "GitHub", href: "https://github.com/michaelt244/penguin" }],
    tint: "teal",
    thinking: [
      { lead: "Rules before models.", text: "A regex names the obvious intents for free, so the 1.5B classifier only runs on what's left." },
      { lead: "Fail toward quality.", text: "An unknown label, bad JSON or a failed call routes to the 14B model, never the cheap one." },
      { lead: "Smallest model first, with a net.", text: "A too-short answer is retried on Qwen 14B instead of being sent." },
    ],
  },
  {
    id: "bobathon",
    title: "IBM Bobathon",
    category: "AI & Backend",
    tagline: "MCP knowledge base",
    description:
      "An MCP knowledge base that served 40% of repeat questions from cache, placing 3rd out of 158 teams at IBM's Bobathon.",
    badge: { label: "🥉 3rd / 158", kind: "award" },
    stack: ["Python", "FastAPI", "TypeScript", "VS Code", "MCP"],
    links: [],
    tint: "slate",
  },
  {
    id: "dart",
    title: "Dart Isolates",
    category: "Concurrency",
    tagline: "Parallel word count, and why Java threads lose updates",
    description:
      "A CSEN 171 project built in a team of two: count 8M words in 43 MB of text on one core, then across 1 to 8 Dart isolates, checking every version gets the same answer. Compiled, 8 isolates ran 4.61× faster. A Java demo shows what isolates avoid: two threads sharing one counter without a lock lost up to 979,329 of 2,000,000 adds.",
    badge: { label: "4.61× on 8 isolates", kind: "metric" },
    stack: ["Dart", "Isolates", "Java"],
    links: [{ label: "GitHub", href: "https://github.com/michaelt244/dart_concurrency" }],
    tint: "teal",
    thinking: [
      { lead: "Balance by bytes, not file count.", text: "Biggest file first, always to the lightest group, so isolates finish close together." },
      { lead: "Measure the gap, not just the speedup.", text: "The benchmark prints ideal time next to the slowest isolate: 234 ms ideal, 404 ms actual on 8." },
      { lead: "Correct before fast.", text: "Every parallel run must match the one-core counts word for word before its time counts." },
    ],
  },
];

export const githubProfile: Link = { label: "More on GitHub", href: profile.github };

/** Smaller builds: one line each, no scene. Facts from each repo's README. */
export const moreProjects: { title: string; line: string; stack: string[]; href: string }[] = [
  {
    title: "NetOrchestrator",
    line: "Hackathon cascade router that sends each A10 Networks infrastructure query to the smallest model able to answer it.",
    stack: ["Python", "ChromaDB", "LLaMA", "Qwen", "MCP"],
    href: "https://github.com/michaelt244/net-orchestrator",
  },
  {
    title: "Kinetiq",
    line: "Hackathon marketing app for local businesses: AI ad images and copy, shared campaign storage, and QR check-ins.",
    stack: ["Next.js", "TypeScript", "Supabase", "Gemini", "Imagen"],
    href: "https://github.com/michaelt244/kinetiq",
  },
];

export const honors: Honor[] = [
  { title: "1st Place", detail: "AWS × INRIX Hackathon (38+ teams)", medal: "gold" },
  { title: "1st Place", detail: "SCU ACM × AI Collaborate Hack-a-Stack", medal: "gold" },
  { title: "3rd Place", detail: "IBM Bobathon (3rd of 158 teams)", medal: "bronze" },
  { title: "MLT Career Prep Fellow", detail: "Competitively selected for an 18-month career development program" },
  { title: "LITSI Scholar" },
];

export const clubs: string[] = ["ColorStack", "SHPE", "ACM", "BroncoRacing"];

export const skills: { group: string; items: string[] }[] = [
  { group: "Languages", items: ["Python", "C++", "SQL", "Java", "JavaScript", "TypeScript"] },
  {
    group: "Web & Infra",
    items: ["FastAPI", "Node.js", "React", "PostgreSQL", "Redis", "Docker", "AWS", "ArgoCD", "Linux", "Git"],
  },
  {
    group: "ML & AI",
    items: ["PyTorch", "TensorRT", "YOLOv8", "RAG", "Vector Databases", "MCP", "LangChain"],
  },
];
