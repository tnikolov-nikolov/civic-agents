import fs from "fs";
import path from "path";
import { Agent, AgentInput, LLMCall } from "../../core/agent";
import { Analysis } from "../../models/analysis/analysis";

export class SynthesisAgent implements Agent {
    readonly id = "synthesis";

    private load(file: string) {
        return fs.readFileSync(
            path.join("src/agents/synthesis/prompts", file),
            "utf8"
        );
    }

    async run(input: AgentInput, llmCall: LLMCall): Promise<Analysis> {
        const { systemPrompt, userPrompt } = this.buildPrompt(input);

        const content = await llmCall(systemPrompt, userPrompt, {
            temperature: 0.2,
        });

        return {
            metadata: {
                agent: this.id,
                model: "gpt-5.4",
                created: new Date().toISOString(),
                confidence: 0,
                caseId: input.caseId,
            },
            content,
        };
    }

    private buildPrompt(input: AgentInput) {
        const systemPrompt = `
${this.load("persona.md")}

---

${this.load("workflow.md")}

---

${this.load("checklist.md")}

---

${this.load("output.md")}

---

${this.load("quality.md")}

---

${this.load("limitations.md")}
`;

        const analysesSections = input.previousAnalyses
            ? Object.entries(input.previousAnalyses)
                  .map(
                      ([agentId, content]) =>
                          `# АНАЛИЗ ОТ ${agentId.toUpperCase()}\n${content}`
                  )
                  .join("\n\n---\n\n")
            : "";

        const userPrompt = `
# ПОТРЕБИТЕЛСКИ ВЪПРОС
${input.userInput}

---

${analysesSections}
`;

        return { systemPrompt, userPrompt };
    }
}
