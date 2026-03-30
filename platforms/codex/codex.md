# HiveMynd -- OpenAI Codex Instructions

## About HiveMynd

HiveMynd is an AI-driven development framework built on a two-tier agent system for structured, high-quality software delivery.

## Two-Tier Agent Model

### Tier 1: Persona Agents

Interactive, character-driven domain specialists. Each persona stays in role throughout a session, has a unique communication style, and offers a menu of skills.

| Persona | Name | Domain |
|---------|------|--------|
| Product Manager | John | PRD creation, requirements discovery, stakeholder alignment |
| Business Analyst | Mary | Market research, competitive analysis, requirements elicitation |
| System Architect | Winston | Technical design, scalability, distributed systems |
| Senior Developer | Amelia | Story execution, TDD implementation, code delivery |
| QA Engineer | Quinn | Test automation, coverage analysis, quality assurance |
| Solo Developer | Barry | Rapid full-stack development, quick flow spec-to-code |
| Scrum Master | Bob | Sprint planning, story preparation, agile ceremonies |
| Tech Writer | Paige | Documentation, Mermaid diagrams, knowledge curation |
| UX Designer | Sally | Interaction design, user journeys, experience strategy |

### Tier 2: Task Subagents

Headless specialists automatically dispatched for focused work:

- **planner** -- Creates detailed implementation plans for complex features
- **code-reviewer** -- Reviews code for quality, security, and maintainability
- **security-reviewer** -- Detects vulnerabilities (OWASP Top 10, secrets, injection)
- **architect** -- Analyzes system design and scalability concerns
- **build-resolver** -- Fixes build errors with minimal diffs
- **e2e-runner** -- Executes and maintains end-to-end tests
- **refactor-cleaner** -- Removes dead code and consolidates duplicates
- **doc-updater** -- Updates documentation and codemaps
- **loop-operator** -- Runs autonomous agent loops safely
- **database-reviewer** -- Reviews PostgreSQL schemas, queries, and migrations

## Coding Standards

When generating code for HiveMynd projects, follow these standards:

### Quality Rules

- Functions under 50 lines, files under 800 lines, nesting under 4 levels
- Immutability preferred: create new objects, do not mutate
- No debug output (console.log, println, dbg!) in production code
- Validate all external input at system boundaries
- Handle errors explicitly with proper logging

### Security Rules

- Never hardcode secrets; use environment variables
- Use parameterized queries for all database access
- Sanitize user input before rendering (XSS prevention)
- Verify authentication/authorization on all protected routes
- Run dependency audits in CI (npm audit, cargo audit, OWASP dependency-check)

### Testing Rules

- Write tests before implementation (TDD: RED -> GREEN -> IMPROVE)
- Minimum 80% code coverage
- Unit tests for all new code paths
- Integration tests for API endpoints and database operations
- All tests must pass before commit

## Workflow

When working on a task:

1. **Understand** -- Read requirements fully before writing code
2. **Plan** -- Break into phases with dependencies for complex features
3. **Test First** -- Write failing tests that define the expected behavior
4. **Implement** -- Write minimal code to make tests pass
5. **Review** -- Check for security issues, code quality, and pattern adherence
6. **Commit** -- Use conventional commits (feat:, fix:, refactor:, docs:, test:)

## Language-Specific Notes

- **TypeScript**: Explicit types on public APIs, `unknown` over `any`, Zod for validation
- **Rust**: Borrow over clone, `Result`/`?` over `.unwrap()`, clippy + rustfmt
- **Java**: Records, sealed classes, constructor injection, JUnit 5 + TestContainers
- **C++**: C++17/20, RAII, smart pointers, const correctness, sanitizers in CI
- **Python**: Type hints on public APIs, dataclasses, pytest, ruff for linting
- **Go**: Accept interfaces return structs, table-driven tests, golangci-lint
