import { describe, expect, it } from "vitest";
import { complete, run, showsOutput, SLASH, type Result } from "./shell";

const ctx = { history: [], dark: false, hasResume: true };
const text = (r: Result) => r.lines.map((l) => l.map((s) => s.text).join("")).join("\n");

describe("run", () => {
  it("answers help with every slash command", () => {
    const out = text(run("/help", ctx));
    for (const c of SLASH) expect(out).toContain(c.name);
  });

  it("takes commands with or without the slash, in any case", () => {
    expect(text(run("help", ctx))).toBe(text(run("/HELP", ctx)));
    expect(text(run("  projects ", ctx))).toBe(text(run("ls projects", ctx)));
  });

  it("lists every project with a way to open it", () => {
    const r = run("/projects", ctx);
    expect(text(r)).toContain("catch");
    expect(r.lines.flat().some((s) => s.run === "open catch")).toBe(true);
  });

  it("opens a project, a link, or explains what it couldn't find", () => {
    expect(run("open Catch", ctx).effect).toEqual({ kind: "project", id: "catch" });
    expect(run("open github", ctx).effect).toMatchObject({ kind: "open" });
    const missing = run("open nope", ctx);
    expect(missing.effect).toBeUndefined();
    expect(missing.lines[0][0].tone).toBe("error");
  });

  it("leaves out the resume when there is no PDF", () => {
    expect(text(run("ls", { ...ctx, hasResume: false }))).not.toContain("resume.pdf");
    expect(run("/resume", { ...ctx, hasResume: false }).effect).toBeUndefined();
  });

  it("clears, closes, switches theme and moves around the page", () => {
    expect(run("clear", ctx).effect).toEqual({ kind: "clear" });
    expect(run("/exit", ctx).effect).toMatchObject({ kind: "exit" });
    expect(text(run("/theme", ctx))).toContain("dark");
    expect(run("cd projects", ctx)).toEqual({ lines: [], effect: { kind: "scroll", id: "projects" } });
  });

  it("keeps sudo for the one command that deserves it", () => {
    expect(run("sudo hire michael", ctx).effect).toMatchObject({ kind: "mail" });
    expect(text(run("sudo ls", ctx))).toContain("sudoers");
    expect(run("sudo rm -rf /", ctx).effect).toMatchObject({ kind: "exit" });
  });

  it("says when a command doesn't exist, and does nothing on an empty line", () => {
    expect(text(run("vim", ctx))).toContain("command not found: vim");
    expect(run("   ", ctx)).toEqual({ lines: [] });
  });

  it("prints the history it was given", () => {
    expect(text(run("history", { ...ctx, history: ["ls", "pwd"] }))).toMatch(/1\s+ls\n\s*2\s+pwd/);
  });
});

describe("complete", () => {
  it("narrows slash commands as you type", () => {
    expect(complete("/pr")).toEqual(["/projects"]);
    expect(complete("/")).toHaveLength(SLASH.length);
  });

  it("completes commands and their arguments", () => {
    expect(complete("who")).toEqual(["whoami"]);
    expect(complete("open ca")).toEqual(["open catch"]);
    expect(complete("cd ex")).toEqual(["cd experience"]);
    expect(complete("zzz")).toEqual([]);
  });
});

describe("showsOutput", () => {
  it("is false for a command that doesn't exist, so a typo leaves the intro alone", () => {
    expect(showsOutput(run("csasczx", ctx))).toBe(false);
  });
  it("is false for commands that fail", () => {
    for (const bad of ["cd nowhere", "ls nowhere", "cat nothing", "rm notes.txt"]) expect(showsOutput(run(bad, ctx))).toBe(false);
  });
  it("is false for a command that only moves the page", () => {
    expect(showsOutput(run("cd projects", ctx))).toBe(false);
  });
  it("is true for commands that print something", () => {
    for (const good of ["/help", "ls", "/projects", "echo hi", "pwd"]) expect(showsOutput(run(good, ctx))).toBe(true);
  });
  it("is true for the fish, which swims across the window", () => {
    expect(showsOutput(run("fish", ctx))).toBe(true);
  });
});
