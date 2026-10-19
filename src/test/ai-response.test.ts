import { describe, expect, it } from "vitest";
import { parseAIResponseSections } from "@/lib/ai-response";

describe("parseAIResponseSections", () => {
  it("separates Markdown categories in their original order and keeps their full content", () => {
    const sections = parseAIResponseSections(
      "## Overview\n\nA useful overview.\n\n## Steps\n\n1. Prepare the field.\n2. Sow the seed.\n\n### Timing\n\nBefore the rains.",
      "Response",
    );

    expect(sections).toEqual([
      { title: "Overview", content: "A useful overview." },
      { title: "Steps", content: "1. Prepare the field.\n2. Sow the seed.\n\n### Timing\n\nBefore the rains." },
    ]);
  });

  it("renders every dynamic JSON category and skips empty categories", () => {
    const sections = parseAIResponseSections(
      JSON.stringify({
        Overview: "Check the soil first.",
        "Key points": ["Use clean seed.", "Keep the field drained."],
        Warnings: "",
        Recommendations: "Apply only the labeled amount.",
      }),
      "Response",
    );

    expect(sections).toEqual([
      { title: "Overview", content: "Check the soil first." },
      { title: "Key points", content: "- Use clean seed.\n- Keep the field drained." },
      { title: "Recommendations", content: "Apply only the labeled amount." },
    ]);
  });

  it("supports JSON arrays of titled categories and fenced JSON", () => {
    const sections = parseAIResponseSections(
      '```json\n{"sections":[{"title":"Examples","content":"Rice and maize"},{"heading":"Safety","content":"Wear gloves"}]}\n```',
      "Response",
    );

    expect(sections).toEqual([
      { title: "Examples", content: "**content:**\n\nRice and maize" },
      { title: "Safety", content: "**content:**\n\nWear gloves" },
    ]);
  });

  it("keeps plain text intact and handles empty content gracefully", () => {
    expect(parseAIResponseSections("A practical answer in one paragraph.", "Response")).toEqual([
      { title: "Response", content: "A practical answer in one paragraph." },
    ]);
    expect(parseAIResponseSections("   ", "Response")).toEqual([]);
  });
});