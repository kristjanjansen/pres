export type ContentStatus = "submitted" | "streaming" | "ready" | "error";
export type ContentItem = { content: string; class: string };
export type Content = {
  title: string;
  items: ContentItem[];
  status?: ContentStatus;
  image?: string;
};

const contentItemClasses: string[] = [
  "[&_mark]:bg-yellow-300",
  "[&_mark]:bg-pink-300",
  "[&_mark]:bg-green-300",
  "[&_mark]:bg-blue-300",
  "[&_mark]:bg-violet-300",
  "[&_mark]:bg-amber-300",
  "[&_mark]:bg-lime-300",
  "[&_mark]:bg-sky-300",
  "[&_mark]:bg-fuchsia-300",
  "[&_mark]:bg-rose-300",
];

export function any<T>(arr: T[]): T {
  const len = arr.length;
  if (!len) return undefined as unknown as T;
  const i = Math.floor(Math.random() * len);
  return arr[i]!;
}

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
      // If the entire chunk is a markdown image or raw image path, return image content
      const imgMd = chunk.match(/^!\[[^\]]*\]\(([^)]+)\)\s*$/);
      const isSingleLine = !/\r?\n/.test(chunk);
      const isImagePath = isSingleLine && /(\.(png|jpe?g|gif|webp|svg|bmp|tiff|heic|heif))$/i.test(chunk);
      if (imgMd?.[1]) {
        return { title: "", items: [], status: "ready", image: imgMd[1] } as Content;
      }
      if (isImagePath) {
        return { title: "", items: [], status: "ready", image: chunk } as Content;
      }

      const lines = chunk.split(/\r?\n/);
      const headingIdx = lines.findIndex((l) => /^#{1,6}\s+/.test(l));

      let title = "";
      let body = chunk;
      if (headingIdx !== -1) {
        const headingLine = lines[headingIdx] ?? "";
        title = headingLine.replace(/^#{1,6}\s+/, "").trim();
        body = lines.slice(headingIdx + 1).join("\n");
      }

      const items = (body || "")
        .replace(/\n{2,}/g, "\n")
        .split(/\r?\n/)
        .map((s) => s.trim())
        .filter((s) => s.length > 0)
        .map(
          (content) =>
            ({ content, class: any(contentItemClasses) } as ContentItem)
        );
      return { title, items, status: "ready" } as Content;
    })
    .filter((s) => !!(s.image || s.title || (s.items && s.items.length > 0)));
}
