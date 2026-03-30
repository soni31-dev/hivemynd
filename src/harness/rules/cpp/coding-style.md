---
paths:
  - "**/*.cpp"
  - "**/*.hpp"
  - "**/*.h"
  - "**/*.cc"
  - "**/*.cxx"
  - "**/CMakeLists.txt"
---
# C++ Coding Style

> This file extends [common/coding-style.md](../common/coding-style.md) with C++ specific content.

## Modern C++17/20

Target C++17 minimum, C++20 preferred. Use modern language features over legacy patterns.

### RAII (Resource Acquisition Is Initialization)

All resource management must follow RAII. No manual `new`/`delete` in application code.

```cpp
// WRONG: Manual resource management
void process() {
    auto* conn = new DbConnection("localhost");
    conn->query("SELECT 1"); // if this throws, memory leaks
    delete conn;
}

// CORRECT: RAII with smart pointer
void process() {
    auto conn = std::make_unique<DbConnection>("localhost");
    conn->query("SELECT 1"); // exception-safe, auto-cleanup
}
```

### Smart Pointers

- Use `std::unique_ptr` for exclusive ownership (default choice)
- Use `std::shared_ptr` only when shared ownership is genuinely needed
- Use `std::weak_ptr` to break cycles in shared ownership graphs
- Never use raw `new`/`delete`; use `std::make_unique` and `std::make_shared`

```cpp
// Unique ownership (default)
auto user = std::make_unique<User>("alice", "alice@example.com");

// Shared ownership (when truly needed)
auto cache = std::make_shared<ConfigCache>();

// Raw pointer for non-owning observation only
void display(const User* user); // does NOT own the User
```

### Const Correctness

- Mark all variables, parameters, and methods `const` when they do not mutate
- Use `constexpr` for compile-time computation
- Prefer `std::string_view` over `const std::string&` for read-only string parameters

```cpp
// WRONG: Missing const
int calculate(std::vector<int>& values) {
    int sum = 0;
    for (auto v : values) { sum += v; }
    return sum;
}

// CORRECT: Const-correct
int calculate(const std::vector<int>& values) {
    int sum = 0;
    for (const auto v : values) { sum += v; }
    return sum;
}

// Use string_view for read-only strings
void greet(std::string_view name) {
    std::cout << "Hello, " << name << '\n';
}
```

## Naming Conventions

- Types and classes: `PascalCase`
- Functions and methods: `snake_case` or `camelCase` (be consistent within project)
- Variables: `snake_case`
- Constants and constexpr: `kPascalCase` or `SCREAMING_SNAKE_CASE`
- Namespaces: `lowercase`
- Member variables: `snake_case_` (trailing underscore) or `m_snake_case`

## Structured Bindings and Auto

Use structured bindings and `auto` for clarity.

```cpp
// Structured bindings
auto [name, age] = get_user_info(id);

for (const auto& [key, value] : config_map) {
    process(key, value);
}

// auto for complex iterator types
auto it = container.find(key);
```

## std::optional

Use `std::optional` for values that may be absent.

```cpp
std::optional<User> find_user(std::string_view id) {
    auto it = users_.find(std::string(id));
    if (it == users_.end()) {
        return std::nullopt;
    }
    return it->second;
}

// Consuming optional
auto user = find_user("123");
if (user) {
    std::cout << user->name << '\n';
}
```

## Error Handling

- Use exceptions for exceptional errors; use `std::expected` (C++23) or `Result<T,E>` types for expected failures
- Never throw from destructors
- Use `noexcept` on move constructors, destructors, and swap functions
- Catch by const reference

```cpp
// Catch by const reference
try {
    process_file(path);
} catch (const std::runtime_error& e) {
    spdlog::error("Processing failed: {}", e.what());
    throw;
}
```

## Console Output

- No `std::cout` or `printf` in production library code
- Use `spdlog`, `fmtlib`, or project-standard logging
- `std::cerr` is acceptable for fatal startup errors only
