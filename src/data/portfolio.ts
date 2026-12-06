export type Link = { label: string; href: string };
export type Media = { type: "image" | "video"; src: string; alt: string; poster?: string };

export type Experience = {
  company: string;
  role: string;
  location: string;
  dates: string;
  current?: boolean;
  summary: string;
  /** One plain line, shown before the row is opened. */
  line: string;
  tags: string[];
  monogram: string;
  color: string;
  /** Before college: shown in a smaller list under the main stops. */
  highSchool?: boolean;
};

export type Project = {
  id: string;
  title: string;
  category: string;
  tagline: string;
  description: string;
  /** Hackathon placing, shown as a trophy beside the title. */
  award?: { place: string; event: string };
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
  /** The intro, a few short paragraphs in Michael's voice. */
  about: string[];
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
  about: [
    "I'm a computer science and engineering junior at Santa Clara University, with a minor in applied math.",
    "Right now I'm at Zoox, building the tools that decide which simulation tests a new map release has to run. Before that I interned at IBM, and I co-founded Wave, a social app where I built the whole backend.",
    "I like backend systems and computer vision, and a lot of my projects started at hackathons. I'm also in ColorStack, SHPE, ACM and BroncoRacing, an MLT Career Prep Fellow and a LITSI Scholar.",
  ],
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
    line: "Tools that pick which simulation tests a map release needs, and gate releases on the results.",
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
    line: "A CI/CD dashboard across 20+ repos, and an agent that diagnoses failing CI runs.",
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
    line: "Co-founded it and built the whole backend.",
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
    line: "Python pipelines and dashboards that replaced manual data entry.",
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
    line: "CAD and simulation work on VTOL propellers.",
    tags: ["CAD", "Simulation"],
    monogram: "N",
    color: "#6366F1",
    highSchool: true,
  },
  {
    company: "Meta",
    role: "Meta Summer Academy",
    location: "Menlo Park, CA",
    dates: "Jun 2022 – Jul 2022",
    summary:
      "Prototyped a VR shooting game for Meta Quest with physics-based hand gesture interactions, object pickup, and gesture-driven shooting.",
    line: "A VR game prototype for Meta Quest.",
    tags: ["C#", "Unity"],
    monogram: "M",
    color: "#0EA5E9",
    highSchool: true,
  },
];

export const projects: Project[] = [
  {
    id: "catch",
    title: "Catch",
    category: "AI & Vision",
    tagline: "A camera that calls for help when someone falls",
    description:
      "Catch watches a room through an ordinary camera. When someone falls, it calls their caregiver right away and sends a short report on what happened.",
    award: { place: "1st", event: "AWS × INRIX Hackathon" },
    story: {
      why: "Falls are one of the biggest causes of injury and death for older adults. We wanted something in the room that notices a fall and gets help on its own.",
      built: "Three of us built it at the AWS × INRIX hackathon: a pose model follows each person's body, a three-step check rules out sitting down, and AWS places the call.",
      learned: "How to run a model in real time, and how tricky it is to tell a real fall from someone sitting down. I also learned YOLO by playing with it a lot.",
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
    story: {
      why: "A lot of people already wear Meta Ray-Bans. We wanted to use them to help blind people get around safely.",
      built: "A small server gets a picture from the glasses every few seconds and has a vision model describe it. It skips pictures that look like the last one, so it doesn't keep repeating itself.",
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
    story: {
      why: "Instagram and Snapchat started to feel like a performance. We wanted a place to post real, in-the-moment things and meet people by joining waves around what you're into.",
      built: "As a co-founder and the only backend engineer, I rebuilt our Firebase prototype into FastAPI, Postgres and Redis, led the architecture, and built the For You feed.",
      learned: "How to lead a team, design a real system and deploy it to the cloud, and how to put what our users needed first.",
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
      { lead: "A feed that learns what you like.", text: "The For You feed ranks posts by each person's likes, friends and joined waves, using a gradient-boosted model retrained every week. It matched people with posts they liked 83% more often than a plain newest-first feed." },
    ],
  },
  {
    id: "penguin",
    title: "Penguin",
    category: "Backend & AI",
    tagline: "An assistant you can @mention in an iMessage group chat",
    description:
      "Tag Penguin in a group chat and it can check a calendar, read Gmail or transcribe a voice message, right inside iMessage.",
    award: { place: "1st", event: "SCU ACM × AI Collaborate Hack-a-Stack" },
    story: {
      why: "Telegram and Discord have bots everywhere, but iMessage, where most of our real conversations happen, doesn't have one.",
      built: "iMessage has no public API, so messages go through a Mac running BlueBubbles and AppleScript, reached through a Cloudflare tunnel. Most questions go to a small, fast model, and only the hard ones move up to a bigger one.",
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
    tagline: "Helps IBM's AI assistant reuse answers people already found",
    description:
      "A VS Code extension that remembers how problems were solved before, so a repeat question gets answered without anyone digging through Slack.",
    award: { place: "3rd", event: "IBM Bobathon, out of 158 teams" },
    story: {
      why: "IBM is so big that almost every question, like how to fix a cluster that keeps breaking, has been asked before. The answer is usually buried in an old IBM Bob conversation.",
      built: "We saved every Bob conversation into a knowledge base. Our VS Code extension checks it first, so if someone already solved the problem, Bob gets that answer and can fix the issue on its own.",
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
      "A program that counts every word in a big pile of text files, first on one core and then split across 2, 4 and 8, and checks that every version gets the same answer.",
    story: {
      why: "It was my CSEN 171 term project. I built it to get comfortable with Dart isolates and concurrency.",
      built: "With 8 cores it ran about 4.6 times faster, not 8, because every run waits for its slowest worker. A small Java demo shows the bug isolates prevent: two threads sharing one counter lose updates.",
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
