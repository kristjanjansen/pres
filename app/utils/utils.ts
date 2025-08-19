export type ContentStatus = "submitted" | "streaming" | "ready" | "error";
export type Content = { title: string; rows: string[]; status?: ContentStatus };

/**
 * Parse markdown into sections using lines that are exactly `---` as delimiters.
 * For each section, extract the first ATX heading (# .. ######) as title and
 * split the remaining text into rows by single newlines (collapsing multiple).
 */
export function parseMd(md: string): Content[] {
  if (!md) return [];

  const parts = md.split(/^[ \t]*---[ \t]*$/m);

  return parts
    .map((chunk) => chunk.trim())
    .filter(Boolean)
    .map((chunk) => {
      const lines = chunk.split(/\r?\n/);
      const headingIdx = lines.findIndex((l) => /^#{1,6}\s+/.test(l));

      let title = "";
      let body = chunk;
      if (headingIdx !== -1) {
        const headingLine = lines[headingIdx] ?? "";
        title = headingLine.replace(/^#{1,6}\s+/, "").trim();
        body = lines.slice(headingIdx + 1).join("\n");
      }

      const rows = (body || "")
        .replace(/\n{2,}/g, "\n")
        .split(/\r?\n/)
        .map((s) => s.trim())
        .filter((s) => s.length > 0);
      return { title, rows, status: "ready" } as Content;
    })
    .filter((s) => s.title || (s.rows && s.rows.length > 0));
}
