---
paths:
  - "**/*.rs"
  - "**/Cargo.toml"
---
# Rust Security

> This file extends [common/security.md](../common/security.md) with Rust specific content.

## Unsafe Blocks

- Avoid `unsafe` unless absolutely necessary (FFI, performance-critical intrinsics)
- Every `unsafe` block MUST have a `// SAFETY:` comment explaining the invariant
- Prefer safe abstractions from well-audited crates over hand-rolled `unsafe`
- Never use `unsafe` to bypass borrow checker rules as a convenience

```rust
// WRONG: No safety justification
unsafe {
    std::ptr::read(ptr)
}

// CORRECT: Documented safety invariant
// SAFETY: `ptr` was allocated by `Box::into_raw` in `create_widget` and has not been
// deallocated. We take ownership here and will drop via `Box::from_raw`.
let widget = unsafe { Box::from_raw(ptr) };
```

## Memory Safety

- Use `String`, `Vec`, and smart pointers instead of raw pointers
- Avoid `std::mem::transmute`; prefer `From`/`Into` or `TryFrom`/`TryInto`
- Validate all indices before slice access; prefer `.get()` over direct indexing
- Use bounded types to prevent integer overflow in arithmetic

```rust
// WRONG: Panics on out-of-bounds
let value = data[user_index];

// CORRECT: Safe access with bounds check
let value = data.get(user_index).ok_or(AppError::InvalidIndex)?;
```

## Dependency Auditing

- Run `cargo audit` in CI to detect known vulnerabilities
- Run `cargo deny check` for license compliance and duplicate detection
- Pin critical dependencies to exact versions in `Cargo.lock` (always commit `Cargo.lock` for binaries)
- Review new dependencies before adding: check maintenance status, download counts, and `unsafe` usage

```toml
# Cargo.toml — use cargo-deny for supply chain security
[workspace.metadata.deny]
advisories = { vulnerability = "deny", unmaintained = "warn" }
licenses = { unlicensed = "deny" }
```

## Secret Management

```rust
// NEVER: Hardcoded secrets
let api_key = "sk-proj-xxxxx";

// ALWAYS: Environment variables with validation
let api_key = std::env::var("API_KEY")
    .expect("API_KEY environment variable must be set");
```

- Use the `secrecy` crate for secret values to prevent accidental logging
- Zeroize sensitive data when done (`zeroize` crate)
- Never log secrets, tokens, or PII — use `secrecy::Secret<String>` which redacts on `Debug`/`Display`

```rust
use secrecy::{Secret, ExposeSecret};

struct AppConfig {
    db_url: Secret<String>,
}

// Debug output shows "Secret([REDACTED])" instead of the actual value
```

## Input Validation

- Validate all external input at the boundary (HTTP handlers, CLI args, file parsing)
- Use the `validator` crate or custom newtype wrappers for domain validation
- Reject invalid data early; never propagate unvalidated input into business logic

## Agent Support

- Use **security-reviewer** skill for comprehensive security audits
