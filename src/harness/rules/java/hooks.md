---
paths:
  - "**/*.java"
  - "**/pom.xml"
  - "**/build.gradle"
  - "**/build.gradle.kts"
---
# Java Hooks

> This file extends [common/hooks.md](../common/hooks.md) with Java specific content.

## PostToolUse Hooks

Configure in `~/.claude/settings.json`:

- **Maven/Gradle compile**: Run `mvn compile -q` or `gradle compileJava -q` after editing `.java` files
- **SpotBugs**: Run static analysis after edit to catch common bug patterns
- **Checkstyle**: Enforce coding conventions after edit
- **Google Java Format**: Auto-format Java files after edit

## Stop Hooks

- **System.out.println audit**: Check all modified files for `System.out.println` before session ends
- **mvn test / gradle test**: Run tests to verify no regressions before session ends
- **SpotBugs full scan**: Run full SpotBugs analysis on modified modules
