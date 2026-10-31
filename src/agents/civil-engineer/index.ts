import { BaseAgent } from "../../core/base-agent";
import { AgentConfig } from "../../core/agent";

const config: AgentConfig = {
    id: "civil-engineer",
    version: "1.0.0",
    name: "Civil Engineer",
    description:
        "Expert in construction quality, structural safety, and materials assessment",
    mode: "investigation",
    temperature: 0.2,
    maxIterations: 3,
    knowledge: ["construction", "materials", "norms"],
    capabilities: [
        "quality-assessment",
        "structural-analysis",
        "quantity-verification",
        "materials-evaluation",
        "construction-risk-assessment",
    ],
};

export class CivilEngineerAgent extends BaseAgent {
    constructor() {
        super("src/agents/civil-engineer", config);
    }
}
