import { Bot, InputFile, type Api, type RawApi } from "grammy";
import { SocksProxyAgent } from "socks-proxy-agent";
import { HttpsProxyAgent } from "https-proxy-agent";
import type { TelegramAdapter, AdapterCapabilities } from "./interface.js";
import type { TgChat, TgMessage, TgUser, TgFileInfo, SendResult } from "../types.js";
import type { AppConfig } from "../config.js";
import { MessageStore } from "../store/message-store.js";

function buildProxyAgent(config: AppConfig): unknown | undefined {
  if (!config.TG_PROXY_TYPE || !config.TG_PROXY_HOST || !config.TG_PROXY_PORT) {
    return undefined;
  }

  const auth =
    config.TG_PROXY_USERNAME && config.TG_PROXY_PASSWORD
      ? `${config.TG_PROXY_USERNAME}:${config.TG_PROXY_PASSWORD}@`
      : "";

  if (config.TG_PROXY_TYPE === "socks5") {
    const url = `socks5://${auth}${config.TG_PROXY_HOST}:${config.TG_PROXY_PORT}`;
    return new SocksProxyAgent(url);
  }

  if (config.TG_PROXY_TYPE === "http") {
    const url = `http://${auth}${config.TG_PROXY_HOST}:${config.TG_PROXY_PORT}`;
    return new HttpsProxyAgent(url);
  }

  return undefined;
}

export class BotAdapter implements TelegramAdapter {
  readonly capabilities: AdapterCapabilities = {
    canReadHistory: false,
    canSearchMessages: false,
    canListAllChats: false,
  };

  private bot: Bot;
  private store: MessageStore;
  private knownChats = new Map<string, TgChat>();
  private messageHandler?: (msg: TgMessage) => void;

  constructor(config: AppConfig) {
    const agent = buildProxyAgent(config);

    const botConfig: ConstructorParameters<typeof Bot>[1] = agent
      ? {
          client: {
            baseFetchConfig: {
              agent: agent as any,
            },
          },
        }
      : undefined;

    this.bot = new Bot(config.TG_BOT_TOKEN, botConfig);
    this.store = new MessageStore(config.TG_MESSAGE_BUFFER_SIZE);

    // Collect all incoming messages
    this.bot.on("message", (ctx) => {
      const msg = ctx.message;

      // Extract file info from various message types
      let file: TgFileInfo | undefined;
      if (msg.document) {
        file = {
          file_id: msg.document.file_id,
          file_unique_id: msg.document.file_unique_id,
          file_type: "document",
          file_name: msg.document.file_name,
          mime_type: msg.document.mime_type,
          file_size: msg.document.file_size,
        };
      } else if (msg.photo && msg.photo.length > 0) {
        const largest = msg.photo[msg.photo.length - 1];
        file = {
          file_id: largest.file_id,
          file_unique_id: largest.file_unique_id,
          file_type: "photo",
          file_size: largest.file_size,
        };
      } else if (msg.video) {
        file = {
          file_id: msg.video.file_id,
          file_unique_id: msg.video.file_unique_id,
          file_type: "video",
          file_name: msg.video.file_name,
          mime_type: msg.video.mime_type,
          file_size: msg.video.file_size,
        };
      } else if (msg.audio) {
        file = {
          file_id: msg.audio.file_id,
          file_unique_id: msg.audio.file_unique_id,
          file_type: "audio",
          file_name: msg.audio.file_name,
          mime_type: msg.audio.mime_type,
          file_size: msg.audio.file_size,
        };
      } else if (msg.voice) {
        file = {
          file_id: msg.voice.file_id,
          file_unique_id: msg.voice.file_unique_id,
          file_type: "voice",
          mime_type: msg.voice.mime_type,
          file_size: msg.voice.file_size,
        };
      } else if (msg.video_note) {
        file = {
          file_id: msg.video_note.file_id,
          file_unique_id: msg.video_note.file_unique_id,
          file_type: "video_note",
          file_size: msg.video_note.file_size,
        };
      } else if (msg.sticker) {
        file = {
          file_id: msg.sticker.file_id,
          file_unique_id: msg.sticker.file_unique_id,
          file_type: "sticker",
        };
      } else if (msg.animation) {
        file = {
          file_id: msg.animation.file_id,
          file_unique_id: msg.animation.file_unique_id,
          file_type: "animation",
          file_name: msg.animation.file_name,
          mime_type: msg.animation.mime_type,
          file_size: msg.animation.file_size,
        };
      }

      const tgMsg: TgMessage = {
        message_id: msg.message_id,
        chat_id: msg.chat.id,
        from: msg.from
          ? {
              id: msg.from.id,
              is_bot: msg.from.is_bot,
              first_name: msg.from.first_name,
              last_name: msg.from.last_name,
              username: msg.from.username,
            }
          : undefined,
        date: msg.date,
        text: msg.text,
        caption: msg.caption,
        reply_to_message_id: msg.reply_to_message?.message_id,
        file,
      };

      // Track chat
      const chat = msg.chat;
      this.knownChats.set(String(chat.id), {
        id: chat.id,
        type: chat.type,
        title: "title" in chat ? chat.title : undefined,
        username: "username" in chat ? chat.username : undefined,
        first_name: "first_name" in chat ? chat.first_name : undefined,
        last_name: "last_name" in chat ? chat.last_name : undefined,
      });

      this.store.add(tgMsg);
      this.messageHandler?.(tgMsg);
    });
  }

