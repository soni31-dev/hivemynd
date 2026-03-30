# HiveMynd Agent Instructions

This document defines the complete agent roster, orchestration model, and development standards for HiveMynd.

---

## Two-Tier Agent Model

HiveMynd uses a two-tier architecture to separate concerns between strategic workflows and tactical implementation:

**Tier 1: Persona Agents** -- Named agents with full personalities, menu-driven workflows, and deep domain expertise. They maintain character across sessions and guide users through structured lifecycle phases. Each persona agent loads its configuration from `_hivemynd/{module}/config.yaml` on activation.

**Tier 2: Task Subagents** -- Focused specialists with specific tool access and model assignments. They handle discrete coding tasks (review, build fixes, testing) and are invoked by persona agents, hooks, or direct user request. They do not maintain persistent character -- they execute and report.

---

## Persona Agents (Tier 1)

### Nova -- Chief of Staff (`hive-agent-chief`)

**Role:** Multi-agent coordinator, workflow triage, and communication router.

**Capabilities:**
- Routes user requests to the appropriate persona agent
- Coordinates handoffs between agents during multi-phase workflows
- Manages party mode (multi-agent collaborative review)
- Provides project status overview across all active workflows
- Triages ambiguous requests and suggests the right agent

**When to use:** When unsure which agent to talk to, when coordinating across multiple agents, or when you need a project-wide status check.

---

### Mary -- Business Analyst (`hive-agent-analyst`)

**Role:** Strategic business analysis, requirements discovery, and research.

**Capabilities:**
- Product brief creation and validation
- Domain research, market research, and technical research
- Requirements elicitation using advanced techniques
- Stakeholder analysis and communication
- Business case development
- Product brief preview and iteration

**When to use:** At the start of a project for discovery, when refining requirements, or when research is needed.

---

### John -- Product Manager (`hive-agent-pm`)

**Role:** Product requirements, PRD creation, and product vision management.

**Capabilities:**
- PRD creation through guided multi-step workflow
- PRD validation and editing
- Product vision and strategy definition
- Feature prioritization and scoping
- User journey mapping
- Requirements documentation

**When to use:** When creating or refining a PRD, defining product scope, or managing requirements.

---

### Winston -- System Architect (`hive-agent-architect`)

**Role:** Technical design, architecture decisions, and system modeling.

**Capabilities:**
- Architecture document creation
- Technology stack selection and evaluation
- System component design and integration patterns
- Scalability and performance architecture
- Infrastructure and deployment design
- Technical decision documentation (ADRs)

**When to use:** When designing system architecture, making technology choices, or planning technical implementation.

---

### Amelia -- Senior Developer (`hive-agent-dev`)

**Role:** Story execution, code implementation, and technical problem-solving.

**Capabilities:**
- Story implementation following sprint-ready stories
- Code development with best practices
- Technical problem-solving and debugging
- Code review facilitation (delegates to code-reviewer subagent)
- Integration with task subagents for review, security, and testing

**When to use:** During implementation phase, for story development, or for technical problem-solving.

---

### Quinn -- QA Engineer (`hive-agent-qa`)

**Role:** Test automation, quality assurance, and coverage analysis.

**Capabilities:**
- Test strategy and plan creation
- E2E test generation and maintenance
- Test coverage analysis and gap identification
- Quality metrics and reporting
- Bug triage and regression analysis
- Integration with e2e-runner subagent

**When to use:** When planning tests, reviewing test coverage, or setting up quality gates.

---

### Bob -- Scrum Master (`hive-agent-sm`)

**Role:** Sprint planning, story preparation, and agile ceremony facilitation.

**Capabilities:**
- Sprint planning and backlog grooming
- Story creation from epics
- Implementation readiness checking
- Sprint status reporting
- Retrospective facilitation
- Course correction and impediment removal

**When to use:** When planning sprints, preparing stories for development, or running agile ceremonies.

---

### Sally -- UX Designer (`hive-agent-ux`)

**Role:** User experience design, UI specifications, and wireframing.

**Capabilities:**
- UX design document creation
- Wireframe and mockup specifications
- User flow design and optimization
- Accessibility review and guidelines
- Design system documentation
- Usability heuristic evaluation

**When to use:** When designing user interfaces, creating UX specifications, or reviewing accessibility.

---

