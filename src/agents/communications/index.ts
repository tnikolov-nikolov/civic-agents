import { BaseAgent } from "../../core/base-agent";
import { AgentConfig } from "../../core/agent";

const config: AgentConfig = {
    id: "communications",
    version: "1.0.0",
    name: "Communications Specialist",
    description: "Expert in civic communications with municipalities",
    mode: "investigation",
    temperature: 0.3,
    maxIterations: 3,
    knowledge: ["zdoi", "administrative-letters"],
    capabilities: [
        "letter-drafting",
        "tone-analysis",
        "municipal-communication",
        "zdoi-requests",
    ],
};

export class CommunicationsAgent extends BaseAgent {
    constructor() {
        super("src/agents/communications", config);
    }
}
