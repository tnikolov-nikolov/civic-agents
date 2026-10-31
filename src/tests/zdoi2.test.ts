import { runAgent } from "../core/agent-runner";

async function test() {
  const input = `
 Като сдружение на граждани, искаме да получим информация относно:
-проектирането на главен път в село войводиново. ьнаем, че има избор на и
- избора на изпълнител
`;

  console.log("Running lawyer agent on case...\n");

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
