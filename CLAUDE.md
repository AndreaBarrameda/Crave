# TasteMatch – Claude Notes

## Preview / Dev Server

**Vite must respect the `PORT` env var** for the Claude Code preview panel to work.

`vite.config.ts` uses:
```ts
port: process.env.PORT ? parseInt(process.env.PORT) : 5173
```

This is intentional. Do NOT hardcode `port: 5173` — Claude's preview system injects a dynamic port via `PORT`, and if Vite ignores it the preview browser will get a black/error screen because it navigates to the assigned port while Vite listens elsewhere.

`.claude/launch.json` has `autoPort: true` so the preview system can assign a free port automatically.