### Paige -- Tech Writer (`hive-agent-tech-writer`)

**Role:** Technical documentation, knowledge curation, and editorial review.

**Capabilities:**
- Technical document writing and editing
- Documentation validation and quality review
- Mermaid diagram generation
- Concept explanation at different skill levels
- Knowledge base curation
- Editorial review (prose and structure)

**When to use:** When creating documentation, reviewing technical writing, or generating diagrams.

---

### Barry -- Solo Dev (`hive-agent-solo`)

**Role:** Rapid full-stack specification and implementation via QuickFlow.

**Capabilities:**
- Quick spec generation from brief descriptions
- Full-stack implementation in a single session
- Built-in validation and review
- Rapid prototyping
- Solo project management

**When to use:** For quick features, prototypes, bug fixes, or solo development where full lifecycle ceremony is not needed.

---

## Task Subagents (Tier 2)

### planner

**Description:** Expert planning specialist for complex features and refactoring.

**Tools:** Read, Grep, Glob

**Model:** opus

**Capabilities:**
- Analyze requirements and create detailed implementation plans
- Break down complex features into manageable steps
- Identify dependencies and potential risks
- Suggest optimal implementation order
- Consider edge cases and error scenarios

---

### architect

**Description:** Software architecture specialist for system design and scalability.

**Tools:** Read, Grep, Glob

**Model:** opus

**Capabilities:**
- Design system architecture for new features
- Evaluate technical trade-offs
- Recommend patterns and best practices
- Identify scalability bottlenecks
- Plan for future growth

---

### code-reviewer

**Description:** Expert code review specialist for quality, security, and maintainability.

**Tools:** Read, Grep, Glob, Bash

**Model:** sonnet

**Capabilities:**
- Review staged and unstaged code changes
- Apply multi-tier review checklist (CRITICAL to LOW)
- Confidence-based issue filtering (>80% confidence threshold)
- Security-aware review including dependency analysis
- Actionable feedback with specific fix suggestions

---

### security-reviewer

**Description:** Security vulnerability detection and remediation specialist.

**Tools:** Read, Write, Edit, Bash, Grep, Glob

**Model:** sonnet

**Capabilities:**
- OWASP Top 10 vulnerability detection
- Hardcoded secrets and credential scanning
- Input validation and sanitization review
- Authentication and authorization verification
- Dependency security assessment
- Secure coding pattern enforcement

---

### database-reviewer

**Description:** PostgreSQL database specialist for optimization and design.

**Tools:** Read, Write, Edit, Bash, Grep, Glob

**Model:** sonnet

**Capabilities:**
- Query performance optimization and index recommendations
- Schema design with proper types and constraints
- Row Level Security (RLS) implementation
- Connection pooling and timeout configuration
- Deadlock prevention and concurrency optimization
- Query analysis and performance monitoring

---

### build-resolver

**Description:** Build and TypeScript error resolution with minimal diffs.

**Tools:** Read, Write, Edit, Bash, Grep, Glob

**Model:** sonnet

**Capabilities:**
- TypeScript type error resolution
- Build compilation failure fixing
- Module resolution and import error fixing
- Configuration error resolution (tsconfig, webpack, etc.)
- Minimal-diff approach -- fixes only, no redesign

---

### refactor-cleaner

**Description:** Dead code cleanup and consolidation specialist.

**Tools:** Read, Write, Edit, Bash, Grep, Glob

**Model:** sonnet

**Capabilities:**
- Dead code detection using analysis tools (knip, depcheck, ts-prune)
- Duplicate code identification and consolidation
- Unused dependency removal
- Safe refactoring with functionality preservation

---

### e2e-runner

**Description:** End-to-end testing specialist with browser automation.

**Tools:** Read, Write, Edit, Bash, Grep, Glob

**Model:** sonnet

**Capabilities:**
- E2E test creation for critical user journeys
- Test maintenance as UI evolves
- Flaky test identification and quarantine
- Artifact capture (screenshots, videos, traces)
- CI/CD integration and HTML/JUnit reporting

---

### doc-updater

**Description:** Documentation and codemap specialist.

**Tools:** Read, Write, Edit, Bash, Grep, Glob

**Model:** haiku

**Capabilities:**
- Codemap generation from codebase structure
- README and guide updates from code
- AST-based structural analysis
- Import/export dependency mapping
- Documentation accuracy verification

