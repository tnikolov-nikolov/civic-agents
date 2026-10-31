import { AgentRegistry } from "./agent-registry";
import { LLMCall } from "./agent";
import { AnalysisStore } from "../services/analysis-store";
import { loadCase } from "./case-loader";
import { Analysis } from "../models/analysis/analysis";

/**
 * Phase 1: Independent domain analysis (parallel)
 * Phase 2: Cross-validation — each agent re-runs with all others' findings (parallel)
 * Phase 3: Synthesis — unified strategy from validated analyses
 * Phase 4: Communications — citizen-facing output with full context
 */

const DOMAIN_AGENTS = [
    "administrative-lawyer",
    "architect",
    "traffic-engineer",
    "urban-planner",
];

export interface OrchestratorOptions {
    crossValidation?: boolean;
}

export interface OrchestratorResult {
    phase1: Record<string, Analysis>;
    phase2: Record<string, Analysis> | null;
    synthesis: Analysis;
    communications: Analysis;
}

export class Orchestrator {
    constructor(
        private registry: AgentRegistry,
        private store: AnalysisStore
    ) {}

    async run(
        caseId: string,
        userInput: string,
        llmCall: LLMCall,
        options: OrchestratorOptions = {}
    ): Promise<OrchestratorResult> {
        const { crossValidation = true } = options;
        const caseContext = await loadCase(caseId);

        // ── Phase 1: Independent domain analyses (parallel) ──
        console.log("[Phase 1] Running domain agents in parallel...");

        const domainIds = DOMAIN_AGENTS.filter((id) =>
            this.registry.has(id)
        );

        const phase1Results = await Promise.all(
            domainIds.map((id) =>
                this.registry.get(id).run(
                    { caseId, userInput, caseContext },
                    llmCall
                )
            )
        );

        const phase1: Record<string, Analysis> = {};
        const phase1Content: Record<string, string> = {};

        for (let i = 0; i < domainIds.length; i++) {
            phase1[domainIds[i]] = phase1Results[i];
            phase1Content[domainIds[i]] = phase1Results[i].content;
            this.store.save(phase1Results[i]);
        }

        // ── Phase 2: Cross-validation (parallel, optional) ──
        let phase2: Record<string, Analysis> | null = null;
        let synthesisInput: Record<string, string>;

        if (crossValidation) {
            console.log("[Phase 2] Cross-validation — agents review each other's findings...");

            const phase2Results = await Promise.all(
                domainIds.map((id) => {
                    const otherAnalyses: Record<string, string> = {};
                    for (const [agentId, content] of Object.entries(phase1Content)) {
                        if (agentId !== id) {
                            otherAnalyses[agentId] = content;
                        }
                    }

                    return this.registry.get(id).run(
                        {
                            caseId,
                            userInput,
                            caseContext,
                            previousAnalyses: otherAnalyses,
                        },
                        llmCall
                    );
                })
            );

            phase2 = {};
            synthesisInput = {};

            for (let i = 0; i < domainIds.length; i++) {
                phase2[domainIds[i]] = phase2Results[i];
                synthesisInput[domainIds[i]] = phase2Results[i].content;
                this.store.save(phase2Results[i]);
            }
        } else {
            console.log("[Phase 2] Skipped (cross-validation disabled)");
            synthesisInput = phase1Content;
        }

        // ── Phase 3: Synthesis ──
        console.log("[Phase 3] Synthesis — merging analyses...");

        const synthesis = await this.registry.get("synthesis").run(
            {
                caseId,
                userInput,
                caseContext,
                previousAnalyses: synthesisInput,
            },
            llmCall
        );

        this.store.save(synthesis);

        // ── Phase 4: Communications ──
        console.log("[Phase 4] Communications — preparing citizen-facing output...");

        const communications = await this.registry.get("communications").run(
            {
                caseId,
                userInput,
                caseContext,
                previousAnalyses: {
                    ...synthesisInput,
                    synthesis: synthesis.content,
                },
            },
            llmCall
        );

        this.store.save(communications);

        return { phase1, phase2, synthesis, communications };
    }

    async runSingleAgent(
        agentId: string,
        caseId: string,
        userInput: string,
        llmCall: LLMCall
    ): Promise<Analysis> {
        const caseContext = await loadCase(caseId);

        const result = await this.registry.get(agentId).run(
            { caseId, userInput, caseContext },
            llmCall
        );

        this.store.save(result);
        return result;
    }
}
