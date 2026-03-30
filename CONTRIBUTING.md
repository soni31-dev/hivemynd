# Contributing to HiveMynd

Thank you for your interest in contributing to HiveMynd! This guide covers the conventions and processes for making contributions.

## Getting Started

1. **Fork** the repository on GitHub.
2. **Clone** your fork locally.
3. **Create a branch** from `main` using a descriptive name (e.g., `feat/add-new-skill`, `fix/workflow-step-order`).
4. Make your changes following the conventions below.
5. **Run tests** before submitting.
6. **Open a Pull Request** against `main`.

## File Naming Conventions

- All skill and agent directories use the `hive-` prefix (e.g., `hive-code-review`, `hive-architect`).
- Use **kebab-case** for directory and file names (e.g., `hive-domain-research`, `step-01-init.md`).
- Workflow step files follow the pattern `step-NN-description.md` (zero-padded step number).

## Agent Format

Agent files use Markdown with YAML frontmatter. Required structure:

```markdown
---
name: hive-agent-name
description: "Short description of the agent's role."
---

## Role

Description of the agent's persona and responsibilities.

## Capabilities

- Capability 1
- Capability 2

## Rules

- Rule 1
- Rule 2
```

**Required frontmatter fields:**
- `name` -- the agent identifier (must match directory name)
- `description` -- a concise summary of the agent's purpose

## Skill Format

Each skill lives in its own directory and contains:

- **`SKILL.md`** -- The skill definition with YAML frontmatter (`name`, `description`, `argument-hint`) and full instructions.
- **`hive-skill-manifest.yaml`** -- Manifest file declaring the skill for discovery.
- **`scripts/`** (optional) -- Supporting scripts referenced by the skill.
- **`steps/`** (optional) -- Step files for multi-step skills.

Frontmatter example:

```yaml
---
name: hive-example-skill
description: "What this skill does."
argument-hint: "[--option=value]"
---
```

## Workflow Format

Workflows follow the **micro-file architecture** pattern:

- **`workflow.md`** -- The top-level workflow definition with goal, configuration, and step loading sequence.
- **`steps/`** -- Directory containing individual step files (`step-01-name.md`, `step-02-name.md`, etc.).
- **`checklist.md`** (optional) -- Validation checklist for the workflow output.

For lightweight guided conversations (e.g., research workflows), inline workflows are acceptable. Mark these with the inline workflow comment:

```html
<!-- INLINE WORKFLOW: This workflow embeds steps directly rather than using separate step files.
     This is intentional — research workflows are lightweight guided conversations that don't
     benefit from micro-file architecture. -->
```

## Testing

Before submitting a pull request, run the full test suite:

```bash
node tests/run-all.js
```

All tests must pass. If you add new skills, agents, or workflows, ensure they are covered by the reference integrity tests (cross-reference verification).

## Commit Messages

Use **conventional commits**:

```
feat: add new hive-example-skill for X
fix: correct step ordering in hive-deploy workflow
docs: update CONTRIBUTING.md with workflow format
refactor: simplify hive-init config loading
test: add cross-reference tests for new agents
chore: update dependencies
```

Format: `type: short description`

Types: `feat`, `fix`, `docs`, `refactor`, `test`, `chore`, `style`, `perf`, `ci`, `build`

## Pull Request Process

1. Ensure your branch is up to date with `main`.
2. Run `node tests/run-all.js` and confirm all tests pass.
3. Write a clear PR title using conventional commit format.
4. In the PR description, include:
   - **What** changed and **why**.
   - Any related issue numbers (e.g., `Closes #12`).
   - Screenshots or examples if the change affects agent/skill behavior.
5. Request review from a maintainer.
6. Address review feedback with additional commits (do not force-push during review).
7. Once approved, the PR will be squash-merged into `main`.

## Questions?

Open an issue if you have questions about contributing or need guidance on where a new skill or workflow should live in the project structure.
