import type { TgChat, TgMessage, TgUser, SendResult } from "../types.js";

export interface AdapterCapabilities {
  canReadHistory: boolean;
  canSearchMessages: boolean;
  canListAllChats: boolean;
}

export interface TelegramAdapter {
  readonly capabilities: AdapterCapabilities;

  init(): Promise<void>;
  stop(): Promise<void>;

  getMe(): Promise<TgUser>;

  sendMessage(chatId: number | string, text: string, parseMode?: string): Promise<SendResult>;
  sendFile(chatId: number | string, filePath: string, caption?: string): Promise<SendResult>;
  sendImage(chatId: number | string, imagePath: string, caption?: string): Promise<SendResult>;
  sendVideoNote(chatId: number | string, videoPath: string): Promise<SendResult>;
  replyToMessage(chatId: number | string, messageId: number, text: string): Promise<SendResult>;
  forwardMessage(fromChatId: number | string, toChatId: number | string, messageId: number): Promise<SendResult>;

  getChats(limit: number, offset: number): Promise<TgChat[]>;
  getMessages(chatId: number | string, limit: number, offset: number): Promise<TgMessage[]>;
  searchMessages(chatId: number | string, query: string, limit: number, offset: number): Promise<TgMessage[]>;
  getChatInfo(chatId: number | string): Promise<TgChat>;
  downloadFile(fileId: string, destPath: string): Promise<string>;

  onMessage?(handler: (msg: TgMessage) => void): void;
}
