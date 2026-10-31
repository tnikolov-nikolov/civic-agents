import { AgentRegistry } from "./agent-registry";
import { AnalysisStore } from "../services/analysis-store";
import { Orchestrator } from "./orchestrator";
import { callLLM } from "./llm";
import { loadCase } from "./case-loader";

export async function runAgent(
    agentPath: string,
    caseId: string,
    userInput: string
): Promise<string> {
    const registry = AgentRegistry.loadAll("src/agents");
    const store = new AnalysisStore("src/cases");

    // Determine agent id from path
    const agentId = agentPath.split("/").pop() ?? agentPath;
    const caseContext = await loadCase(caseId);

    const agent = registry.get(agentId);
    const result = await agent.run(
        { caseId, userInput, caseContext },
        callLLM
    );

    store.save(result);
    return result.content;
}

export async function runAllAgents(
    caseId: string,
    userInput: string
) {
    const registry = AgentRegistry.loadAll("src/agents");
    const store = new AnalysisStore("src/cases");
    const orchestrator = new Orchestrator(registry, store);

    return orchestrator.run(caseId, userInput, callLLM);
}
