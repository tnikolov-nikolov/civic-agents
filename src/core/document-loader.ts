import fs from "fs";
import path from "path";
import { createRequire } from "module";
import mammoth from "mammoth";
import WordExtractor from "word-extractor";

const require = createRequire(import.meta.url);
const { PDFParse } = require("pdf-parse") as { PDFParse: new (opts: { data: Buffer }) => { getText: () => Promise<{ text: string }> } };

export interface DocumentEntry {
    path: string;
    content: string;
}

const SUPPORTED_EXTENSIONS = new Set([".pdf", ".doc", ".docx", ".txt", ".md"]);

export async function loadDocuments(docsDir: string): Promise<DocumentEntry[]> {
    if (!fs.existsSync(docsDir)) {
        return [];
    }

    const files = collectFiles(docsDir);
    const entries: DocumentEntry[] = [];

    for (const filePath of files) {
        const ext = path.extname(filePath).toLowerCase();
        if (!SUPPORTED_EXTENSIONS.has(ext)) continue;

        try {
            const content = await extractText(filePath, ext);
            if (content.trim()) {
                const relativePath = path.relative(docsDir, filePath);
                entries.push({ path: relativePath, content: content.trim() });
            }
        } catch (err) {
            const rel = path.relative(docsDir, filePath);
            console.warn(`[docs] Failed to extract: ${rel} — ${(err as Error).message}`);
        }
    }

    return entries.sort((a, b) => a.path.localeCompare(b.path));
}

function collectFiles(dir: string): string[] {
    const results: string[] = [];

    const entries = fs.readdirSync(dir, { withFileTypes: true });
    for (const entry of entries) {
        const full = path.join(dir, entry.name);
        if (entry.isDirectory()) {
            results.push(...collectFiles(full));
        } else if (entry.isFile()) {
            results.push(full);
        }
    }

    return results;
}

async function extractText(filePath: string, ext: string): Promise<string> {
    switch (ext) {
        case ".txt":
        case ".md":
            return fs.readFileSync(filePath, "utf8");

        case ".pdf": {
            const buffer = fs.readFileSync(filePath);
            const parser = new PDFParse({ data: buffer });
            const result = await parser.getText();
            return result.text;
        }

        case ".docx": {
            const result = await mammoth.extractRawText({ path: filePath });
            return result.value;
        }

        case ".doc": {
            const extractor = new WordExtractor();
            const doc = await extractor.extract(filePath);
            return doc.getBody();
        }

        default:
            return "";
    }
}
