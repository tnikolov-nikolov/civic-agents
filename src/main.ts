import { AgentRegistry } from "./core/agent-registry";
import { AnalysisStore } from "./services/analysis-store";
import { Orchestrator } from "./core/orchestrator";
import { callLLM } from "./core/llm";

export function createOrchestrator(): Orchestrator {
    const registry = AgentRegistry.loadAll("src/agents");
    const store = new AnalysisStore("src/cases");
    return new Orchestrator(registry, store);
}

export { AgentRegistry, AnalysisStore, Orchestrator, callLLM };
export { runAgent, runAllAgents } from "./core/agent-runner";
