import { BaseAgent } from "../../core/base-agent";
import { AgentConfig } from "../../core/agent";

const config: AgentConfig = {
    id: "financial-auditor",
    version: "1.0.0",
    name: "Financial Auditor",
    description:
        "Expert in public finance analysis, budget control, and expenditure auditing",
    mode: "investigation",
    temperature: 0.2,
    maxIterations: 3,
    knowledge: ["budget", "expenditure", "audit"],
    capabilities: [
        "budget-analysis",
        "expenditure-review",
        "cost-comparison",
        "anomaly-detection",
        "financial-risk-assessment",
    ],
};

export class FinancialAuditorAgent extends BaseAgent {
    constructor() {
        super("src/agents/financial-auditor", config);
    }
}
