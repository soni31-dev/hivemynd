---
paths:
  - "**/*.cpp"
  - "**/*.hpp"
  - "**/*.h"
  - "**/*.cc"
  - "**/*.cxx"
  - "**/CMakeLists.txt"
---
# C++ Patterns

> This file extends [common/patterns.md](../common/patterns.md) with C++ specific content.

## RAII for Resource Management

Encapsulate resource lifecycle in constructors and destructors.

```cpp
class FileHandle {
public:
    explicit FileHandle(const std::filesystem::path& path)
        : file_(std::fopen(path.c_str(), "r")) {
        if (!file_) {
            throw std::runtime_error("Failed to open: " + path.string());
        }
    }

    ~FileHandle() {
        if (file_) std::fclose(file_);
    }

    // Non-copyable, movable
    FileHandle(const FileHandle&) = delete;
    FileHandle& operator=(const FileHandle&) = delete;
    FileHandle(FileHandle&& other) noexcept : file_(std::exchange(other.file_, nullptr)) {}
    FileHandle& operator=(FileHandle&& other) noexcept {
        std::swap(file_, other.file_);
        return *this;
    }

    std::FILE* get() const noexcept { return file_; }

private:
    std::FILE* file_;
};
```

## Move Semantics

Use move semantics to transfer ownership efficiently. Follow the Rule of Five (or Rule of Zero).

```cpp
class Buffer {
public:
    explicit Buffer(size_t size) : data_(std::make_unique<uint8_t[]>(size)), size_(size) {}

    // Move constructor
    Buffer(Buffer&& other) noexcept
        : data_(std::move(other.data_)), size_(std::exchange(other.size_, 0)) {}

    // Move assignment
    Buffer& operator=(Buffer&& other) noexcept {
        data_ = std::move(other.data_);
        size_ = std::exchange(other.size_, 0);
        return *this;
    }

    // Delete copy (large buffers should not be implicitly copied)
    Buffer(const Buffer&) = delete;
    Buffer& operator=(const Buffer&) = delete;

private:
    std::unique_ptr<uint8_t[]> data_;
    size_t size_;
};
```

## Template Patterns

Use concepts (C++20) to constrain templates. Fall back to SFINAE or `static_assert` on C++17.

```cpp
// C++20: Concepts
template<typename T>
concept Serializable = requires(T t) {
    { t.serialize() } -> std::convertible_to<std::string>;
    { T::deserialize(std::string{}) } -> std::same_as<T>;
};

template<Serializable T>
void save(const T& item, const std::filesystem::path& path) {
    std::ofstream out(path);
    out << item.serialize();
}

// C++17: static_assert fallback
template<typename T>
void save(const T& item, const std::filesystem::path& path) {
    static_assert(std::is_invocable_r_v<std::string, decltype(&T::serialize), const T&>,
                  "T must have a serialize() -> string method");
    std::ofstream out(path);
    out << item.serialize();
}
```

## std::variant for Type-Safe Unions

Use `std::variant` instead of raw unions or inheritance hierarchies for closed type sets.

```cpp
using Shape = std::variant<Circle, Rectangle, Triangle>;

double area(const Shape& shape) {
    return std::visit([](const auto& s) { return s.area(); }, shape);
}

// Pattern matching with overloaded visitor
template<class... Ts> struct overloaded : Ts... { using Ts::operator()...; };
template<class... Ts> overloaded(Ts...) -> overloaded<Ts...>;

std::string describe(const Shape& shape) {
    return std::visit(overloaded{
        [](const Circle& c) { return fmt::format("Circle r={}", c.radius); },
        [](const Rectangle& r) { return fmt::format("Rect {}x{}", r.width, r.height); },
        [](const Triangle& t) { return fmt::format("Triangle base={}", t.base); },
    }, shape);
}
```

## Builder Pattern

```cpp
class ServerConfig {
public:
    class Builder {
    public:
        Builder& host(std::string h) { host_ = std::move(h); return *this; }
        Builder& port(uint16_t p) { port_ = p; return *this; }
        Builder& max_connections(size_t m) { max_connections_ = m; return *this; }

        ServerConfig build() const {
            return ServerConfig(
                host_.value_or("127.0.0.1"),
                port_.value_or(8080),
                max_connections_.value_or(100)
            );
        }

    private:
        std::optional<std::string> host_;
        std::optional<uint16_t> port_;
        std::optional<size_t> max_connections_;
    };

private:
    ServerConfig(std::string host, uint16_t port, size_t max_conn)
        : host_(std::move(host)), port_(port), max_connections_(max_conn) {}

    std::string host_;
    uint16_t port_;
    size_t max_connections_;
};

// Usage
auto config = ServerConfig::Builder()
    .host("0.0.0.0")
    .port(9090)
    .build();
```

## Repository Pattern

```cpp
template<typename T>
class Repository {
public:
    virtual ~Repository() = default;
    virtual std::vector<T> find_all() = 0;
    virtual std::optional<T> find_by_id(std::string_view id) = 0;
    virtual T create(const T& item) = 0;
    virtual T update(std::string_view id, const T& item) = 0;
    virtual void remove(std::string_view id) = 0;
};
```
