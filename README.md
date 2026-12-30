# Usage band for Claude Code

A [Claude Code](https://claude.com/claude-code) plugin that keeps your usage in sight, in one line above the prompt:

```
Context 41%          Session 24% · 2h 14m ████░░░░░░░░░░░░          Week 35% · 4d 5h
```

| Figure | What it shows |
|---|---|
| **Context** | How full the context window of this conversation is |
| **Session** | How much of the five-hour limit you have used, with a bar, and the time until it resets |
| **Week** | How much of the weekly limit you have used, and the time until it resets |

A percentage turns red from 90%. The session and weekly limits only exist on Claude subscription plans; a figure shows `—` until Claude Code has a reading for it.

## Install

In a Claude Code terminal session:

```
/plugin install usage-band --marketplace VaroAvila/claude-code-usage-band
```

Or from a shell:

```
claude plugin marketplace add VaroAvila/claude-code-usage-band
claude plugin install usage-band@usage-band
```

It needs a version of Claude Code that supports plugins with interface hooks. Tested with 2.1.309.

## Privacy

It only reads the usage figures that Claude Code already has. It makes no network requests, calls no model and stores nothing.

## Development

```
claude --plugin-dir .          # try it from this folder
claude plugin validate .
claude plugin test .
```

The whole plugin is [`hooks/register.tsx`](hooks/register.tsx). The labels and colors are at the end of the file.

## License

[MIT](LICENSE). Not affiliated with or endorsed by Anthropic.
