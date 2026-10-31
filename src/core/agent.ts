import { Analysis } from "../models/analysis/analysis";
import { CaseContext } from "./case-loader";

export interface AgentInput {
    caseId: string;
    userInput: string;
    caseContext: CaseContext;
    previousAnalyses?: Record<string, string>;
}

export interface AgentConfig {
    id: string;
    version: string;
    name: string;
    description: string;
    mode: string;
    temperature: number;
    maxIterations: number;
    knowledge: string[];
    capabilities: string[];
}

export interface LLMCall {
    (system: string, user: string, options?: LLMOptions): Promise<string>;
}

export interface LLMOptions {
    model?: string;
    temperature?: number;
    maxTokens?: number;
}

export interface Agent {
    readonly id: string;
    run(input: AgentInput, llmCall: LLMCall): Promise<Analysis>;
}
