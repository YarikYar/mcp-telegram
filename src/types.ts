export interface TgUser {
  id: number;
  is_bot: boolean;
  first_name: string;
  last_name?: string;
  username?: string;
}

export interface TgChat {
  id: number;
  type: "private" | "group" | "supergroup" | "channel";
  title?: string;
  username?: string;
  first_name?: string;
  last_name?: string;
}

export interface TgMessage {
  message_id: number;
  chat_id: number;
  from?: TgUser;
  date: number;
  text?: string;
  caption?: string;
  reply_to_message_id?: number;
}

export interface SendResult {
  message_id: number;
  chat_id: number;
  date: number;
}

export interface PaginationParams {
  limit: number;
  offset: number;
}
