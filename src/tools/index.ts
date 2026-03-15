import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import type { TelegramAdapter } from "../adapter/interface.js";
import { registerSendTools } from "./send.js";
import { registerReadTools } from "./read.js";

export function registerAllTools(server: McpServer, adapter: TelegramAdapter): void {
  registerSendTools(server, adapter);
  registerReadTools(server, adapter);
}
