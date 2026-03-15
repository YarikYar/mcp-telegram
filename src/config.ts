import { config } from "dotenv";
import { z } from "zod";

config();

const configSchema = z.object({
  TG_BOT_TOKEN: z.string().min(1, "TG_BOT_TOKEN is required"),
  TG_MODE: z.enum(["bot", "userbot"]).default("bot"),
  TG_API_ID: z.string().optional(),
  TG_API_HASH: z.string().optional(),
  TG_PROXY_TYPE: z.enum(["socks5", "http", ""]).default(""),
  TG_PROXY_HOST: z.string().default(""),
  TG_PROXY_PORT: z.string().default(""),
  TG_PROXY_USERNAME: z.string().default(""),
  TG_PROXY_PASSWORD: z.string().default(""),
  TG_MESSAGE_BUFFER_SIZE: z.coerce.number().int().positive().default(1000),
});

export type AppConfig = z.infer<typeof configSchema>;

export function loadConfig(): AppConfig {
  const result = configSchema.safeParse(process.env);
  if (!result.success) {
    const errors = result.error.issues
      .map((i) => `  ${i.path.join(".")}: ${i.message}`)
      .join("\n");
    throw new Error(`Config validation failed:\n${errors}`);
  }
  return result.data;
}
