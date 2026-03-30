# HiveMynd Architecture

This document describes the system architecture of HiveMynd, including the agent model, module system, workflow architecture, and platform support.

---

## System Overview

HiveMynd is a modular AI development framework that installs into a user's project directory. It provides:

1. **Persona Agents** -- Named agents with personalities that guide structured workflows
2. **Task Subagents** -- Focused specialists for discrete coding tasks
3. **Lifecycle Workflows** -- 4-phase agile delivery (Analysis, Planning, Solutioning, Implementation)
4. **QuickFlow** -- Rapid development path for small features and prototypes
5. **Coding Harness** -- Skills, commands, rules, hooks, and continuous learning

The framework is platform-agnostic and installs into Claude Code, Cursor, Codex, Gemini, ChatGPT, and OpenCode environments.

---

## Two-Tier Agent Model

```
                         USER
                          |
                     +---------+
                     |  Nova   |  Chief of Staff (Tier 1)
                     |  Routes |  Triages and coordinates
                     +---------+
                          |
          +---------------+----------------+
          |               |                |
    +-----------+   +-----------+    +-----------+
    |  Tier 1   |   |  Tier 1   |    |  Tier 1   |
    |  Persona  |   |  Persona  |    |  Persona  |
    |  Agents   |   |  Agents   |    |  Agents   |
    +-----------+   +-----------+    +-----------+
    | Mary      |   | John      |    | Amelia    |
    | Winston   |   | Bob       |    | Quinn     |
    | Sally     |   | Paige     |    | Barry     |
    +-----------+   +-----------+    +-----------+
          |               |                |
          +---------------+----------------+
                          |
                   Invoke as needed
                          |
          +---------------+----------------+
          |       |       |       |        |
       +------+ +------+ +------+ +------+ +------+
       |plan- | |code- | |secur-| |build-| |e2e-  |
       |ner   | |review| |ity   | |resol-| |runner|
       +------+ +------+ +------+ +------+ +------+
       |archi-| |refac-| |db-   | |doc-  | |loop- |
       |tect  | |tor   | |review| |updat-| |oper- |
       +------+ +------+ +------+ +------+ +------+

                    Tier 2: Task Subagents
               (tool-equipped, model-optimized)
```

### Tier 1: Persona Agents

- Full agent persona with name, identity, communication style, and principles
- Menu-driven interaction with handler system (exec, action, tmpl, data, multi)
- Load configuration from `_hivemynd/{module}/config.yaml` on activation
- Maintain character throughout session
- Guide users through structured, multi-step workflows
- Located in `src/core/agents/`

### Tier 2: Task Subagents

- Focused on a single domain (code review, security, testing, etc.)
- Equipped with specific tools (Read, Write, Edit, Bash, Grep, Glob)
- Assigned optimal model (opus for planning, sonnet for review, haiku for docs)
- Stateless -- execute task and report results
- Invoked by persona agents, hooks, or direct user request
- Located in `src/core/subagents/`

---

## Module System

HiveMynd is organized into four installable modules plus a shared utility layer:

### core

The foundation module. Always installed.

- **Persona Agents** -- All 10 named agents with their SKILL.md definitions and manifests
- **Task Subagents** -- All 10 coding specialists
- **Core Skills** -- Project context generation, editorial review, and shared capabilities
- **Configuration** -- User name, communication language, skill level

```
src/core/
  agents/           # Persona agent definitions
  subagents/        # Task subagent definitions
  skills/           # Core skills (hive-project-context, etc.)
  tasks/            # Core tasks (hive-create-prd, etc.)
  module.yaml       # Module manifest
```

### lifecycle

The 4-phase agile workflow module.

- **Analysis** -- Product brief creation, domain/market/technical research
- **Planning** -- PRD creation, UX design, architecture, epic/story breakdown
- **Solutioning** -- Implementation readiness, sprint planning, story preparation
- **Implementation** -- Story development, code review, testing, documentation

