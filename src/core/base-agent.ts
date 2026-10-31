import fs from "fs";
import path from "path";
import { Agent, AgentConfig, AgentInput, LLMCall } from "./agent";
import { Analysis } from "../models/analysis/analysis";
import { loadKnowledge, selectKnowledge } from "./knowledge-selector";

function loadFile(file: string): string {
    return fs.readFileSync(path.resolve(file), "utf8");
}

const MAX_DOCUMENT_CONTEXT_CHARS = 60_000;

export abstract class BaseAgent implements Agent {
    readonly id: string;
    protected readonly config: AgentConfig;

    constructor(
        protected readonly agentPath: string,
        config: AgentConfig
    ) {
        this.id = config.id;
        this.config = config;
    }

    async run(input: AgentInput, llmCall: LLMCall): Promise<Analysis> {
        const { systemPrompt, userPrompt } = this.buildPrompt(input);

        const content = await llmCall(systemPrompt, userPrompt, {
            temperature: this.config.temperature,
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

    protected buildPrompt(input: AgentInput): {
        systemPrompt: string;
        userPrompt: string;
    } {
        const persona = loadFile(`${this.agentPath}/prompts/persona.md`);
        const workflow = loadFile(`${this.agentPath}/prompts/workflow.md`);
        const checklist = loadFile(`${this.agentPath}/prompts/checklist.md`);
        const output = loadFile(`${this.agentPath}/prompts/output.md`);
        const quality = loadFile(`${this.agentPath}/prompts/quality.md`);
        const limitations = loadFile(`${this.agentPath}/prompts/limitations.md`);

        const knowledge = this.loadKnowledge(input);
        const caseSection = this.buildCaseSection(input);

        const systemPrompt = `
${persona}

--------------------------------------------------

# МЕТОДОЛОГИЯ

${workflow}

--------------------------------------------------

# КОНТРОЛЕН СПИСЪК

${checklist}

--------------------------------------------------

# ФОРМАТ НА ОТГОВОРА

${output}

--------------------------------------------------

# СТАНДАРТ ЗА КАЧЕСТВО

${quality}

--------------------------------------------------

# ОГРАНИЧЕНИЯ

${limitations}

--------------------------------------------------

# ЗНАНИЯ

${knowledge}

--------------------------------------------------

${caseSection}

--------------------------------------------------

Работиш по този казус.

Не игнорирай вече съществуващите факти.

Ако новата информация противоречи на вече известните факти, посочи противоречието.

Ако липсва критична информация, първо задай уточняващи въпроси.

Не измисляй факти.

Използвай историята на казуса при анализа.
`;

        return { systemPrompt, userPrompt: input.userInput };
    }

    protected loadKnowledge(input: AgentInput): string {
        const knowledgeFiles = selectKnowledge(input.userInput, this.agentPath);

        const agentKnowledgePath = path.join(this.agentPath, "knowledge");
        const agentKnowledge: string[] = [];

        if (fs.existsSync(agentKnowledgePath)) {
            const files = fs.readdirSync(agentKnowledgePath, {
                recursive: true,
            }) as string[];

            for (const file of files) {
                const full = path.join(agentKnowledgePath, file);
                if (fs.statSync(full).isFile() && file.endsWith(".md")) {
                    agentKnowledge.push(
                        fs.readFileSync(full, "utf8")
                    );
                }
            }
        }

        const globalKnowledge = loadKnowledge(knowledgeFiles);

        return [globalKnowledge, ...agentKnowledge]
            .filter(Boolean)
            .join("\n\n---\n\n");
    }

    protected buildCaseSection(input: AgentInput): string {
        const ctx = input.caseContext;
        const parts: string[] = [];

        parts.push("# АКТИВЕН КАЗУС");

        if (ctx.metadata) {
            parts.push(`## Метаданни\n\n${ctx.metadata}`);
        }
        if (ctx.facts) {
            parts.push(`## Факти\n\n${ctx.facts}`);
        }
        if (ctx.timeline) {
            parts.push(`## Хронология\n\n${ctx.timeline}`);
        }
        if (ctx.strategy) {
            parts.push(`## Стратегия\n\n${ctx.strategy}`);
        }
        if (ctx.questions) {
            parts.push(`## Отворени въпроси\n\n${ctx.questions}`);
        }
        if (ctx.analysis) {
            parts.push(`## Предишен анализ\n\n${ctx.analysis}`);
        }
        if (ctx.history) {
            parts.push(`## История\n\n${ctx.history}`);
        }
        if (ctx.todos) {
            parts.push(`## Следващи действия\n\n${ctx.todos}`);
        }
        if (ctx.risks) {
            parts.push(`## Рискове\n\n${ctx.risks}`);
        }

        if (ctx.documents && ctx.documents.length > 0) {
            let remainingChars = MAX_DOCUMENT_CONTEXT_CHARS;
            const docsSection = ctx.documents
                .map((d) => {
                    if (remainingChars <= 0) return "";

                    const content = d.content.slice(0, remainingChars);
                    remainingChars -= content.length;
                    const truncated = content.length < d.content.length;
                    return `### ${d.path}\n\n${content}${
                        truncated
                            ? "\n\n[Документът е съкратен поради ограничение на контекста.]"
                            : ""
                    }`;
                })
                .filter(Boolean)
                .join("\n\n---\n\n");
            parts.push(`## Документи\n\n${docsSection}`);
        }

        if (input.previousAnalyses) {
            for (const [agentId, content] of Object.entries(
                input.previousAnalyses
            )) {
                parts.push(
                    `## Анализ от ${agentId}\n\n${content}`
                );
            }
        }

        return parts.join("\n\n--------------------------------------------------\n\n");
    }
}
