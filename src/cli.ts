import { createOrchestrator } from "./main";
import { callLLM } from "./core/llm";
import { AgentRegistry } from "./core/agent-registry";
import { AnalysisStore } from "./services/analysis-store";
import { loadCase } from "./core/case-loader";

async function main() {
    const args = process.argv.slice(2);

    let caseId = "";
    let agentId = "";
    let query = "";
    let skipValidation = false;

    for (let i = 0; i < args.length; i++) {
        switch (args[i]) {
            case "--case":
                caseId = args[++i];
                break;
            case "--agent":
                agentId = args[++i];
                break;
            case "--query":
                query = args[++i];
                break;
            case "--skip-validation":
                skipValidation = true;
                break;
        }
    }

    if (!caseId) {
        console.error("Usage: tsx src/cli.ts --case <caseId> [--agent <agentId>] [--query <query>]");
        console.error("");
        console.error("Options:");
        console.error("  --case    Case ID (required), e.g. 2026-001-vinarska");
        console.error("  --agent   Run single agent: administrative-lawyer | architect | communications | traffic-engineer | urban-planner | synthesis");
        console.error("  --query   User query (reads from case questions.md if omitted)");
        console.error("  --skip-validation  Skip Phase 2 cross-validation (faster, cheaper)");
        process.exit(1);
    }

    if (!query) {
        const caseContext = await loadCase(caseId);
        query = caseContext.questions || "Анализирай казуса.";
    }

    console.log(`Case:  ${caseId}`);
    console.log(`Agent: ${agentId || "all (orchestrated)"}`);
    console.log(`Query: ${query.slice(0, 100)}...`);
    console.log("---");

    if (agentId) {
        // Single agent mode
        const registry = AgentRegistry.loadAll("src/agents");
        const store = new AnalysisStore("src/cases");
        const caseContext = await loadCase(caseId);
        const agent = registry.get(agentId);

        console.log(`Running ${agent.id}...`);
        const result = await agent.run(
            { caseId, userInput: query, caseContext },
            callLLM
        );
        store.save(result);

        console.log("\n=== RESULT ===\n");
        console.log(result.content);
    } else {
        // Full orchestration (4-phase pipeline)
        const orchestrator = createOrchestrator();

        const phases = skipValidation ? 3 : 4;
        console.log(`Running ${phases}-phase pipeline${skipValidation ? " (no cross-validation)" : ""}...\n`);
        const result = await orchestrator.run(caseId, query, callLLM, {
            crossValidation: !skipValidation,
        });

        console.log("\n========== PHASE 1: INDEPENDENT ANALYSES ==========\n");
        for (const [agentId, analysis] of Object.entries(result.phase1)) {
            console.log(`--- ${agentId.toUpperCase()} ---\n`);
            console.log(analysis.content);
            console.log("");
        }

        if (result.phase2) {
            console.log("\n========== PHASE 2: CROSS-VALIDATED ANALYSES ==========\n");
            for (const [agentId, analysis] of Object.entries(result.phase2)) {
                console.log(`--- ${agentId.toUpperCase()} (validated) ---\n`);
                console.log(analysis.content);
                console.log("");
            }
        }

        console.log("\n========== PHASE 3: SYNTHESIS ==========\n");
        console.log(result.synthesis.content);

        console.log("\n========== PHASE 4: COMMUNICATIONS ==========\n");
        console.log(result.communications.content);
    }
}

main().catch((err) => {
    console.error("Error:", err);
    process.exit(1);
});
