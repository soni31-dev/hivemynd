---
paths:
  - "**/*.rs"
  - "**/Cargo.toml"
---
# Rust Coding Style

> This file extends [common/coding-style.md](../common/coding-style.md) with Rust specific content.

## Ownership and Borrowing

Prefer borrowing over cloning. Use owned types only when ownership transfer is intentional.

```rust
// WRONG: Unnecessary clone
fn greet(name: String) {
    println!("Hello, {name}");
}
let name = String::from("Alice");
greet(name.clone()); // wasteful clone

// CORRECT: Borrow when you only need to read
fn greet(name: &str) {
    println!("Hello, {name}");
}
let name = String::from("Alice");
greet(&name);
```

## Lifetimes

- Let the compiler elide lifetimes when possible
- Add explicit lifetimes only when the compiler requires them or when they clarify intent
- Prefer owned types in public API return positions unless the lifetime relationship is obvious

```rust
// Elision handles this — no annotation needed
fn first_word(s: &str) -> &str {
    s.split_whitespace().next().unwrap_or("")
}

// Explicit lifetime required — two input references
fn longest<'a>(a: &'a str, b: &'a str) -> &'a str {
    if a.len() >= b.len() { a } else { b }
}
```

## Result and Option

- Use `Result<T, E>` for operations that can fail; never panic in library code
- Use `Option<T>` for values that may be absent
- Prefer `?` operator over manual `match` on `Result`/`Option`
- Avoid `.unwrap()` in production code; use `.expect("reason")` only for invariants

```rust
// WRONG: Panics on failure
fn read_config() -> Config {
    let data = std::fs::read_to_string("config.toml").unwrap();
    toml::from_str(&data).unwrap()
}

// CORRECT: Propagate errors
fn read_config() -> anyhow::Result<Config> {
    let data = std::fs::read_to_string("config.toml")?;
    let config: Config = toml::from_str(&data)?;
    Ok(config)
}
```

## Clippy and Rustfmt

- Run `cargo clippy -- -D warnings` before every commit
- Run `cargo fmt` to enforce consistent formatting
- Do not suppress clippy lints without a documented reason
- Prefer `#[allow(clippy::lint_name)]` on the narrowest scope possible

```rust
// If suppression is truly needed, explain why
#[allow(clippy::too_many_arguments)]
// Builder pattern not feasible here due to FFI boundary constraints
fn ffi_create_widget(a: u32, b: u32, c: u32, d: u32, e: u32, f: u32, g: u32) -> Widget {
    // ...
}
```

## Naming Conventions

- Types and traits: `PascalCase`
- Functions, methods, variables: `snake_case`
- Constants: `SCREAMING_SNAKE_CASE`
- Modules: `snake_case`
- Lifetimes: short lowercase letters (`'a`, `'b`), or descriptive (`'conn`, `'ctx`)

## Idiomatic Patterns

- Use iterators and combinators over manual loops where they improve clarity
- Prefer `impl Trait` in argument and return position for simple generic bounds
- Use `From`/`Into` for type conversions; implement `Display` for user-facing output
- Derive standard traits (`Debug`, `Clone`, `PartialEq`) on public types

```rust
// WRONG: Manual loop with mutation
fn sum_even(numbers: &[i32]) -> i32 {
    let mut total = 0;
    for n in numbers {
        if n % 2 == 0 {
            total += n;
        }
    }
    total
}

// CORRECT: Iterator combinators
fn sum_even(numbers: &[i32]) -> i32 {
    numbers.iter().filter(|n| *n % 2 == 0).sum()
}
```

## Struct Design

- Prefer private fields with accessor methods for types with invariants
- Use `pub` fields for plain data transfer objects
- Derive `Debug` on all types; derive `Clone`, `PartialEq`, `Eq`, `Hash` as needed

```rust
#[derive(Debug, Clone, PartialEq)]
pub struct User {
    pub id: u64,
    pub email: String,
    pub role: Role,
}
```

## Console Output

- No `println!` or `dbg!` in production library code
- Use the `log` or `tracing` crate for structured logging
- `dbg!` is acceptable in development but must be removed before merge
