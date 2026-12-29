import { experience, profile, projects } from "@/data/portfolio";

/**
 * The about window's shell: what each command prints and what it does to the page. Pure, so it
 * is tested without a browser; the Shell component renders the lines and carries out the effect.
 * Everything it says comes from the portfolio data, never made up here.
 */

export type Tone = "dim" | "accent" | "error" | "bright";
/** A run of text; `href` makes it a link, `run` a button that runs that command. */
export type Segment = { text: string; tone?: Tone; href?: string; run?: string };
export type Line = Segment[];

export type Effect =
  | { kind: "clear" }
  | { kind: "whoami" }
  | { kind: "theme" }
  | { kind: "exit"; after: number }
  | { kind: "fish" }
  | { kind: "kick" }
  | { kind: "open"; url: string }
  | { kind: "mail"; subject: string }
  | { kind: "project"; id: string }
  | { kind: "scroll"; id: string };

export type Result = { lines: Line[]; effect?: Effect };
export type Context = { history: string[]; dark: boolean; hasResume: boolean };

/** The commands the `/` menu offers, in the order it lists them. */
export const SLASH = [
  { name: "/help", summary: "list the commands" },
  { name: "/projects", summary: "what Michael has built" },
  { name: "/experience", summary: "where Michael has worked" },
  { name: "/resume", summary: "open the resume" },
  { name: "/contact", summary: "ways to reach Michael" },
  { name: "/theme", summary: "switch light and dark" },
  { name: "/clear", summary: "clear the screen" },
  { name: "/exit", summary: "close this window" },
] as const;

/** Plain commands, for completion; the easter eggs stay out so they are found, not listed. */
const PLAIN = ["cd", "cat", "clear", "date", "echo", "exit", "help", "history", "ls", "open", "pwd", "whoami"];

/** Places `cd` can go: the page's sections. */
const PLACES: Record<string, string> = {
  "~": "top",
  projects: "projects",
  experience: "experience",
  stack: "stack",
  guestbook: "guestbook",
  contact: "contact",
};

const LINKS: Record<string, string> = { github: profile.github, linkedin: profile.linkedin };

const say = (text: string, tone?: Tone): Line => [{ text, tone }];
const fail = (text: string): Result => ({ lines: [say(text, "error")] });
const width = (names: string[]) => Math.max(...names.map((n) => n.length)) + 3;

function help(): Result {
  const pad = width(SLASH.map((c) => c.name));
  return {
    lines: [
      ...SLASH.map((c): Line => [{ text: c.name.padEnd(pad), tone: "accent", run: c.name }, { text: c.summary, tone: "dim" }]),
      say(""),
      [{ text: "also ", tone: "dim" }, { text: "ls  cd  open  cat  whoami  pwd  echo  history  date" }],
    ],
  };
}

function listProjects(): Result {
  const pad = width(projects.map((p) => p.id));
  return {
    lines: [
      ...projects.map((p): Line => [
        { text: p.id.padEnd(pad), tone: "accent", run: `open ${p.id}` },
        { text: p.tagline },
        ...(p.award ? [{ text: `  ${p.award.place} place`, tone: "dim" as const }] : []),
      ]),
      say(""),
      say("open <name> jumps to one", "dim"),
    ],
  };
}

function listExperience(): Result {
  const pad = width(experience.map((e) => e.company));
  return {
    lines: [
      ...experience.map((e): Line => [
        { text: e.company.padEnd(pad), tone: "accent", run: "cd experience" },
        { text: e.role },
        { text: `  ${e.dates}`, tone: "dim" },
      ]),
    ],
  };
}

function contact(): Result {
  return {
    lines: [
      [{ text: "email     ", tone: "dim" }, { text: profile.email, href: `mailto:${profile.email}` }],
      [{ text: "linkedin  ", tone: "dim" }, { text: profile.linkedin.replace("https://", ""), href: profile.linkedin }],
      [{ text: "github    ", tone: "dim" }, { text: profile.github.replace("https://", ""), href: profile.github }],
    ],
  };
}

function resume(ctx: Context): Result {
  if (!ctx.hasResume) return fail("the resume isn't up yet. try /contact");
  return { lines: [[{ text: "opening " }, { text: "resume.pdf", href: profile.resume }]], effect: { kind: "open", url: profile.resume } };
}

function open(arg: string, ctx: Context): Result {
  if (!arg) return fail("open what? try open catch, or /projects for the list");
  const project = projects.find((p) => p.id === arg || p.title.toLowerCase() === arg);
  if (project) return { lines: [say(`opening ${project.title}`, "dim")], effect: { kind: "project", id: project.id } };
  if (LINKS[arg]) return { lines: [[{ text: "opening " }, { text: arg, href: LINKS[arg] }]], effect: { kind: "open", url: LINKS[arg] } };
  if (arg === "resume" || arg === "resume.pdf") return resume(ctx);
  return fail(`open: nothing called ${arg}. try /projects`);
}

