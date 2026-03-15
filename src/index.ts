import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { loadConfig } from "./config.js";
import { BotAdapter } from "./adapter/bot-adapter.js";
import { registerAllTools } from "./tools/index.js";

async function main() {
  const config = loadConfig();

  const adapter = new BotAdapter(config);

  const server = new McpServer({
    name: "tg-mcp",
    version: "1.0.0",
  });

  registerAllTools(server, adapter);

  await adapter.init();

  const transport = new StdioServerTransport();
  await server.connect(transport);

  process.stderr.write("[tg-mcp] MCP server running on stdio\n");

  process.on("SIGINT", async () => {
    await adapter.stop();
    process.exit(0);
  });

  process.on("SIGTERM", async () => {
    await adapter.stop();
    process.exit(0);
  });
}

main().catch((err) => {
  process.stderr.write(`[tg-mcp] Fatal error: ${err}\n`);
  process.exit(1);
});