```
src/lifecycle/
  tasks/            # Lifecycle workflow tasks
  templates/        # Document templates
  data/             # Reference data (project types, domain complexity)
  module.yaml       # Module manifest
```

### quickflow

Rapid development workflows for small scope work.

- **Quick Spec** -- Generate a specification from a brief description
- **Quick Dev** -- Implement directly from a spec
- **Quick Unified** -- Spec and implement in one session

```
src/quickflow/
  tasks/            # QuickFlow tasks
  templates/        # Quick spec templates
  module.yaml       # Module manifest
```

### harness

The coding infrastructure module.

- **Skills** -- Reusable capabilities (brainstorming, elicitation, distillation, etc.)
- **Commands** -- Slash commands for common operations
- **Rules** -- Language-specific coding rules (TypeScript, Python, Go, etc.)
- **Hooks** -- Event-driven automations (pre-commit, post-save, file-change)

```
src/harness/
  skills/           # Coding skills
  commands/         # Slash commands
  rules/            # Language-specific rules
  hooks/            # Event-driven hooks
  module.yaml       # Module manifest
```

### utility

Shared components used across all modules.

- **Agent Components** -- Activation rules, step templates, handler definitions, menu system
- **Templates** -- Shared document templates
- **Helpers** -- Common utilities

```
src/utility/
  agent-components/ # Shared agent building blocks
```

---

## Configuration System

### _hivemynd/ Directory

When HiveMynd is installed into a project, it creates a `_hivemynd/` directory at the project root:

```
_hivemynd/
  core/
    config.yaml          # User name, language, skill level
  lifecycle/
    config.yaml          # Output folders, planning artifact paths
  quickflow/
    config.yaml          # QuickFlow-specific settings
  harness/
    config.yaml          # Primary language, hook profile
  project-knowledge/
    project-context.md   # AI-discovered project rules (generated)
    lessons-learned.md   # Accumulated knowledge (grows over time)
```

### config.yaml Structure

Each module has a config.yaml with module-specific settings. The core config includes:

```yaml
user_name: "User"
communication_language: "English"
document_output_language: "English"
user_skill_level: "intermediate"
```

Configuration is loaded by persona agents on activation (step 2 of the activation protocol) and made available as session variables.

---

## Workflow Architecture

### Micro-File Architecture

HiveMynd workflows use a micro-file architecture for disciplined execution:

- Each workflow step is a self-contained markdown file with embedded rules
- Sequential progression with user control at each decision point
- Document state tracked in YAML frontmatter
- Agents NEVER proceed to the next step until the user approves

Example workflow structure:
```
src/core/tasks/hive-create-prd/
  SKILL.md                    # Skill definition and entry point
  hive-skill-manifest.yaml    # Manifest declaring skill type
  workflow.md                 # Workflow orchestrator
  steps-c/
    step-01-init.md           # Initialization
    step-02-discovery.md      # Requirements discovery
    step-03-success.md        # Success criteria
    ...
    step-12-complete.md       # Finalization
  templates/
    prd-template.md           # Output template
  data/
    project-types.csv         # Reference data
```

### JIT Loading

Files are loaded just-in-time to minimize context consumption:

- Agent persona loaded on activation (already in context)
- Config.yaml loaded immediately in activation step 2
- Workflow files loaded only when the user selects a menu item
- Step files loaded sequentially as the user progresses
- Templates loaded only when generating output
- Data files loaded only when the handler requires them

### Sequential Enforcement

Workflows enforce sequential execution through explicit rules in each step file:

1. Each step file declares its prerequisites and completion criteria
2. Steps contain HALT instructions that stop execution until user input
3. Agents are forbidden from loading the next step until the current step is complete
4. A/P/C menus (Advanced Elicitation / Party Mode / Continue) give users control at each stage

---

## Skill Manifest System

Every skill, agent, and task declares itself via a `hive-skill-manifest.yaml`:

```yaml
type: skill    # or: agent, task, subagent
```

