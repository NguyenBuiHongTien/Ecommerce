# Operating the Ecommerce harness

Open Codex at the Ecommerce root. [AGENTS.md](../../AGENTS.md) directs agents to the relevant contract and verification steps. This directory also contains the portable GET-only check. Run it from the root with `node docs/codex-harness/check-demo.mjs`.

## Codex discovery and activation

The following files are staged here because the current workspace policy restricts writes to the Codex configuration and skill directories. In a session with those project paths writable, check for existing files and review or merge any overlaps before placing the staged artifacts at their destination.

| Staged file | Project destination | Effect |
| --- | --- | --- |
| [config.toml](config.toml) | `.codex/config.toml` | Caps concurrent subagent threads at two when this project config is loaded. |
| [ecommerce-reviewer.toml](ecommerce-reviewer.toml) | `.codex/agents/ecommerce-reviewer.toml` | Provides a scoped reviewer instructed to inspect locally without changes. Sandbox policy is inherited from the parent. |
| [SKILL.md](SKILL.md) | `.agents/skills/ecommerce-verify/SKILL.md` | Exposes the verification workflow when relevant. |

Verify the effective project root, trust state, configuration and permissions in a new session. Use the installed Codex binary with `--strict-config`, then `/debug-config` and `/status` to inspect effective policy. Check skill availability and use the reviewer on an authorized read-only sample when delegation is supported. Keep the existing sandbox, approval, model and network policy. Use already available connectors when they solve a specific need.

See OpenAI's [configuration guide](https://learn.chatgpt.com/docs/config-file/config-basics), [0.173.0 schema](https://github.com/openai/codex/blob/rust-v0.173.0/codex-rs/core/config.schema.json), [skill discovery](https://learn.chatgpt.com/docs/build-skills) and [subagents](https://learn.chatgpt.com/docs/agent-configuration/subagents). Runtime availability depends on session policy and verified discovery.

## Measure and revise

Compare separate sessions using the same model and similar inputs. Try a small UI edit, a filtered catalog change and a checkout or inventory review. Record which docs and tools were used, tool count, time, available token metrics and checks passed. Keep correctness and scope as acceptance gates. Add a hook or extra MCP only if repeated runs expose a gap that a smaller prompt or check cannot address.

## Rollback

Use a reviewed changed-file list. In a Git checkout, revert the harness-only change. In an unversioned checkout, restore any saved originals and remove only files introduced by the harness. For activation rollback, remove or restore the three destinations above and open a new session to confirm effective configuration. Keep Docker volumes and application data intact.
