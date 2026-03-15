# tg-mcp

Telegram MCP server for Claude Code / Claude Desktop. Bot mode via [grammy](https://grammy.dev/), stdio transport.

## Features

11 MCP tools:

| Tool | Description |
|------|-------------|
| `get_me` | Bot info |
| `get_chats` | List known chats |
| `get_chat_info` | Chat details |
| `get_messages` | Recent messages (from in-memory buffer) |
| `search_messages` | Search messages by text |
| `send_message` | Send text message |
| `send_file` | Send file |
| `send_image` | Send image |
| `send_video_note` | Send round video |
| `reply_to_message` | Reply to a message |
| `forward_message` | Forward a message |

## Setup

```bash
npm install
npm run build
```

## Usage with Claude Code

```bash
claude mcp add tg-mcp -e TG_BOT_TOKEN=YOUR_TOKEN -- node /path/to/tg-mcp/dist/index.js
```

## Configuration

See [.env.example](.env.example) for all options:

- `TG_BOT_TOKEN` — Bot token from @BotFather (required)
- `TG_MODE` — `bot` (default) or `userbot` (future)
- `TG_PROXY_TYPE` — `socks5`, `http`, or empty
- `TG_PROXY_HOST`, `TG_PROXY_PORT`, `TG_PROXY_USERNAME`, `TG_PROXY_PASSWORD`
- `TG_MESSAGE_BUFFER_SIZE` — Max messages per chat in buffer (default: 1000)

## Architecture

```
MCP Server (stdio) → Tools → TelegramAdapter interface → BotAdapter (grammy)
                                                        └→ UserbotAdapter (future)
```

Bot API can't read message history. Incoming messages are collected via polling into an in-memory ring buffer. `get_messages` / `search_messages` read from this buffer.

## License

MIT
