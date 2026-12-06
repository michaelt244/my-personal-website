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
  /** The project as a short story, in Michael's words where he gave them. */
  story?: {
    /** Why it exists: the problem or the people it's for. */
    why?: string;
    /** Who built it, where, and how, in plain words. */
    built: string;
    /** What Michael took away. */
    learned?: string;
  };
  /** Design decisions for the curious, each backed by the code or the resume. */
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
      "Rebuilt the Firebase MVP into a FastAPI, PostgreSQL, and Redis backend as the sole backend engineer, then led architecture for a 6-person team serving 120 daily users and 10K requests/day. Cut feed latency from 400ms to 60ms.",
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
    tagline: "A camera that calls for help when someone falls",
    description:
      "Catch watches a room through an ordinary camera. When someone falls, it calls their caregiver and sends a short medical report, all within 2 seconds.",
    badge: { label: "🥇 1st · AWS × INRIX", kind: "award" },
    story: {
      why: "Falls are one of the most common ways older adults get hurt, and one of the biggest causes of death for them. We wanted something in the room that notices a fall and gets help on its own.",
      built: "Three of us built it at the AWS × INRIX hackathon and took 1st place. A YOLOv8 pose model tracks 17 points on each person's body more than 30 times a second, a three-step check decides whether it's really a fall, and AWS places the phone call and writes the report.",
      learned: "How to run a model in real time, and how tricky it is to tell a real fall from someone sitting down or leaning over. I also got to learn YOLO by playing with it a lot.",
    },
    stack: ["AWS", "YOLOv8", "TensorRT", "Python"],
    links: [{ label: "GitHub", href: "https://github.com/michaelt244/catch" }],
    tint: "amber",
    thinking: [
      { lead: "It waits for the whole fall.", text: "A quick drop, then a body lying flat within about 0.8 s, then about a second of not moving. Lying down slowly doesn't set it off." },
      { lead: "Sitting down doesn't count.", text: "Each possible fall gets a score from speed, body angle and distance to the floor, and moves that look like sitting down or bending over lower it." },
      { lead: "The camera never waits.", text: "The Gemini report is written in the background, so the camera keeps watching while it's being written." },
    ],
  },
  {
    id: "sightline",
    title: "SightLine",
    category: "AI & Vision",
    tagline: "Tells a blind person what's in front of them",
    description:
      "SightLine takes what a pair of Meta Ray-Ban glasses sees and says it out loud. If something dangerous shows up, like a car, the warning cuts in front of everything else.",
    badge: { label: "<2s latency", kind: "metric" },
    story: {
      built: "A FastAPI server gets a frame from the glasses every few seconds and has LLaVA or Gemini Flash describe it. The words reach the wearer in under 2 seconds. Skipping frames that look like the last one cut our vision calls by 60%.",
    },
    stack: ["Python", "LLaVA", "Gemini Flash", "FastAPI"],
    links: [{ label: "GitHub", href: "https://github.com/michaelt244/sightline" }],
    tint: "indigo",
    thinking: [
      { lead: "Bad frames never reach a model.", text: "Black or broken frames are thrown out first, so they cost nothing." },
      { lead: "It doesn't say the same thing twice.", text: "If a description shares more than 70% of its words with the last one, it stays quiet. You can't skim audio." },
      { lead: "Danger goes first.", text: "Words like “car” interrupt whatever is being said and clear the queue. Everything else waits its turn." },
    ],
  },
  {
    id: "wave",
    title: "Wave",
    category: "Backend & Systems",
    tagline: "A social app for sharing real moments and meeting people through what you do",
    description:
      "On Wave you join “waves” around things you actually do, like running or art, and post what's happening right now. A map shows what people are up to nearby and around the world. It's live on the App Store and Google Play.",
    badge: { label: "10K req/day", kind: "metric" },
    story: {
      why: "Apps like Instagram and Snapchat started to feel like a performance. We wanted a place where people post real, in-the-moment things and meet new people by joining waves around what they're into.",
      built: "I'm a co-founder and was the lead software engineer. As the only backend engineer, I rebuilt our Firebase prototype into a FastAPI, Postgres and Redis backend, then led the architecture for our six-person team. It served 120 daily users and about 10K requests a day, and feed loads dropped from 400 ms to 60 ms.",
    },
    stack: ["React Native", "Expo", "FastAPI", "Supabase Postgres", "Redis", "Docker", "Railway"],
    links: [
      { label: "Website", href: "https://ripplestoworldtides.com" },
      { label: "Watch the demo", href: "https://youtu.be/qKbwkUZtEBY" },
      { label: "App Store", href: "https://apps.apple.com/us/app/wave-ripples-to-world-tides/id6749574718" },
      { label: "Google Play", href: "https://play.google.com/store/apps/details?id=com.diegohsu.wave" },
    ],
    tint: "coral",
    thinking: [
      { lead: "Cache the busy part.", text: "Most feed requests are answered straight from Redis. Postgres only gets the misses, and indexed joins replaced a pile of one-at-a-time queries." },
      { lead: "Uploads don't make you wait.", text: "Workers pull photo and video jobs from a Redis queue, so the app stays quick while the processing finishes." },
      { lead: "Watch the free tier.", text: "Our media worker checked its queue every second, which would have used about 7.8M Redis operations a month on a 500K free plan. Checking every 30 seconds when idle brought it to about 86K." },
      { lead: "Compare it to something.", text: "The For You feed is rescored every week from likes, friends and joined waves. Against a plain newest-first feed, its recommendation match rate came out 83% higher." },
    ],
  },
  {
    id: "penguin",
    title: "Penguin",
    category: "Backend & AI",
    tagline: "An assistant you can @mention in an iMessage group chat",
    description:
      "Tag Penguin in a group chat and it can check a calendar, read Gmail or transcribe a voice message, right inside iMessage.",
    badge: { label: "🥇 1st · SCU Hack-a-Stack", kind: "award" },
    story: {
      built: "iMessage has no public API, so messages go through a Mac running BlueBubbles and AppleScript, reached through a Cloudflare tunnel. Most questions go to a small, fast model, and only the hard ones move up to bigger ones, as large as 14B. It took 1st at SCU's ACM × AI Collaborate Hack-a-Stack.",
    },
    stack: ["Python", "FastAPI", "LLM Routing"],
    links: [{ label: "GitHub", href: "https://github.com/michaelt244/penguin" }],
    tint: "teal",
    thinking: [
      { lead: "Cheap checks first.", text: "A simple pattern match catches the obvious requests, so the small classifier only sees the rest." },
      { lead: "When unsure, use the big model.", text: "If the router gets confused or a call fails, the question goes to the 14B model, never the small one." },
      { lead: "Small model first, with a backup.", text: "If a small model's answer comes back too short, Qwen 14B answers instead." },
    ],
  },
  {
    id: "bobathon",
    title: "IBM Bobathon",
    category: "AI & Backend",
    tagline: "A knowledge base that remembers answers",
    description:
      "An MCP knowledge base that keeps answers it has already given. 40% of repeat questions were answered straight from its cache.",
    badge: { label: "🥉 3rd / 158", kind: "award" },
    story: {
      built: "Built at IBM's Bobathon with Python, FastAPI, TypeScript and VS Code. We placed 3rd of 158 teams.",
    },
    stack: ["Python", "FastAPI", "TypeScript", "VS Code", "MCP"],
    links: [],
    tint: "slate",
  },
  {
    id: "dart",
    title: "Dart Isolates",
    category: "Concurrency",
    tagline: "Counting words on 1 core, then 8, to see how much faster it really gets",
    description:
      "A program that counts every word in 43 MB of text files, first on one core and then split across 2, 4 and 8, and checks that every version gets the same answer.",
    badge: { label: "4.61× on 8 isolates", kind: "metric" },
    story: {
      why: "It was our CSEN 171 term project. My teammate and I built it to get comfortable with Dart isolates and concurrency.",
      built: "With 8 cores the compiled version ran 4.61 times faster, short of 8 because every run waits for its slowest worker. We also wrote a small Java demo where two threads share one counter without a lock. It lost up to 979,329 of 2,000,000 additions, which is the mistake Dart isolates stop you from making.",
    },
    stack: ["Dart", "Isolates", "Java"],
    links: [{ label: "GitHub", href: "https://github.com/michaelt244/dart_concurrency" }],
    tint: "teal",
    thinking: [
      { lead: "Split by size.", text: "The biggest file goes first, always to the group with the least work, so the workers finish close together." },
      { lead: "Show the gap.", text: "Next to the speedup, it prints the ideal time and the slowest worker's time: 234 ms ideal, 404 ms actual on 8." },
      { lead: "Right answer first.", text: "Every parallel run has to match the one-core counts word for word before its time counts." },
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
