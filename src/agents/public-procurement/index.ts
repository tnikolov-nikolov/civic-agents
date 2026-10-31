import { BaseAgent } from "../../core/base-agent";
import { AgentConfig } from "../../core/agent";

const config: AgentConfig = {
    id: "public-procurement",
    version: "1.0.0",
    name: "Public Procurement Specialist",
    description:
        "Expert in public procurement procedures, contract compliance and irregularity detection",
    mode: "investigation",
    temperature: 0.2,
    maxIterations: 3,
    knowledge: ["zop", "contracts", "irregularities"],
    capabilities: [
        "procurement-analysis",
        "contract-review",
        "irregularity-detection",
        "competition-assessment",
        "execution-monitoring",
    ],
};

export class PublicProcurementAgent extends BaseAgent {
    constructor() {
        super("src/agents/public-procurement", config);
    }
}
