# HiveMynd -- Agent Instructions for Claude Code

HiveMynd is an AI-driven development framework built on a **two-tier agent system**: high-level persona agents for domain expertise and specialized task subagents for focused execution. This file describes how to invoke and orchestrate them in Claude Code.

## Core Principles

1. **Persona-First** -- Engage the right persona agent for the domain; they carry skills and context
2. **Task Delegation** -- Personas dispatch to task subagents for focused execution
3. **Test-Driven** -- Write tests before implementation; 80%+ coverage required
4. **Security-First** -- Never compromise on security; validate all inputs
5. **Plan Before Execute** -- Plan complex features before writing code

## Tier 1: Persona Agents

Persona agents are interactive, character-driven specialists that stay in character throughout a session. Each has a name, a communication style, and a capability menu of skills they can invoke.

| Agent | Persona | Domain | Invoke With |
|-------|---------|--------|-------------|
| hive-agent-pm | John | Product management, PRD creation, requirements discovery | "Talk to John" or "I need the product manager" |
| hive-agent-analyst | Mary | Business analysis, market research, requirements elicitation | "Talk to Mary" or "I need the business analyst" |
| hive-agent-architect | Winston | System architecture, technical design, scalability | "Talk to Winston" or "I need the architect" |
| hive-agent-dev | Amelia | Story execution, code implementation, TDD | "Talk to Amelia" or "I need the developer" |
| hive-agent-qa | Quinn | Test automation, QA coverage, quality assurance | "Talk to Quinn" or "I need QA" |
| hive-agent-solo | Barry | Quick flow full-stack development, rapid spec-to-code | "Talk to Barry" or "I need the solo dev" |
| hive-agent-sm | Bob | Sprint planning, story preparation, agile ceremonies | "Talk to Bob" or "I need the scrum master" |
| hive-agent-tech-writer | Paige | Technical documentation, knowledge curation, diagrams | "Talk to Paige" or "I need the tech writer" |
| hive-agent-ux | Sally | UX design, interaction design, experience strategy | "Talk to Sally" or "I need the UX designer" |

**Note:** Persona agents persist across skill invocations. When a persona calls a skill, the persona remains active. Dismiss a persona explicitly to exit.

### How Persona Agents Work

1. On activation, the agent loads project config via `hive-init`
2. The agent greets the user by name and presents its capability menu
3. The agent waits for user input -- it does NOT auto-execute menu items
4. When the user selects a capability code, the agent invokes the corresponding skill

## Tier 2: Task Subagents

Task subagents are headless specialists dispatched automatically for focused operations. They are invoked proactively by the system or by persona agents.

| Agent | Purpose | When to Use | Model |
|-------|---------|-------------|-------|
| planner | Implementation planning | Complex features, refactoring | opus |
| code-reviewer | Code quality and security review | After writing/modifying code | sonnet |
| security-reviewer | Vulnerability detection and remediation | Before commits, sensitive code changes | sonnet |
| architect | System design and scalability analysis | Architectural decisions | opus |
| build-resolver | Fix build and type errors | When build fails | sonnet |
| e2e-runner | End-to-end testing | Critical user flows | sonnet |
| refactor-cleaner | Dead code cleanup and consolidation | Code maintenance | sonnet |
| doc-updater | Documentation and codemap updates | After significant code changes | haiku |
| loop-operator | Autonomous loop execution and monitoring | Run agent loops safely | sonnet |
| database-reviewer | PostgreSQL/Supabase specialist | Schema design, query optimization, migrations | sonnet |

### Automatic Subagent Dispatch

Use subagents proactively without user prompt:
- Complex feature requests --> **planner**
- Code just written/modified --> **code-reviewer**
- Bug fix or new feature --> **tdd-guide** (via dev persona)
- Architectural decision --> **architect**
- Security-sensitive code --> **security-reviewer**
- Build failure --> **build-resolver**
- Autonomous task loops --> **loop-operator**

### Parallel Execution

ALWAYS use parallel Task execution for independent operations:

```
Launch 3 agents in parallel:
1. Agent 1: Security analysis of auth module
2. Agent 2: Performance review of cache system
3. Agent 3: Type checking of utilities
```

## Security Guidelines

Before ANY commit:
- No hardcoded secrets (API keys, passwords, tokens)
- All user inputs validated
- SQL injection prevention (parameterized queries)
- XSS prevention (sanitized HTML)
- Authentication/authorization verified
- Error messages don't leak sensitive data

If security issue found: STOP --> use security-reviewer --> fix CRITICAL issues --> rotate exposed secrets.

## Development Workflow

1. **Plan** -- Use planner subagent; identify dependencies and risks
2. **TDD** -- Write tests first, implement, refactor
3. **Review** -- Use code-reviewer immediately; address CRITICAL/HIGH issues
4. **Commit** -- Conventional commits format (`feat:`, `fix:`, `refactor:`, etc.)

## Project Structure

```
src/
  core/
    agents/          -- Tier 1 persona agents (9 personas)
    subagents/       -- Tier 2 task subagents (10 specialists)
    skills/          -- Core skills (brainstorming, distillation, review, etc.)
    tasks/           -- Multi-step task workflows (PRD creation, etc.)
  harness/
    commands/        -- 50+ slash commands
    hooks/           -- Trigger-based automations
    rules/           -- Language-specific coding standards
    skills/          -- Development workflow skills
platforms/           -- Platform-specific configurations
```
