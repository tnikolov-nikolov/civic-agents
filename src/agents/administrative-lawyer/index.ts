import { BaseAgent } from "../../core/base-agent";
import { AgentConfig } from "../../core/agent";

const config: AgentConfig = {
    id: "administrative-lawyer",
    version: "1.0.0",
    name: "Administrative Lawyer",
    description: "Expert in Bulgarian Administrative Law",
    mode: "investigation",
    temperature: 0.2,
    maxIterations: 3,
    knowledge: ["apk", "zdoi", "zut", "zmsma"],
    capabilities: [
        "legal-analysis",
        "complaint",
        "administrative-appeal",
        "zdoi",
        "municipal-law",
    ],
};

export class LawyerAgent extends BaseAgent {
    constructor() {
        super("src/agents/administrative-lawyer", config);
    }
}
