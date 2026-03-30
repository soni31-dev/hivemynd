# HiveMynd

**Unified AI development framework merging structured agile lifecycle with coding harness.**

HiveMynd brings together the best of two worlds: the structured, agent-driven agile workflows of the BMAD-METHOD and the production-grade coding harness of Everything Claude Code. The result is a single framework that covers the entire software development lifecycle -- from product discovery through implementation -- powered by specialized AI agents.

---

## Overview

HiveMynd uses a **two-tier agent model**:

- **Persona Agents** (Tier 1) -- Full-personality agents with names, communication styles, and deep domain expertise. They guide you through structured workflows like PRD creation, architecture design, sprint planning, and more. You talk to them by name.
- **Task Subagents** (Tier 2) -- Focused, tool-equipped specialists that handle discrete coding tasks: reviewing code, resolving build errors, running E2E tests, cleaning up dead code. They are invoked automatically or on demand during implementation.

Together, the two tiers cover everything from "I have an idea" to "Ship it."

---

## Quick Start

```bash
npx hivemynd install
```

The installer will:
1. Ask which platform you use (Claude Code, Cursor, Codex, Gemini, ChatGPT, OpenCode)
2. Ask which modules to install (core, lifecycle, quickflow, harness)
3. Ask which programming languages to enable (for language-specific rules and hooks)
4. Copy the appropriate files into your project
5. Create the `_hivemynd/` configuration directory

---

## Persona Agents

These are the named agents you interact with directly. Each has a personality, domain expertise, and menu-driven workflows.

| Agent ID | Name | Role |
|---|---|---|
| `hive-agent-chief` | Nova | Chief of Staff -- coordinates multi-agent workflows, triages and routes requests |
| `hive-agent-analyst` | Mary | Business Analyst -- strategic analysis, requirements discovery, research |
| `hive-agent-pm` | John | Product Manager -- PRD creation, product vision, requirements management |
| `hive-agent-architect` | Winston | System Architect -- technical design, architecture decisions, system modeling |
| `hive-agent-dev` | Amelia | Senior Developer -- story execution, code implementation, technical problem-solving |
| `hive-agent-qa` | Quinn | QA Engineer -- test automation, quality assurance, coverage analysis |
| `hive-agent-sm` | Bob | Scrum Master -- sprint planning, story preparation, agile ceremonies |
| `hive-agent-ux` | Sally | UX Designer -- user experience design, UI specifications, wireframing |
| `hive-agent-tech-writer` | Paige | Tech Writer -- documentation, knowledge curation, technical writing |
| `hive-agent-solo` | Barry | Solo Dev -- rapid full-stack spec and implementation via QuickFlow |

---

## Task Subagents

These specialists handle discrete implementation tasks. They are tool-equipped and model-optimized for their specific role.

| Subagent | Role | Model |
|---|---|---|
| `planner` | Implementation planning, feature breakdown, dependency analysis | opus |
| `architect` | System design, scalability review, technical decisions | opus |
| `code-reviewer` | Code quality, security, and maintainability review | sonnet |
| `security-reviewer` | Vulnerability detection, OWASP Top 10, secrets scanning | sonnet |
| `database-reviewer` | PostgreSQL optimization, schema design, RLS, performance | sonnet |
| `build-resolver` | Build/TypeScript error resolution with minimal diffs | sonnet |
| `refactor-cleaner` | Dead code removal, duplicate elimination, dependency cleanup | sonnet |
| `e2e-runner` | End-to-end test creation, maintenance, and execution | sonnet |
| `doc-updater` | Codemap generation, README updates, documentation sync | haiku |
| `loop-operator` | Autonomous loop management, progress monitoring, stall recovery | sonnet |

---

## Lifecycle Phases

HiveMynd's lifecycle module implements a 4-phase agile workflow:

### Phase 1: Analysis
Research, requirements gathering, and product brief creation. Driven by the Analyst (Mary) and Product Manager (John).

### Phase 2: Planning
PRD creation, UX design, architecture design, and epic/story breakdown. Involves the PM (John), Architect (Winston), UX Designer (Sally), and Scrum Master (Bob).

### Phase 3: Solutioning
Implementation readiness checks, sprint planning, and story preparation. Led by the Scrum Master (Bob) with Architect (Winston) and QA (Quinn).

### Phase 4: Implementation
Story development, code review, testing, and documentation. Driven by the Developer (Amelia) with support from task subagents for code review, security, testing, and more.

---

## QuickFlow

For rapid development without the full lifecycle ceremony, QuickFlow provides a streamlined path:

- **Solo Dev (Barry)** handles spec and implementation in a single session
- Quick spec generation from a brief description
- Immediate transition to development
- Built-in validation and review

Ideal for small features, prototypes, bug fixes, and solo projects.

---

## Harness

The harness module provides the coding infrastructure that powers implementation:

### Skills
Reusable capabilities that agents can invoke: advanced elicitation, brainstorming, editorial review, document sharding, party mode (multi-perspective review), and more.

### Commands
Direct actions available via slash commands or agent menus: create PRD, create architecture, sprint planning, code review, project context generation, and more.

### Rules
Language-specific coding rules loaded on demand. Available for: TypeScript, Python, Go, Kotlin, Swift, PHP, Perl, Java, C++, and more.

### Hooks
Event-driven automations triggered by file changes, pre-commit, post-save, and other lifecycle events. Configurable via hook profiles (minimal, standard, strict).

### Continuous Learning
The `_hivemynd/` directory stores project-specific knowledge that agents accumulate over time: project context, discovered patterns, lessons learned, and configuration.

---

## Platform Support

HiveMynd installs into any AI-powered development environment:

| Platform | Status |
|---|---|
| Claude Code | Supported |
| Cursor | Supported |
| Codex | Supported |
| Gemini | Supported |
| ChatGPT | Supported |
| OpenCode | Supported |

Each platform gets a tailored installation that maps HiveMynd's agent model to the platform's native capabilities (AGENTS.md, .cursorrules, etc.).

---

## Project Structure

```
hivemynd/
  src/
    core/           # Persona agents, task subagents, core skills
    lifecycle/      # 4-phase agile workflow tasks and templates
    quickflow/      # Rapid development workflows
    harness/        # Coding skills, commands, rules, hooks
    utility/        # Shared agent components and helpers
  platforms/        # Platform-specific installation adapters
  contexts/         # Shared context files
  scripts/          # Build and installation scripts
  tools/            # Development tooling
  tests/            # Test suite
  examples/         # Example configurations
```

---

## Credits & Attribution

HiveMynd unifies two open-source frameworks into a single development system:

- **[BMAD Method](https://github.com/bmad-code-org/BMAD-METHOD)** by BMad Code — All persona agents, lifecycle workflows, validation steps, distillator, party mode, and structured agile methodology. HiveMynd's planning layer is BMAD.
- **[Everything Claude Code](https://github.com/affaan-m/everything-claude-code)** by Affaan Mustafa — All task subagents, slash commands, hook system, continuous learning, coding rules, and harness skills. HiveMynd's execution layer is ECC.

### What HiveMynd adds:
- Two-tier agent architecture (persona agents + task subagents)
- Nova (Chief of Staff) coordinator agent
- Cross-platform configs (ChatGPT, Cursor, Codex, Gemini, OpenCode)
- Rust, Java, C++ language support (rules + hooks)
- Unified installer and module system

---

## License

[MIT](LICENSE)
