import { runAgent } from "../core/agent-runner";

async function test() {
  const input = `
Общината отказва да предостави информация относно:
- разходите за реконструкция на пътя
- избора на изпълнител

Не е посочена правна причина.
`;

  console.log("Running lawyer agent on case 2026-001-vinarska...\n");

  const result = await runAgent(
    "./src/agents/administrative-lawyer",
    "2026-001-vinarska",
    input
  );

  console.log("\n=== RESULT ===\n");
  console.log(result);
}

test().catch((err) => {
  console.error("Test failed:", err);
  process.exit(1);
});
