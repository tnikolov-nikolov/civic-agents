import fs from "fs";
import path from "path";

interface KnowledgeSignal {
  keywords: string[];
  files: string[];
}

interface KnowledgeMap {
  signals: Record<string, KnowledgeSignal>;
}

const FALLBACK_MAP: Record<string, KnowledgeSignal> = {
  zdoi: {
    keywords: ["здо", "информация", "достъп", "обществена информация"],
    files: [
      "knowledge/zdoi/overview.md",
      "knowledge/zdoi/refusals.md",
      "knowledge/zdoi/appeals.md",
    ],
  },
  apk: {
    keywords: ["обжалване", "жалба", "административен", "акт"],
    files: [
      "knowledge/apk/appeals.md",
      "knowledge/apk/deadlines.md",
      "knowledge/apk/competence.md",
    ],
  },
  zut: {
    keywords: ["улица", "ремонт", "строеж", "планиране"],
    files: [
      "knowledge/zut/overview.md",
      "knowledge/zut/construction.md",
    ],
  },
};

export function loadKnowledgeMap(agentPath: string): Record<string, KnowledgeSignal> {
  const mapFile = path.resolve(agentPath, "knowledge-map.yaml");

  if (!fs.existsSync(mapFile)) {
    return FALLBACK_MAP;
  }

  const content = fs.readFileSync(mapFile, "utf8");
  const signals: Record<string, KnowledgeSignal> = {};

  // Simple YAML parser for our flat structure
  let currentKey = "";
  let currentSection: "keywords" | "files" | "" = "";

  for (const line of content.split("\n")) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;

    // Match top-level signal key (e.g., "  zdoi:")
    const signalMatch = trimmed.match(/^(\w+):$/);
    if (signalMatch && !["signals", "keywords", "files"].includes(signalMatch[1])) {
      currentKey = signalMatch[1];
      signals[currentKey] = { keywords: [], files: [] };
      currentSection = "";
      continue;
    }

    if (trimmed === "keywords:") {
      currentSection = "keywords";
      continue;
    }

    if (trimmed === "files:") {
      currentSection = "files";
      continue;
    }

    // Match list items
    const itemMatch = trimmed.match(/^- (.+)$/);
    if (itemMatch && currentKey && currentSection) {
      signals[currentKey][currentSection].push(itemMatch[1]);
    }
  }

  return Object.keys(signals).length > 0 ? signals : FALLBACK_MAP;
}

export function selectKnowledge(query: string, agentPath?: string): string[] {
  const map = agentPath
    ? loadKnowledgeMap(agentPath)
    : FALLBACK_MAP;

  const q = query.toLowerCase();
  const selected: string[] = [];

  for (const signal of Object.values(map)) {
    if (signal.keywords.some((kw) => q.includes(kw))) {
      selected.push(...signal.files);
    }
  }

  return Array.from(new Set(selected));
}

export function loadKnowledge(files: string[]): string {
  return files
    .map((file) => {
      try {
        return fs.readFileSync(path.resolve(file), "utf-8");
      } catch {
        return "";
      }
    })
    .filter(Boolean)
    .join("\n\n");
}
