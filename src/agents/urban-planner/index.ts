import { BaseAgent } from "../../core/base-agent";
import { AgentConfig } from "../../core/agent";

const config: AgentConfig = {
    id: "urban-planner",
    version: "1.0.0",
    name: "Urban Planner",
    description: "Expert in urban planning and public space design",
    mode: "investigation",
    temperature: 0.3,
    maxIterations: 3,
    knowledge: ["urban-design", "public-space", "sustainability"],
    capabilities: [
        "urban-analysis",
        "public-space-review",
        "community-impact",
        "walkability",
        "placemaking",
    ],
};

export class UrbanPlannerAgent extends BaseAgent {
    constructor() {
        super("src/agents/urban-planner", config);
    }
}
