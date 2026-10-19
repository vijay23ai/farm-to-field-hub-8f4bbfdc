export interface AIResponseSection {
  title: string;
  content: string;
}

type JsonRecord = Record<string, unknown>;

const isRecord = (value: unknown): value is JsonRecord =>
  typeof value === "object" && value !== null && !Array.isArray(value);

const isEmptyValue = (value: unknown): boolean => {
  if (value === null || value === undefined) return true;
  if (typeof value === "string") return value.trim().length === 0;
  if (Array.isArray(value)) return value.length === 0 || value.every(isEmptyValue);
  if (isRecord(value)) return Object.values(value).every(isEmptyValue);
  return false;
};

const displayValue = (value: unknown, depth = 3): string => {
  if (value === null || value === undefined) return "";
  if (typeof value === "string") return value;
  if (typeof value === "number" || typeof value === "boolean") return String(value);
  if (Array.isArray(value)) {
    return value
      .filter((item) => !isEmptyValue(item))
      .map((item) => {
        if (!isRecord(item)) return `- ${displayValue(item, depth + 1)}`;
        const lines = Object.entries(item)
          .filter(([, itemValue]) => !isEmptyValue(itemValue))
          .map(([key, itemValue]) => `  - **${key}:** ${displayValue(itemValue, depth + 1)}`);
        return lines.length ? `-\n${lines.join("\n")}` : "";
      })
      .filter(Boolean)
      .join("\n");
  }
  if (isRecord(value)) {
    return Object.entries(value)
      .filter(([, itemValue]) => !isEmptyValue(itemValue))
      .map(([key, itemValue]) => {
        const heading = "#".repeat(Math.min(depth, 6));
        return `${heading} ${key}\n\n${displayValue(itemValue, depth + 1)}`;
      })
      .join("\n\n");
  }
  return String(value);
};

const titleKeyFor = (record: JsonRecord): string | undefined =>
  ["title", "heading", "category", "section", "name"].find(
    (key) => typeof record[key] === "string" && record[key].trim().length > 0,
  );

const recordsToSections = (values: unknown[], fallbackTitle: string): AIResponseSection[] =>
  values.flatMap((value, index) => {
    if (!isRecord(value)) {
      const content = displayValue(value);
      return content.trim() ? [{ title: `${fallbackTitle} ${index + 1}`, content }] : [];
    }

    const titleKey = titleKeyFor(value);
    if (!titleKey) {
      const content = displayValue(value);
      return content.trim() ? [{ title: `${fallbackTitle} ${index + 1}`, content }] : [];
    }

    const content = Object.entries(value)
      .filter(([key, itemValue]) => key !== titleKey && !isEmptyValue(itemValue))
      .map(([key, itemValue]) => `**${key}:**\n\n${displayValue(itemValue)}`)
      .join("\n\n");
    return content.trim() ? [{ title: String(value[titleKey]), content }] : [];
  });

const parseJsonSections = (value: unknown, fallbackTitle: string): AIResponseSection[] | null => {
  if (Array.isArray(value)) return recordsToSections(value, fallbackTitle);
  if (!isRecord(value)) return null;

  const entries = Object.entries(value);
  if (entries.length === 1) {
    const [key, nested] = entries[0];
    if (/^(response|result|data|answer|sections|categories)$/i.test(key)) {
      const nestedSections = parseJsonSections(nested, fallbackTitle);
      if (nestedSections?.length) return nestedSections;
    }
  }

  return entries.flatMap(([key, itemValue]) => {
    if (isEmptyValue(itemValue)) return [];
    if (
      Array.isArray(itemValue) &&
      itemValue.length > 0 &&
      itemValue.every((item) => isRecord(item) && titleKeyFor(item))
    ) {
      return recordsToSections(itemValue, fallbackTitle);
    }
    if (isRecord(itemValue) && titleKeyFor(itemValue)) {
      return recordsToSections([itemValue], fallbackTitle);
    }
    const content = displayValue(itemValue);
    return content.trim() ? [{ title: key, content }] : [];
  });
};

interface MarkdownMarker {
  index: number;
  level: number;
  title: string;
}

const markdownMarkers = (lines: string[]): MarkdownMarker[] => {
  const markers: MarkdownMarker[] = [];
  let fence: string | null = null;

  lines.forEach((line, index) => {
    const fenceMatch = line.match(/^\s*(`{3,}|~{3,})/);
    if (fenceMatch) {
      const marker = fenceMatch[1][0];
      if (!fence) fence = marker;
      else if (fence === marker) fence = null;
      return;
    }
    if (fence) return;

    const heading = line.match(/^\s{0,3}(#{1,6})\s+(.+?)\s*#*\s*$/);
    if (heading) {
      markers.push({ index, level: heading[1].length, title: heading[2].trim() });
      return;
    }

    const boldLabel = line.match(/^\s*(?:\d+[.)]\s+)?(?:\*\*([^*\n]+)\*\*|__([^_\n]+)__)\s*:?\s*$/);
    const plainLabel = line.match(/^\s*(?:\d+[.)]\s+)?([\p{L}][^:]{0,79}):\s*$/u);
    const title = boldLabel?.[1] || boldLabel?.[2] || plainLabel?.[1];
    if (title) markers.push({ index, level: 2, title: title.trim() });
  });

  return markers;
};

const parseMarkdownSections = (text: string, fallbackTitle: string): AIResponseSection[] => {
  const lines = text.split("\n");
  const markers = markdownMarkers(lines);
  if (!markers.length) return [{ title: fallbackTitle, content: text.trim() }];

  const markdownLevels = markers.filter((marker) => /^\s{0,3}#{1,6}\s+/.test(lines[marker.index]));
  const selectedLevel = markdownLevels.some((marker) => marker.level === 2)
    ? 2
    : markdownLevels.some((marker) => marker.level === 1)
      ? 1
      : markdownLevels.length
        ? Math.min(...markdownLevels.map((marker) => marker.level))
        : 2;
  const selectedMarkers = markers.filter(
    (marker) => marker.level === selectedLevel || (!markdownLevels.length && marker.level === 2),
  );

  if (!selectedMarkers.length) return [{ title: fallbackTitle, content: text.trim() }];

  const sections: AIResponseSection[] = [];
  const preamble = lines.slice(0, selectedMarkers[0].index).join("\n").trim();
  if (preamble) sections.push({ title: fallbackTitle, content: preamble });

  selectedMarkers.forEach((marker, index) => {
    const end = selectedMarkers[index + 1]?.index ?? lines.length;
    const content = lines.slice(marker.index + 1, end).join("\n").trim();
    if (content) sections.push({ title: marker.title, content });
  });

  return sections.length ? sections : [{ title: fallbackTitle, content: text.trim() }];
};

export const parseAIResponseSections = (rawResponse: string, fallbackTitle: string): AIResponseSection[] => {
  const text = rawResponse.trim();
  if (!text) return [];

  const jsonCandidate = text
    .replace(/^```(?:json)?\s*/i, "")
    .replace(/\s*```$/, "")
    .trim();
  if (jsonCandidate.startsWith("{") || jsonCandidate.startsWith("[")) {
    try {
      const sections = parseJsonSections(JSON.parse(jsonCandidate), fallbackTitle);
      if (sections?.length) return sections;
    } catch {
      // Invalid or partial JSON is displayed as Markdown/text instead.
    }
  }

  return parseMarkdownSections(text, fallbackTitle);
};