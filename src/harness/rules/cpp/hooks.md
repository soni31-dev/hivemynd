---
paths:
  - "**/*.cpp"
  - "**/*.hpp"
  - "**/*.h"
  - "**/*.cc"
  - "**/*.cxx"
  - "**/CMakeLists.txt"
---
# C++ Hooks

> This file extends [common/hooks.md](../common/hooks.md) with C++ specific content.

## PostToolUse Hooks

Configure in `~/.claude/settings.json`:

- **clang-format**: Auto-format C++ files after edit (`.clang-format` config in project root)
- **clang-tidy**: Run static analysis after editing C++ files to catch common mistakes
- **cppcheck**: Run `cppcheck --enable=all --error-exitcode=1` after edit for supplemental static analysis
- **compile check**: Run `cmake --build build --target <file_target>` after edit to verify compilation

## Stop Hooks

- **std::cout audit**: Check all modified files for `std::cout` and `printf` in non-main code before session ends
- **ctest**: Run `ctest --test-dir build` to verify no test regressions before session ends
- **clang-tidy full scan**: Run clang-tidy on all modified files before session ends