  async init(): Promise<void> {
    // Start polling in background (don't await — it blocks)
    this.bot.start({
      onStart: () => {
        process.stderr.write("[tg-mcp] Bot polling started\n");
      },
    });
  }

  async stop(): Promise<void> {
    this.bot.stop();
  }

  async getMe(): Promise<TgUser> {
    const me = await this.bot.api.getMe();
    return {
      id: me.id,
      is_bot: me.is_bot,
      first_name: me.first_name,
      last_name: me.last_name,
      username: me.username,
    };
  }

  private toSendResult(msg: { message_id: number; chat: { id: number }; date: number }): SendResult {
    return {
      message_id: msg.message_id,
      chat_id: msg.chat.id,
      date: msg.date,
    };
  }

  async sendMessage(chatId: number | string, text: string, parseMode?: string): Promise<SendResult> {
    const msg = await this.bot.api.sendMessage(chatId, text, {
      parse_mode: parseMode as any,
    });
    return this.toSendResult(msg);
  }

  async sendFile(chatId: number | string, filePath: string, caption?: string): Promise<SendResult> {
    const msg = await this.bot.api.sendDocument(chatId, new InputFile(filePath), {
      caption,
    });
    return this.toSendResult(msg);
  }

  async sendImage(chatId: number | string, imagePath: string, caption?: string): Promise<SendResult> {
    const msg = await this.bot.api.sendPhoto(chatId, new InputFile(imagePath), {
      caption,
    });
    return this.toSendResult(msg);
  }

  async sendVideoNote(chatId: number | string, videoPath: string): Promise<SendResult> {
    const msg = await this.bot.api.sendVideoNote(chatId, new InputFile(videoPath));
    return this.toSendResult(msg);
  }

  async replyToMessage(chatId: number | string, messageId: number, text: string): Promise<SendResult> {
    const msg = await this.bot.api.sendMessage(chatId, text, {
      reply_parameters: { message_id: messageId },
    });
    return this.toSendResult(msg);
  }

  async forwardMessage(fromChatId: number | string, toChatId: number | string, messageId: number): Promise<SendResult> {
    const msg = await this.bot.api.forwardMessage(toChatId, fromChatId, messageId);
    return this.toSendResult(msg);
  }

  async getChats(limit: number, offset: number): Promise<TgChat[]> {
    const all = [...this.knownChats.values()];
    return all.slice(offset, offset + limit);
  }

  async getMessages(chatId: number | string, limit: number, offset: number): Promise<TgMessage[]> {
    return this.store.getMessages(String(chatId), limit, offset);
  }

  async searchMessages(chatId: number | string, query: string, limit: number, offset: number): Promise<TgMessage[]> {
    return this.store.searchMessages(String(chatId), query, limit, offset);
  }

  async getChatInfo(chatId: number | string): Promise<TgChat> {
    const chat = await this.bot.api.getChat(chatId);
    return {
      id: chat.id,
      type: chat.type,
      title: "title" in chat ? chat.title : undefined,
      username: "username" in chat ? chat.username : undefined,
      first_name: "first_name" in chat ? chat.first_name : undefined,
      last_name: "last_name" in chat ? chat.last_name : undefined,
    };
  }

  async downloadFile(fileId: string, destPath: string): Promise<string> {
    const file = await this.bot.api.getFile(fileId);
    const filePath = file.file_path;
    if (!filePath) {
      throw new Error("File path not available from Telegram API");
    }
    const url = `https://api.telegram.org/file/bot${this.bot.token}/${filePath}`;
    const response = await fetch(url);
    if (!response.ok) {
      throw new Error(`Failed to download file: ${response.statusText}`);
    }
    const { writeFile } = await import("node:fs/promises");
    const buffer = Buffer.from(await response.arrayBuffer());
    await writeFile(destPath, buffer);
    return destPath;
  }

  onMessage(handler: (msg: TgMessage) => void): void {
    this.messageHandler = handler;
  }
}
