---
paths:
  - "**/*.rs"
  - "**/Cargo.toml"
---
# Rust Patterns

> This file extends [common/patterns.md](../common/patterns.md) with Rust specific content.

## Error Handling with thiserror and anyhow

Use `thiserror` for library error types; use `anyhow` in application code.

```rust
// Library error type with thiserror
use thiserror::Error;

#[derive(Debug, Error)]
pub enum AppError {
    #[error("database error: {0}")]
    Database(#[from] sqlx::Error),

    #[error("not found: {entity} with id {id}")]
    NotFound { entity: &'static str, id: String },

    #[error("validation failed: {0}")]
    Validation(String),
}

// Application code with anyhow
use anyhow::{Context, Result};

async fn load_user(id: &str) -> Result<User> {
    let user = db::find_user(id)
        .await
        .context("failed to fetch user from database")?;
    Ok(user)
}
```

## Async with Tokio

```rust
use tokio::time::{sleep, Duration};

#[tokio::main]
async fn main() -> anyhow::Result<()> {
    let (users, posts) = tokio::try_join!(
        fetch_users(),
        fetch_posts(),
    )?;
    Ok(())
}

// Spawn background tasks with proper error handling
async fn process_queue(mut rx: tokio::sync::mpsc::Receiver<Job>) {
    while let Some(job) = rx.recv().await {
        tokio::spawn(async move {
            if let Err(e) = handle_job(job).await {
                tracing::error!("job failed: {e:#}");
            }
        });
    }
}
```

## Trait Patterns

Use traits to define shared behavior with default implementations.

```rust
pub trait Repository<T> {
    async fn find_all(&self) -> Result<Vec<T>>;
    async fn find_by_id(&self, id: &str) -> Result<Option<T>>;
    async fn create(&self, item: &T) -> Result<T>;
    async fn update(&self, id: &str, item: &T) -> Result<T>;
    async fn delete(&self, id: &str) -> Result<()>;
}

pub struct PostgresUserRepo {
    pool: sqlx::PgPool,
}

impl Repository<User> for PostgresUserRepo {
    async fn find_by_id(&self, id: &str) -> Result<Option<User>> {
        let user = sqlx::query_as!(User, "SELECT * FROM users WHERE id = $1", id)
            .fetch_optional(&self.pool)
            .await?;
        Ok(user)
    }
    // ...
}
```

## Builder Pattern

Use the builder pattern for types with many optional fields.

```rust
#[derive(Debug)]
pub struct ServerConfig {
    host: String,
    port: u16,
    max_connections: usize,
    timeout: Duration,
}

#[derive(Debug, Default)]
pub struct ServerConfigBuilder {
    host: Option<String>,
    port: Option<u16>,
    max_connections: Option<usize>,
    timeout: Option<Duration>,
}

impl ServerConfigBuilder {
    pub fn new() -> Self {
        Self::default()
    }

    pub fn host(mut self, host: impl Into<String>) -> Self {
        self.host = Some(host.into());
        self
    }

    pub fn port(mut self, port: u16) -> Self {
        self.port = Some(port);
        self
    }

    pub fn build(self) -> Result<ServerConfig, &'static str> {
        Ok(ServerConfig {
            host: self.host.unwrap_or_else(|| "127.0.0.1".into()),
            port: self.port.unwrap_or(8080),
            max_connections: self.max_connections.unwrap_or(100),
            timeout: self.timeout.unwrap_or(Duration::from_secs(30)),
        })
    }
}
```

## Newtype Pattern

Wrap primitive types to enforce type safety at the domain boundary.

```rust
#[derive(Debug, Clone, PartialEq, Eq, Hash)]
pub struct UserId(String);

impl UserId {
    pub fn new(id: impl Into<String>) -> Self {
        Self(id.into())
    }

    pub fn as_str(&self) -> &str {
        &self.0
    }
}
```

## State Machine with Enums

Use enums to model state transitions at compile time.

```rust
#[derive(Debug)]
enum OrderState {
    Draft { items: Vec<Item> },
    Submitted { items: Vec<Item>, submitted_at: DateTime<Utc> },
    Fulfilled { tracking: String },
    Cancelled { reason: String },
}

impl OrderState {
    fn submit(self) -> Result<Self, &'static str> {
        match self {
            OrderState::Draft { items } if !items.is_empty() => {
                Ok(OrderState::Submitted { items, submitted_at: Utc::now() })
            }
            OrderState::Draft { .. } => Err("cannot submit empty order"),
            _ => Err("only draft orders can be submitted"),
        }
    }
}
```
