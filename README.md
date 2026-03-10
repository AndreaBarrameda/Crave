# tastematch

## Claude Code (project-local)

This repo is set up so you can run Claude Code from this folder without a global install.

### Run

```bash
npm run claude
```

### Verify / troubleshoot

```bash
npm run claude:version
npm run claude:doctor
```

### Authenticate

On first run, Claude Code will prompt you to log in via your browser.

Notes:
- Claude Code requires a **Pro/Max/Teams/Enterprise/Console** account (the free Claude.ai plan doesn’t include Claude Code).
- Official setup docs: [Claude Code setup](https://docs.anthropic.com/en/docs/claude-code/setup)

## Native install (recommended by Anthropic)

If you prefer installing the `claude` binary on your machine (auto-updates), see the docs above (macOS/Linux/WSL: `curl -fsSL https://claude.ai/install.sh | bash`).

