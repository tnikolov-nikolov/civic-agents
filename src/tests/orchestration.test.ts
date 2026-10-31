import { runAllAgents } from "../core/agent-runner";

async function test() {
  const input = `
Общината отказва да предостави информация относно:
- разходите за реконструкция на пътя
- избора на изпълнител
- техническата документация за ремонта

Не е посочена правна причина. Искаме пълен анализ от правна и техническа гледна точка.
`;

  console.log("Running full orchestration on case 2026-001-vinarska...\n");
  console.log("(all domain agents in parallel → synthesis)\n");

  const result = await runAllAgents("2026-001-vinarska", input);

  console.log("=== PHASE 1: INDEPENDENT ANALYSES ===\n");
  for (const [agentId, analysis] of Object.entries(result.phase1)) {
    console.log(`--- ${agentId.toUpperCase()} ---\n`);
    console.log((analysis as any).content);
    console.log("");
  }

  if (result.phase2) {
    console.log("=== PHASE 2: CROSS-VALIDATED ===\n");
    for (const [agentId, analysis] of Object.entries(result.phase2)) {
      console.log(`--- ${agentId.toUpperCase()} ---\n`);
      console.log((analysis as any).content);
      console.log("");
    }
  }

  console.log("=== SYNTHESIS ===\n");
  console.log(result.synthesis.content);

  console.log("=== COMMUNICATIONS ===\n");
  console.log(result.communications.content);
}

test().catch((err) => {
  console.error("Test failed:", err);
  process.exit(1);
});