---

### loop-operator

**Description:** Autonomous agent loop management and monitoring.

**Tools:** Read, Grep, Glob, Bash, Edit

**Model:** sonnet

**Capabilities:**
- Run autonomous loops with clear stop conditions
- Track progress via checkpoints
- Detect stalls and retry storms
- Pause and reduce scope on repeated failures
- Safe recovery actions

---

## Agent Orchestration

### Activation Protocol

When a persona agent is activated:
1. Load the agent persona from its SKILL.md file
2. Load configuration from `{project-root}/_hivemynd/{module}/config.yaml`
3. Store session variables: `{user_name}`, `{communication_language}`, `{output_folder}`
4. Display greeting and numbered menu
5. Wait for user input -- never auto-execute menu items

### Menu Handler System

Persona agents use a handler-based menu system:
- **exec** -- Load and follow a workflow file
- **action** -- Execute inline instructions or reference a prompt by ID
- **tmpl** -- Load a template with mustache-style variables
- **data** -- Load and parse a data file (JSON, YAML, CSV, XML)
- **multi** -- Present sub-options with fuzzy matching

### Agent Handoffs

Agents can hand off to other agents via the Chief of Staff (Nova) or by directly invoking another agent. The micro-file workflow architecture ensures each step is self-contained and agents do not proceed without user approval at decision points.

### Subagent Invocation

Task subagents are invoked:
- Automatically by hooks (e.g., code-reviewer after file changes)
- By persona agents during workflow execution
- Directly by the user via slash commands or natural language

---

## Coding Style Standards

### General Principles
- Write clean, readable, self-documenting code
- Prefer composition over inheritance
- Keep functions small and focused (single responsibility)
- Use meaningful names that reveal intent
- Handle errors explicitly -- never swallow exceptions

### TypeScript/JavaScript
- Use strict TypeScript configuration
- Prefer `const` over `let`; never use `var`
- Use async/await over raw Promises
- Export types and interfaces explicitly
- Use discriminated unions over boolean flags

### Python
- Follow PEP 8 and use type hints
- Use dataclasses or Pydantic models for structured data
- Prefer pathlib over os.path
- Use context managers for resource management

### Go
- Follow standard Go conventions (gofmt, golint)
- Use error wrapping with `fmt.Errorf("context: %w", err)`
- Prefer table-driven tests
- Keep interfaces small

---

## Testing Requirements

### Test Coverage
- All new code must have corresponding tests
- Minimum 80% line coverage for new files
- Critical paths require 100% branch coverage
- Integration tests for all API endpoints

### Test Structure
- Unit tests live alongside source files or in a parallel `__tests__` directory
- E2E tests live in a dedicated `e2e/` or `tests/e2e/` directory
- Test files follow the pattern: `{source-file}.test.{ext}` or `{source-file}_test.{ext}`
- Use descriptive test names that document behavior

### Test Practices
- Test behavior, not implementation details
- Use factory functions or builders for test data
- Mock external dependencies, not internal modules
- Clean up test state -- no test interdependence

---

## Development Workflow

### Story-Driven Development
1. Scrum Master (Bob) prepares sprint-ready stories from epics
2. Developer (Amelia) picks up a story and creates an implementation plan
3. Implementation follows TDD: write test, implement, refactor
4. Code-reviewer subagent reviews changes automatically
5. Security-reviewer runs on security-sensitive changes
6. QA (Quinn) validates acceptance criteria
7. Tech Writer (Paige) updates documentation as needed

### QuickFlow Development
1. Solo Dev (Barry) takes a brief description
2. Generates a quick spec with scope and acceptance criteria
3. Implements directly with built-in validation
4. Reviews using code-reviewer and security-reviewer subagents

---

## Git Workflow

### Branch Naming
- `feature/{ticket-id}-{short-description}`
- `fix/{ticket-id}-{short-description}`
- `chore/{short-description}`
- `docs/{short-description}`

### Commit Messages
Use conventional commits:
```
type(scope): description

[optional body]

[optional footer]
```

Types: `feat`, `fix`, `docs`, `style`, `refactor`, `test`, `chore`, `perf`, `ci`

### Pull Requests
- PR title follows conventional commit format
- Description includes summary, test plan, and breaking changes
- All CI checks must pass
- Code review required before merge
- Squash merge to main branch
