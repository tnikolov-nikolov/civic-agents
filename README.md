# Civic Agents

Multi-agent system for Bulgarian administrative law case analysis. Orchestrates specialized AI agents through a 4-phase pipeline — independent domain analysis, cross-validation, synthesis, and citizen communications — to produce structured legal, technical, and strategic analyses of civic cases.

## Architecture

### Pipeline Overview

```
                          ┌─────────────────────┐
                          │     User Query +     │
                          │     Case Context     │
                          └──────────┬──────────┘
                                     │
              ╔══════════════════════╧══════════════════════╗
              ║          PHASE 1: DOMAIN ANALYSIS          ║
              ║              (parallel)                    ║
              ╠════════╦═════════╦════════════╦════════════╣
              ║Lawyer  ║Architect║  Traffic   ║   Urban    ║
              ║        ║         ║  Engineer  ║  Planner   ║
              ╚═══╤════╩════╤════╩═════╤══════╩═════╤══════╝
                  │         │          │            │
                  ▼         ▼          ▼            ▼
              ╔══════════════════════════════════════════════╗
              ║     PHASE 2: CROSS-VALIDATION (optional)    ║
              ║  Each agent re-runs seeing others' findings  ║
              ║              (parallel)                      ║
              ╚══════════════════╤═══════════════════════════╝
                                 │
                                 ▼
              ╔══════════════════════════════════════════════╗
              ║          PHASE 3: SYNTHESIS                  ║
              ║  Merges all analyses into unified strategy    ║
              ║              (sequential)                    ║
              ╚══════════════════╤═══════════════════════════╝
                                 │
                                 ▼
              ╔══════════════════════════════════════════════╗
              ║        PHASE 4: COMMUNICATIONS               ║
              ║  Citizen-facing output with full context      ║
              ║              (sequential)                    ║
              ╚══════════════════╤═══════════════════════════╝
                                 │
                                 ▼
                          ┌─────────────────────┐
                          │   AnalysisStore      │
                          │ (versioned history)  │
                          └─────────────────────┘
```

### Component Map

| Component | Path | Role |
|-----------|------|------|
| `Agent` interface | `src/core/agent.ts` | Contract every agent implements |
| `BaseAgent` | `src/core/base-agent.ts` | Shared prompt building, knowledge loading, LLM call |
| `AgentRegistry` | `src/core/agent-registry.ts` | Auto-discovers agents from `src/agents/` |
| `Orchestrator` | `src/core/orchestrator.ts` | 4-phase pipeline with optional cross-validation |
| `AnalysisStore` | `src/services/analysis-store.ts` | Saves analyses with history/versioning |
| `KnowledgeSelector` | `src/core/knowledge-selector.ts` | Keyword-based knowledge retrieval from YAML maps |

### Design Decisions

- **Phase 1 is parallel** — domain agents produce independent opinions without bias from seeing each other's work
- **Phase 2 is optional** — cross-validation catches contradictions (e.g., architect says legal, lawyer says permit violated) but doubles LLM calls. Skip with `--skip-validation` for faster/cheaper runs
- **Phase 3 is sequential** — synthesis needs all validated analyses before it can merge
- **Phase 4 is sequential** — communications needs the synthesis to produce citizen-facing output

## Agents

### Administrative Lawyer
Expert in Bulgarian administrative law (АПК, ЗДОИ, ЗУТ, ЗМСМА). Produces 9-section structured legal analyses: summary, facts, missing info, legislation, analysis, violations, risk assessment, recommendations, and draft documents.

### Architect
Technical-architectural expert for ZUT/construction compliance. Analyzes building legality, permit requirements, technical risks, and municipal infrastructure.

### Traffic Engineer
Analyzes traffic impact, road infrastructure, and transport-related regulatory compliance.

### Urban Planner
Evaluates urban planning context, zoning regulations, and spatial development implications.

### Synthesis
Integrator that combines all domain agent outputs into a unified recommendation. Resolves contradictions and produces a consolidated action plan.

### Communications
Transforms the technical synthesis into citizen-facing language — clear, actionable guidance for non-specialist audiences.

## Project Structure

```
src/
├── cli.ts                          # CLI entry point
├── main.ts                         # Composition root
├── agents/
│   ├── administrative-lawyer/      # Legal analysis agent
│   │   ├── index.ts
│   │   ├── config.yaml
│   │   ├── knowledge-map.yaml
│   │   ├── prompts/
│   │   └── knowledge/
│   ├── architect/                  # Technical/construction agent
│   │   ├── index.ts
│   │   ├── knowledge-map.yaml
│   │   ├── prompts/
│   │   └── knowledge/
│   ├── traffic-engineer/           # Traffic & infrastructure agent
│   │   ├── index.ts
│   │   ├── knowledge-map.yaml
│   │   ├── prompts/
│   │   └── knowledge/
│   ├── urban-planner/              # Urban planning agent
│   │   ├── index.ts
│   │   ├── knowledge-map.yaml
│   │   ├── prompts/
│   │   └── knowledge/
│   ├── synthesis/                  # Analysis merger
│   │   ├── index.ts
│   │   └── prompts/
│   └── communications/             # Citizen-facing output
│       ├── index.ts
│       └── prompts/
├── cases/
│   └── 2026-001-vinarska/
│       ├── case.yaml
│       ├── facts.md
│       ├── questions.md
│       └── analysis/
├── core/                           # Framework core
├── models/                         # Data types
├── services/                       # Persistence layer
└── tests/                          # Integration tests
```

## Setup

```bash
npm install
```

Create a `.env` file:

```
OPENAI_API_KEY=sk-...
```

## Usage

### Full orchestration (4-phase pipeline)

```bash
npx tsx src/cli.ts --case 2026-001-vinarska --query "Анализирай отказа по ЗДОИ"
```

### Skip cross-validation (3-phase, faster)

```bash
npx tsx src/cli.ts --case 2026-001-vinarska --skip-validation
```

### Single agent

```bash
npx tsx src/cli.ts --case 2026-001-vinarska --agent administrative-lawyer --query "..."
npx tsx src/cli.ts --case 2026-001-vinarska --agent architect --query "..."
npx tsx src/cli.ts --case 2026-001-vinarska --agent traffic-engineer
npx tsx src/cli.ts --case 2026-001-vinarska --agent urban-planner
```

### Without `--query`

Omitting `--query` uses the case's `questions.md` as input.

```bash
npx tsx src/cli.ts --case 2026-001-vinarska
```

## Tests

```bash
npm test                        # Single lawyer agent test
npm run test:zdoi2              # Second ZDOI scenario
npm run test:orchestrate        # Full orchestration pipeline
```

## Adding a New Agent

1. Create `src/agents/<agent-id>/` with:
   - `index.ts` — class extending `BaseAgent` (or implementing `Agent`)
   - `prompts/` — persona, workflow, checklist, output, quality, limitations
   - `knowledge/` — domain-specific reference documents
   - `knowledge-map.yaml` — keyword → file signal mapping
2. Register the constructor in `src/core/agent-registry.ts`
3. The agent is automatically available via CLI and orchestrator

## Adding a New Case

Create `src/cases/<case-id>/` with:
- `case.yaml` — metadata (id, title, status, related laws, priority)
- `facts.md` — established facts
- `questions.md` — questions to investigate

Optional files: `timeline.md`, `strategy.md`, `history.md`, `todo.md`, `risks.md`

## Tech Stack

- TypeScript 6
- OpenAI API (gpt-5.4)
- tsx (runtime)
- Node.js ESM
