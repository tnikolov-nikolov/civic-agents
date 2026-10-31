import fs from "fs";
import path from "path";
import { loadDocuments, DocumentEntry } from "./document-loader";

export interface CaseContext {
  id: string;
  metadata: string;
  facts: string;
  timeline: string;
  questions: string;
  strategy: string;
  history: string;
  todos: string;
  risks: string;
  analysis: string;
  documents: DocumentEntry[];
}

function readIfExists(filePath: string): string {
  if (!fs.existsSync(filePath)) {
    return "";
  }

  return fs.readFileSync(filePath, "utf8");
}

export async function loadCase(caseId: string): Promise<CaseContext> {
  const root = path.resolve("src/cases", caseId);

  if (!fs.existsSync(root)) {
    throw new Error(`Case '${caseId}' not found.`);
  }

  const documents = await loadDocuments(path.join(root, "docs"));

  return {
    id: caseId,

    metadata: readIfExists(path.join(root, "case.yaml")),

    facts: readIfExists(path.join(root, "facts.md")),

    timeline: readIfExists(path.join(root, "timeline.md")),

    questions: readIfExists(path.join(root, "questions.md")),

    strategy: readIfExists(path.join(root, "strategy.md")),

    history: readIfExists(path.join(root, "history.md")),

    todos: readIfExists(path.join(root, "todo.md")),

    risks: readIfExists(path.join(root, "risks.md")),

    analysis: readIfExists(
      path.join(root, "analysis", "lawyer.md")
    ),

    documents,
  };
}
