---
paths:
  - "**/*.rs"
  - "**/Cargo.toml"
---
# Rust Testing

> This file extends [common/testing.md](../common/testing.md) with Rust specific content.

## Unit Tests

Place unit tests in the same file using a `#[cfg(test)]` module.

```rust
pub fn add(a: i32, b: i32) -> i32 {
    a + b
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_add() {
        assert_eq!(add(2, 3), 5);
    }

    #[test]
    fn test_add_negative() {
        assert_eq!(add(-1, 1), 0);
    }
}
```

## Async Tests with Tokio

```rust
#[cfg(test)]
mod tests {
    use super::*;

    #[tokio::test]
    async fn test_fetch_user() {
        let pool = setup_test_db().await;
        let repo = PostgresUserRepo::new(pool);

        let user = repo.find_by_id("user-1").await.unwrap();
        assert!(user.is_some());
        assert_eq!(user.unwrap().email, "alice@example.com");
    }
}
```

## Property-Based Testing with Proptest

Use `proptest` to discover edge cases the developer did not anticipate.

```rust
#[cfg(test)]
mod tests {
    use proptest::prelude::*;

    proptest! {
        #[test]
        fn roundtrip_serialize(value: u64) {
            let serialized = value.to_string();
            let deserialized: u64 = serialized.parse().unwrap();
            prop_assert_eq!(value, deserialized);
        }

        #[test]
        fn email_validation_never_panics(s in "\\PC{0,256}") {
            // Should return Ok or Err, never panic
            let _ = validate_email(&s);
        }
    }
}
```

## Benchmarking with Criterion

Place benchmarks in `benches/` and use the `criterion` crate.

```rust
// benches/my_benchmark.rs
use criterion::{black_box, criterion_group, criterion_main, Criterion};

fn bench_sort(c: &mut Criterion) {
    c.bench_function("sort 1000 elements", |b| {
        b.iter(|| {
            let mut data: Vec<u32> = (0..1000).rev().collect();
            data.sort();
            black_box(data)
        })
    });
}

criterion_group!(benches, bench_sort);
criterion_main!(benches);
```

## Integration Tests

Place integration tests in `tests/` at the crate root. Each file compiles as a separate crate.

```rust
// tests/api_integration.rs
use my_app::create_app;

#[tokio::test]
async fn test_health_endpoint() {
    let app = create_app().await;
    let response = app.get("/health").await;
    assert_eq!(response.status(), 200);
}

#[tokio::test]
async fn test_create_user() {
    let app = create_app().await;
    let response = app
        .post("/api/users")
        .json(&serde_json::json!({ "email": "test@example.com" }))
        .await;
    assert_eq!(response.status(), 201);
}
```

## Test Organization

- Unit tests: `#[cfg(test)] mod tests` in the same file
- Integration tests: `tests/` directory at crate root
- Benchmarks: `benches/` directory with `criterion`
- Use test fixtures and helper functions in `tests/common/mod.rs`
- Run all tests: `cargo test`
- Run a specific test: `cargo test test_name`
- Run with output: `cargo test -- --nocapture`

## Agent Support

- **e2e-runner** - End-to-end testing specialist
