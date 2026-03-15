import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import type { TelegramAdapter } from "../adapter/interface.js";
import {
  getMeSchema,
  getChatsSchema,
  getMessagesSchema,
  searchMessagesSchema,
  getChatInfoSchema,
  downloadFileSchema,
} from "./schemas.js";

export function registerReadTools(server: McpServer, adapter: TelegramAdapter): void {
  server.tool(
    "get_me",
    "Get information about the current bot/user",
    getMeSchema.shape,
    async () => {
      const me = await adapter.getMe();
      return { content: [{ type: "text", text: JSON.stringify(me) }] };
    },
  );

  server.tool(
    "get_chats",
    "List known chats (in bot mode: only chats the bot has seen messages from)",
    getChatsSchema.shape,
    async (params) => {
      const chats = await adapter.getChats(params.limit, params.offset);
      return { content: [{ type: "text", text: JSON.stringify(chats) }] };
    },
  );

  server.tool(
    "get_messages",
    "Get recent messages from a chat (in bot mode: from in-memory buffer, newest first)",
    getMessagesSchema.shape,
    async (params) => {
      const msgs = await adapter.getMessages(params.chat_id, params.limit, params.offset);
      return { content: [{ type: "text", text: JSON.stringify(msgs) }] };
    },
  );

  server.tool(
    "search_messages",
    "Search messages in a chat by text query (in bot mode: searches in-memory buffer)",
    searchMessagesSchema.shape,
    async (params) => {
      const msgs = await adapter.searchMessages(params.chat_id, params.query, params.limit, params.offset);
      return { content: [{ type: "text", text: JSON.stringify(msgs) }] };
    },
  );

  server.tool(
    "get_chat_info",
    "Get detailed information about a specific chat",
    getChatInfoSchema.shape,
    async (params) => {
      const chat = await adapter.getChatInfo(params.chat_id);
      return { content: [{ type: "text", text: JSON.stringify(chat) }] };
    },
  );

  server.tool(
    "download_file",
    "Download a file received in a message (use file_id from get_messages result)",
    downloadFileSchema.shape,
    async (params) => {
      const path = await adapter.downloadFile(params.file_id, params.dest_path);
      return { content: [{ type: "text", text: JSON.stringify({ downloaded: path }) }] };
    },
  );
}