function sudo(rest: string): Result {
  if (rest === "hire michael") {
    return {
      lines: [say("[sudo] password for visitor: ********", "dim"), say("access granted.", "accent"), say("opening a message to Michael")],
      effect: { kind: "mail", subject: "Hello from your portfolio" },
    };
  }
  if (/^rm -(rf|fr) (\/|~|\*)\S*$/.test(rest)) {
    return {
      lines: [say("removing /home/michaelt244/about ...", "dim"), say("removing /home/michaelt244/headshot.jpg ...", "dim"), say("goodbye.", "error")],
      effect: { kind: "exit", after: 900 },
    };
  }
  return fail("visitor is not in the sudoers file. This incident will be reported.");
}

export function run(input: string, ctx: Context): Result {
  const line = input.trim();
  if (!line) return { lines: [] };
  const [first, ...args] = line.split(/\s+/);
  const command = first.toLowerCase().replace(/^\//, "");
  const arg = args.join(" ").toLowerCase();

  switch (command) {
    case "help":
    case "?":
      return help();
    case "projects":
      return listProjects();
    case "experience":
      return listExperience();
    case "contact":
      return contact();
    case "resume":
      return resume(ctx);
    case "theme":
      return { lines: [say(`switched to ${ctx.dark ? "light" : "dark"}`, "dim")], effect: { kind: "theme" } };
    case "clear":
    case "cls":
      return { lines: [], effect: { kind: "clear" } };
    case "exit":
    case "logout":
      return { lines: [say("closing the window. reopen it any time.", "dim")], effect: { kind: "exit", after: 500 } };
    case "whoami":
      return { lines: [], effect: { kind: "whoami" } };
    case "ls":
      if (arg === "projects") return listProjects();
      if (arg === "experience") return listExperience();
      if (arg) return fail(`ls: ${arg}: no such directory`);
      return {
        lines: [
          [
            { text: "projects/  ", tone: "accent", run: "ls projects" },
            { text: "experience/  ", tone: "accent", run: "ls experience" },
            ...(ctx.hasResume ? [{ text: "resume.pdf", run: "open resume" }] : []),
          ],
        ],
      };
    case "cd":
      if (!arg || arg === "~") return { lines: [], effect: { kind: "scroll", id: "top" } };
      if (PLACES[arg.replace(/\/$/, "")]) return { lines: [], effect: { kind: "scroll", id: PLACES[arg.replace(/\/$/, "")] } };
      return fail(`cd: ${arg}: no such directory. try ls`);
    case "cat":
      if (arg === "resume.pdf") return { lines: [say("that's a PDF. try /resume", "dim")] };
      if (arg.startsWith("projects") || arg.startsWith("experience")) return fail(`cat: ${arg}: is a directory. try ls ${arg}`);
      return fail(arg ? `cat: ${arg}: no such file` : "cat what? try ls");
    case "open":
      return open(arg, ctx);
    case "pwd":
      return { lines: [say("/home/michaelt244")] };
    case "echo":
      return { lines: [say(args.join(" "))] };
    case "date":
      return { lines: [say(new Date().toDateString())] };
    case "history":
      return { lines: ctx.history.map((h, i) => say(`${String(i + 1).padStart(4)}  ${h}`)) };
    case "sudo":
      return sudo(arg);
    case "rm":
      return fail("rm: permission denied");
    case "fish":
      return { lines: [], effect: { kind: "fish" } };
    case "kick":
      return { lines: [say("kicked it.", "dim")], effect: { kind: "kick" } };
    case "hi":
    case "hello":
      return { lines: [say("hi! leave a note in the guestbook while you're here.")], effect: { kind: "scroll", id: "guestbook" } };
    default:
      return fail(`command not found: ${first}. try /help`);
  }
}

/**
 * Whether a result shows something in the window, which is when the intro makes way for the
 * shell. A typo or a failed command (only error lines) and a command that only moves the page
 * (`cd`) show nothing, so the intro stays.
 */
export function showsOutput(result: Result): boolean {
  if (result.effect?.kind === "fish") return true;
  return result.lines.some((line) => line.some((segment) => segment.tone !== "error" && segment.text.trim() !== ""));
}

/** What Tab could turn `input` into: whole lines, so the shell can drop one straight in. */
export function complete(input: string): string[] {
  const line = input.trimStart().toLowerCase();
  if (line.startsWith("/")) return SLASH.map((c) => c.name).filter((n) => n.startsWith(line));
  const space = line.indexOf(" ");
  if (space === -1) return PLAIN.filter((c) => c.startsWith(line) && line.length > 0);
  const command = line.slice(0, space);
  const arg = line.slice(space + 1);
  const options: Record<string, string[]> = {
    open: [...projects.map((p) => p.id), "github", "linkedin", "resume"],
    cd: Object.keys(PLACES).filter((p) => p !== "~"),
    ls: ["projects", "experience"],
  };
  return (options[command] ?? []).filter((o) => o.startsWith(arg)).map((o) => `${command} ${o}`);
}
