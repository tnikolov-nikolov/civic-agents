export interface Analysis {
    metadata: AnalysisMetadata;
    content: string;
}

export interface AnalysisMetadata {
    agent: string;
    model: string;
    created: string;
    confidence: number;
    summary?: string;
    caseId: string;
}
