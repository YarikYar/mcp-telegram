import type { TgMessage } from "../types.js";

export class MessageStore {
  private buffers = new Map<string, TgMessage[]>();
  private maxPerChat: number;

  constructor(maxPerChat: number = 1000) {
    this.maxPerChat = maxPerChat;
  }

  add(msg: TgMessage): void {
    const key = String(msg.chat_id);
    let buf = this.buffers.get(key);
    if (!buf) {
      buf = [];
      this.buffers.set(key, buf);
    }
    buf.push(msg);
    if (buf.length > this.maxPerChat) {
      buf.shift();
    }
  }

  getMessages(chatId: string, limit: number, offset: number): TgMessage[] {
    const buf = this.buffers.get(chatId) ?? [];
    // Return messages in reverse chronological order
    const reversed = [...buf].reverse();
    return reversed.slice(offset, offset + limit);
  }

  searchMessages(chatId: string, query: string, limit: number, offset: number): TgMessage[] {
    const buf = this.buffers.get(chatId) ?? [];
    const q = query.toLowerCase();
    const matches = [...buf]
      .reverse()
      .filter((m) => {
        const text = (m.text ?? m.caption ?? "").toLowerCase();
        return text.includes(q);
      });
    return matches.slice(offset, offset + limit);
  }

  getKnownChatIds(): string[] {
    return [...this.buffers.keys()];
  }
}
