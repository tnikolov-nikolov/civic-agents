import fs from "fs";
import path from "path";
import { Agent } from "./agent";
import { LawyerAgent } from "../agents/administrative-lawyer/index";
import { ArchitectAgent } from "../agents/architect/index";
import { CommunicationsAgent } from "../agents/communications/index";
import { TrafficEngineerAgent } from "../agents/traffic-engineer/index";
import { UrbanPlannerAgent } from "../agents/urban-planner/index";
import { SynthesisAgent } from "../agents/synthesis/index";

const AGENT_CONSTRUCTORS: Record<string, () => Agent> = {
    "administrative-lawyer": () => new LawyerAgent(),
    architect: () => new ArchitectAgent(),
    communications: () => new CommunicationsAgent(),
    "traffic-engineer": () => new TrafficEngineerAgent(),
    "urban-planner": () => new UrbanPlannerAgent(),
    synthesis: () => new SynthesisAgent(),
};

export class AgentRegistry {
    private agents = new Map<string, Agent>();

    register(agent: Agent): void {
        this.agents.set(agent.id, agent);
    }

    get(id: string): Agent {
        const agent = this.agents.get(id);
        if (!agent) {
            throw new Error(`Agent '${id}' not registered.`);
        }
        return agent;
    }

    getAll(): Agent[] {
        return Array.from(this.agents.values());
    }

    has(id: string): boolean {
        return this.agents.has(id);
    }

    static loadAll(agentsDir = "src/agents"): AgentRegistry {
        const registry = new AgentRegistry();

        const resolved = path.resolve(agentsDir);
        if (!fs.existsSync(resolved)) {
            return registry;
        }

        const entries = fs.readdirSync(resolved, { withFileTypes: true });

        for (const entry of entries) {
            if (!entry.isDirectory()) continue;

            const agentId = entry.name;
            const factory = AGENT_CONSTRUCTORS[agentId];

            if (factory) {
                registry.register(factory());
            }
        }

        return registry;
    }
}
