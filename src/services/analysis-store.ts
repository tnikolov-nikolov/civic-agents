import fs from "fs";
import path from "path";

import { Analysis } from "../models/analysis/analysis";

export class AnalysisStore {

    constructor(private readonly root = "cases") {}

    save(analysis: Analysis): void {

        const { metadata, content } = analysis;

        const agentFolder = this.getAgentFolder(
            metadata.caseId,
            metadata.agent
        );

        const historyFolder = path.join(agentFolder, "history");

        fs.mkdirSync(historyFolder, { recursive: true });

        const currentFile = path.join(agentFolder, "current.json");
        const indexFile = path.join(agentFolder, "index.json");

        // Archive old current
        if (fs.existsSync(currentFile)) {

            const old = JSON.parse(
                fs.readFileSync(currentFile, "utf8")
            );

            const timestamp = this.timestamp();

            const archiveFile = path.join(
                historyFolder,
                `${timestamp}.json`
            );

            fs.writeFileSync(
                archiveFile,
                JSON.stringify(old, null, 2),
                "utf8"
            );

            this.appendIndex(indexFile, {
                file: `history/${timestamp}.json`,
                created: timestamp,
                confidence: old.metadata?.confidence,
                summary: old.metadata?.summary
            });
        }

        const enriched = {
            metadata: {
                ...metadata,
                created: new Date().toISOString()
            },
            content
        };

        fs.writeFileSync(
            currentFile,
            JSON.stringify(enriched, null, 2),
            "utf8"
        );
    }

    getCurrent(caseId: string, agent: string): Analysis | null {

        const file = path.join(
            this.getAgentFolder(caseId, agent),
            "current.json"
        );

        if (!fs.existsSync(file)) {
            return null;
        }

        return JSON.parse(
            fs.readFileSync(file, "utf8")
        );
    }

    getHistory(caseId: string, agent: string) {

        const indexFile = path.join(
            this.getAgentFolder(caseId, agent),
            "index.json"
        );

        if (!fs.existsSync(indexFile)) {
            return [];
        }

        return JSON.parse(
            fs.readFileSync(indexFile, "utf8")
        );
    }

    private appendIndex(file: string, entry: any) {

        let index: any[] = [];

        if (fs.existsSync(file)) {
            index = JSON.parse(fs.readFileSync(file, "utf8"));
        }

        index.unshift(entry);

        fs.writeFileSync(
            file,
            JSON.stringify(index, null, 2),
            "utf8"
        );
    }

    private getAgentFolder(caseId: string, agent: string) {
        return path.join(
            this.root,
            caseId,
            "analysis",
            agent
        );
    }

    private timestamp(): string {
        return new Date()
            .toISOString()
            .replace(/[:.]/g, "-");
    }
}
