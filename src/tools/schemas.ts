import { z } from "zod";

// Send schemas
export const sendMessageSchema = z.object({
  chat_id: z.union([z.number(), z.string()]).describe("Chat ID or @username"),
  text: z.string().describe("Message text"),
  parse_mode: z.enum(["HTML", "Markdown", "MarkdownV2"]).optional().describe("Parse mode for formatting"),
});

export const sendFileSchema = z.object({
  chat_id: z.union([z.number(), z.string()]).describe("Chat ID or @username"),
  file_path: z.string().describe("Absolute path to the file"),
  caption: z.string().optional().describe("File caption"),
});

export const sendImageSchema = z.object({
  chat_id: z.union([z.number(), z.string()]).describe("Chat ID or @username"),
  image_path: z.string().describe("Absolute path to the image"),
  caption: z.string().optional().describe("Image caption"),
});

export const sendVideoNoteSchema = z.object({
  chat_id: z.union([z.number(), z.string()]).describe("Chat ID or @username"),
  video_path: z.string().describe("Absolute path to the video (round video note)"),
});

export const replyToMessageSchema = z.object({
  chat_id: z.union([z.number(), z.string()]).describe("Chat ID or @username"),
  message_id: z.number().describe("ID of the message to reply to"),
  text: z.string().describe("Reply text"),
});

export const forwardMessageSchema = z.object({
  from_chat_id: z.union([z.number(), z.string()]).describe("Source chat ID"),
  to_chat_id: z.union([z.number(), z.string()]).describe("Destination chat ID"),
  message_id: z.number().describe("ID of the message to forward"),
});

// Read schemas
export const getMeSchema = z.object({});

export const getChatsSchema = z.object({
  limit: z.number().int().positive().default(20).describe("Max chats to return"),
  offset: z.number().int().min(0).default(0).describe("Offset for pagination"),
});

export const getMessagesSchema = z.object({
  chat_id: z.union([z.number(), z.string()]).describe("Chat ID or @username"),
  limit: z.number().int().positive().default(20).describe("Max messages to return"),
  offset: z.number().int().min(0).default(0).describe("Offset for pagination"),
});

export const searchMessagesSchema = z.object({
  chat_id: z.union([z.number(), z.string()]).describe("Chat ID or @username"),
  query: z.string().describe("Search query"),
  limit: z.number().int().positive().default(20).describe("Max messages to return"),
  offset: z.number().int().min(0).default(0).describe("Offset for pagination"),
});

export const getChatInfoSchema = z.object({
  chat_id: z.union([z.number(), z.string()]).describe("Chat ID or @username"),
});

export const downloadFileSchema = z.object({
  file_id: z.string().describe("Telegram file_id from a received message's file info"),
  dest_path: z.string().describe("Absolute path where to save the downloaded file"),
});
