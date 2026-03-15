import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import type { TelegramAdapter } from "../adapter/interface.js";
import {
  sendMessageSchema,
  sendFileSchema,
  sendImageSchema,
  sendVideoNoteSchema,
  replyToMessageSchema,
  forwardMessageSchema,
} from "./schemas.js";

export function registerSendTools(server: McpServer, adapter: TelegramAdapter): void {
  server.tool(
    "send_message",
    "Send a text message to a Telegram chat",
    sendMessageSchema.shape,
    async (params) => {
      const result = await adapter.sendMessage(params.chat_id, params.text, params.parse_mode);
      return { content: [{ type: "text", text: JSON.stringify(result) }] };
    },
  );

  server.tool(
    "send_file",
    "Send a file to a Telegram chat",
    sendFileSchema.shape,
    async (params) => {
      const result = await adapter.sendFile(params.chat_id, params.file_path, params.caption);
      return { content: [{ type: "text", text: JSON.stringify(result) }] };
    },
  );

  server.tool(
    "send_image",
    "Send an image to a Telegram chat",
    sendImageSchema.shape,
    async (params) => {
      const result = await adapter.sendImage(params.chat_id, params.image_path, params.caption);
      return { content: [{ type: "text", text: JSON.stringify(result) }] };
    },
  );

  server.tool(
    "send_video_note",
    "Send a video note (round video) to a Telegram chat",
    sendVideoNoteSchema.shape,
    async (params) => {
      const result = await adapter.sendVideoNote(params.chat_id, params.video_path);
      return { content: [{ type: "text", text: JSON.stringify(result) }] };
    },
  );

  server.tool(
    "reply_to_message",
    "Reply to a specific message in a Telegram chat",
    replyToMessageSchema.shape,
    async (params) => {
      const result = await adapter.replyToMessage(params.chat_id, params.message_id, params.text);
      return { content: [{ type: "text", text: JSON.stringify(result) }] };
    },
  );

  server.tool(
    "forward_message",
    "Forward a message from one chat to another",
    forwardMessageSchema.shape,
    async (params) => {
      const result = await adapter.forwardMessage(params.from_chat_id, params.to_chat_id, params.message_id);
      return { content: [{ type: "text", text: JSON.stringify(result) }] };
    },
  );
}