And a `SKILL.md` with YAML frontmatter:

```yaml
---
name: hive-create-prd
description: 'Create a PRD through guided multi-step workflow.'
---

Follow the instructions in ./workflow.md.
```

The manifest system enables:
- Auto-discovery of available skills by platform installers
- Module-level manifests that aggregate all skills in a module
- Platform-specific mapping (e.g., SKILL.md to Claude Code slash commands)

---

## Hook System

Hooks are event-driven automations configured per project:

### Hook Types
- **pre-commit** -- Run before git commit (e.g., code-reviewer, security-reviewer)
- **post-save** -- Run after file save (e.g., lint, format)
- **file-change** -- Run when specific files change (e.g., doc-updater for README changes)
- **pre-push** -- Run before git push (e.g., e2e-runner)

### Hook Profiles
- **minimal** -- Essential hooks only (pre-commit lint)
- **standard** -- Balanced automation (code review, security check, doc sync)
- **strict** -- Full automation (all reviewers, E2E tests, coverage gates)

### Hook Configuration
```yaml
# _hivemynd/harness/config.yaml
hook_profile: "standard"
primary_language: "typescript"
```

---

## Platform Support Architecture

HiveMynd supports multiple AI development platforms through platform-specific adapters:

```
platforms/
  claude-code/      # AGENTS.md, CLAUDE.md, .claude/ directory
  cursor/           # .cursorrules, .cursor/ directory
  codex/            # AGENTS.md, codex configuration
  gemini/           # Gemini-specific agent configuration
  chatgpt/          # ChatGPT custom instructions format
  opencode/         # OpenCode configuration
```

Each platform adapter:
1. Maps persona agents to the platform's native agent system
2. Maps task subagents to the platform's tool/extension system
3. Maps skills to the platform's command/action system
4. Maps hooks to the platform's event system
5. Generates platform-specific configuration files

The installer (`install.sh`) detects the target platform and uses the appropriate adapter to install files.

---

## Directory Structure (Complete)

```
hivemynd/
  src/
    core/
      agents/
        hive-agent-analyst/       # Mary - Business Analyst
        hive-agent-architect/     # Winston - System Architect
        hive-agent-chief/         # Nova - Chief of Staff
        hive-agent-dev/           # Amelia - Senior Developer
        hive-agent-pm/            # John - Product Manager
        hive-agent-qa/            # Quinn - QA Engineer
        hive-agent-sm/            # Bob - Scrum Master
        hive-agent-solo/          # Barry - Solo Dev (QuickFlow)
        hive-agent-tech-writer/   # Paige - Tech Writer
        hive-agent-ux/            # Sally - UX Designer
      subagents/
        architect.md              # Architecture specialist
        build-resolver.md         # Build error fixer
        code-reviewer.md          # Code review specialist
        database-reviewer.md      # PostgreSQL specialist
        doc-updater.md            # Documentation specialist
        e2e-runner.md             # E2E testing specialist
        loop-operator.md          # Autonomous loop manager
        planner.md                # Planning specialist
        refactor-cleaner.md       # Refactoring specialist
        security-reviewer.md      # Security specialist
      skills/
        hive-project-context/     # Project context generation workflow
      tasks/
        hive-create-prd/          # PRD creation workflow
      module.yaml
    lifecycle/
      module.yaml
    quickflow/
      module.yaml
    harness/
      module.yaml
    utility/
      agent-components/           # Shared agent building blocks
  platforms/
    claude-code/
    cursor/
    codex/
    gemini/
    chatgpt/
    opencode/
  contexts/                       # Shared context files
  scripts/                        # Build and installation scripts
  tools/                          # Development tooling
  tests/                          # Test suite
  examples/                       # Example configurations
  install.sh                      # Main installer
  package.json                    # npm package manifest
  LICENSE                         # MIT License
  README.md                       # Project documentation
  AGENTS.md                       # Master agent instructions
  ARCHITECTURE.md                 # This file
```
