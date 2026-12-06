import { describe, expect, it } from "vitest";
import { experience, projects, skills, profile } from "./portfolio";

const RESUME_SKILLS = [
  "Python", "C++", "SQL", "Java", "JavaScript", "TypeScript",
  "FastAPI", "Node.js", "React", "PostgreSQL", "Redis", "Docker", "AWS", "ArgoCD", "Linux", "Git",
  "PyTorch", "TensorRT", "YOLOv8", "RAG", "Vector Databases", "MCP", "LangChain",
];

describe("portfolio data", () => {
  it("lists experience in order with only Zoox current", () => {
    expect(experience.map((e) => e.company)).toEqual([
      "Zoox", "IBM", "Wave", "Hispanic Foundation of Silicon Valley", "NASA Ames Research Center", "Meta",
    ]);
    expect(experience.filter((e) => e.current).map((e) => e.company)).toEqual(["Zoox"]);
  });

  it("lists projects with unique ids and https links", () => {
    const ids = projects.map((p) => p.id);
    expect(ids).toEqual(["wave", "penguin", "sightline", "catch", "bobathon", "dart"]);
    expect(new Set(ids).size).toBe(ids.length);
    for (const p of projects) for (const l of p.links) expect(l.href.startsWith("https://")).toBe(true);
  });

  it("uses 120 for Wave and never leaks a phone number", () => {
    const wave = JSON.stringify(projects.find((p) => p.id === "wave"));
    expect(wave).toContain("120");
    expect(wave).not.toContain("150");
    expect(JSON.stringify({ experience, projects, profile })).not.toContain("650-921");
  });

  it("skills are a subset of resume technical skills", () => {
    for (const g of skills) for (const i of g.items) expect(RESUME_SKILLS).toContain(i);
  });
});
