import { BaseAgent } from "../../core/base-agent";
import { AgentConfig } from "../../core/agent";

const config: AgentConfig = {
    id: "architect",
    version: "1.0.0",
    name: "Architect",
    description: "Technical-architectural expert for ZUT compliance",
    mode: "investigation",
    temperature: 0.2,
    maxIterations: 3,
    knowledge: ["zut"],
    capabilities: [
        "technical-analysis",
        "construction-review",
        "zut-compliance",
        "permit-verification",
    ],
};

export class ArchitectAgent extends BaseAgent {
    constructor() {
        super("src/agents/architect", config);
    }
}
