---
paths:
  - "**/*.rs"
  - "**/Cargo.toml"
---
# Rust Hooks

> This file extends [common/hooks.md](../common/hooks.md) with Rust specific content.

## PostToolUse Hooks

Configure in `~/.claude/settings.json`:

- **cargo fmt**: Auto-format Rust files after edit
- **cargo check**: Run type/borrow checker after editing `.rs` files
- **clippy**: Run `cargo clippy -- -D warnings` after editing `.rs` files to catch common mistakes

## Stop Hooks

- **dbg! audit**: Check all modified `.rs` files for `dbg!()` macros before session ends
- **unwrap audit**: Warn about `.unwrap()` calls in non-test code
- **cargo test**: Run `cargo test` to verify no regressions before session ends
