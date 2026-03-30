---
paths:
  - "**/*.cpp"
  - "**/*.hpp"
  - "**/*.h"
  - "**/*.cc"
  - "**/*.cxx"
  - "**/CMakeLists.txt"
---
# C++ Security

> This file extends [common/security.md](../common/security.md) with C++ specific content.

## Buffer Overflow Prevention

- Never use `strcpy`, `strcat`, `sprintf`, `gets` or other unbounded C string functions
- Use `std::string`, `std::string_view`, and `fmt::format` instead
- Validate all array/buffer indices before access
- Use `.at()` over `[]` when bounds checking is desired

```cpp
// WRONG: Buffer overflow risk
char buffer[256];
strcpy(buffer, user_input.c_str()); // unbounded copy

// CORRECT: Safe string handling
std::string buffer = user_input; // or validate length first

// WRONG: Unchecked index
int value = data[user_index];

// CORRECT: Bounds-checked access
int value = data.at(user_index); // throws std::out_of_range
```

## Smart Pointers Over Raw Pointers

- NEVER use `new`/`delete` directly in application code
- Use `std::unique_ptr` for exclusive ownership
- Use `std::shared_ptr` only when shared ownership is required
- Raw pointers are acceptable only as non-owning observers of objects whose lifetime is managed elsewhere

```cpp
// WRONG: Raw new/delete
Widget* w = new Widget();
// ... if exception thrown here, memory leaks
delete w;

// CORRECT: Smart pointer
auto w = std::make_unique<Widget>();
// automatically freed when scope exits, even on exception
```

## Integer Overflow

- Use `<cstdint>` fixed-width types (`int32_t`, `uint64_t`) for sizes and indices
- Check arithmetic that could overflow, especially with user-supplied values
- Use compiler sanitizers (`-fsanitize=integer`) during testing

```cpp
// WRONG: Silent overflow
size_t total = count * element_size; // can overflow

// CORRECT: Checked multiplication
if (count > 0 && element_size > SIZE_MAX / count) {
    throw std::overflow_error("allocation size overflow");
}
size_t total = count * element_size;
```

## Static Analysis

Run all of these in CI:

- **clang-tidy** with security-related checks enabled (`bugprone-*`, `cert-*`, `concurrency-*`)
- **cppcheck** with `--enable=all` for supplemental coverage
- **AddressSanitizer** (`-fsanitize=address`) for memory errors in tests
- **UndefinedBehaviorSanitizer** (`-fsanitize=undefined`) for UB detection

```cmake
# CMakeLists.txt — enable sanitizers for debug builds
if(CMAKE_BUILD_TYPE STREQUAL "Debug")
    add_compile_options(-fsanitize=address,undefined -fno-omit-frame-pointer)
    add_link_options(-fsanitize=address,undefined)
endif()
```

## Secret Management

```cpp
// NEVER: Hardcoded secrets
const std::string api_key = "sk-proj-xxxxx";

// ALWAYS: Environment variables
const char* api_key = std::getenv("API_KEY");
if (!api_key) {
    throw std::runtime_error("API_KEY environment variable must be set");
}
```

- Zeroize sensitive data after use with `explicit_bzero` or `SecureZeroMemory`
- Never log secrets or include them in error messages
- Use constant-time comparison for secret values to prevent timing attacks

## Input Validation

- Validate and sanitize all external input (network, files, CLI arguments)
- Set maximum sizes for all dynamically-sized inputs
- Use allowlists over denylists for input filtering
- Never pass unsanitized input to `system()`, `popen()`, or format strings

```cpp
// WRONG: Command injection
std::string cmd = "ls " + user_path;
system(cmd.c_str());

// CORRECT: Use filesystem APIs directly
for (const auto& entry : std::filesystem::directory_iterator(validated_path)) {
    // process entry
}
```

## Agent Support

- Use **security-reviewer** skill for comprehensive security audits
