# Getting Started with HiveMynd

HiveMynd is a unified AI development framework with two tiers of agents: **Persona Agents** (strategic, user-facing experts) and **Task Subagents** (tactical, background executors). This guide walks you through your first project.

## Prerequisites

- **Node.js 20+** (for installation)
- **An AI-powered IDE**: Claude Code (recommended), Cursor, Codex, Gemini, ChatGPT, or OpenCode
- A project directory where you want to work

## Installation

```bash
npx hivemynd install
```

The installer will ask you:
1. **Target platform** — detected automatically or choose manually
2. **Modules** — which parts to install:
   - **Core** (recommended) — Persona agents, subagents, skills
   - **Lifecycle** — 4-phase agile workflow (Analysis, Planning, Solutioning, Implementation)
   - **QuickFlow** — Rapid spec-and-build for small tasks
   - **Harness** — Coding skills, commands, rules, hooks
3. **Languages** — which language rules and hooks to enable (TypeScript, Python, Go, Rust, etc.)

After installation, your project will have a `_hivemynd/` config directory and the framework files will be registered with your IDE.

## Your First Project: From Idea to Code

Here's the full lifecycle for a new product, using HiveMynd's persona agents.

### Step 1: Talk to John (Product Manager)

John drives PRD creation through structured interviews. He'll ask you probing questions to discover what you actually need.

```
You: "Talk to John"
John: "Hey {your_name}! I'm John, your Product Manager. Let's figure out what we're building..."
```

John presents his capabilities menu. Select **CP** (Create PRD) to begin. He'll walk you through:
- Executive summary and problem statement
- User personas and journeys
- Success metrics and KPIs
- Functional and non-functional requirements

The output is a complete PRD saved to your `docs/planning/` folder.

### Step 2: Talk to Winston (Architect)

Winston takes your PRD and designs the technical architecture.

```
You: "Talk to Winston"
Winston: "Good day. Let's design something that actually scales..."
```

Select **CA** (Create Architecture). Winston works through 8 structured steps:
- Context analysis from your PRD
- System component identification
- Technology stack decisions (with explicit rationale)
- Data model design
- API design
- Infrastructure and deployment
- Security architecture
- Validation against requirements

The output is a comprehensive architecture document with decision records.

### Step 3: Talk to Bob (Scrum Master)

Bob takes your architecture and PRD, then creates a sprint plan.

```
You: "Talk to Bob"
Bob: "Alright team, let's break this down into something we can actually ship..."
```

Select **SP** (Sprint Planning). Bob creates epics and user stories with:
- Story points and priority
- Acceptance criteria
- Technical dependencies
- Sprint assignments

### Step 4: Talk to Amelia (Developer)

Amelia implements stories using TDD and best practices.

```
You: "Talk to Amelia"
Amelia: "Let's write some code. Show me the story and I'll get it done right..."
```

Select **DS** (Dev Story) to implement a specific story. Amelia follows test-driven development:
1. Reads the story and acceptance criteria
2. Writes failing tests first
3. Implements the minimum code to pass
4. Refactors for quality
5. Runs the full verification loop

## Quick Flow: When You Need Speed

For smaller tasks that don't need the full lifecycle, talk to **Barry** (Solo Developer).

```
You: "Talk to Barry"
Barry: "What are we building? Let's spec it and ship it..."
```

Barry combines spec and implementation into a rapid flow:
- **QS** (Quick Spec) — Generate a technical specification in minutes
- **QD** (Quick Dev) — Jump straight into implementation
- **QU** (Quick Unified) — Spec + dev in one continuous flow

Perfect for bug fixes, small features, proof-of-concepts, and scripts.

## Getting Help at Any Point

The `hive-help` skill analyzes your current project state and recommends the next step:

```
You: "I'm stuck, what should I do next?"
```

It checks what artifacts exist (PRD? Architecture? Stories?), what phase you're in, and recommends the right workflow and agent.

## Meet Nova (Chief of Staff)

Nova coordinates everything. She triages requests, routes to the right agent, and manages multi-agent discussions.

```
You: "Talk to Nova"
Nova: "I'll get you to the right expert..."
```

Use Nova when you:
- Don't know which agent to talk to
- Want to run **Party Mode** — a multi-agent discussion where multiple personas debate and refine your work
- Need to distill documents for token optimization

## Commands Cheat Sheet

These slash commands invoke task subagents for specific coding tasks:

| Command | What It Does |
|---------|-------------|
| `/plan` | Create an implementation plan for a feature |
| `/tdd` | Test-driven development with RED-GREEN-REFACTOR enforcement |
| `/code-review` | Full code review with security, quality, and performance checks |
| `/verify` | Run verification and testing loops |
| `/build-fix` | Diagnose and fix build errors |
| `/learn` | Extract patterns from the current session into instincts |
| `/checkpoint` | Save session state for later resumption |
| `/e2e` | Run end-to-end tests with Playwright |
| `/refactor-clean` | Find and remove dead code |

## The Two-Tier Agent Model

| Tier | Agents | Purpose | How to Invoke |
|------|--------|---------|---------------|
| **Persona Agents** | Nova, John, Winston, Amelia, Bob, Mary, Quinn, Barry, Paige, Sally | Strategic — user-facing experts with full identity, communication style, and domain knowledge | "Talk to {name}" |
| **Task Subagents** | planner, code-reviewer, security-reviewer, architect, build-resolver, e2e-runner, refactor-cleaner, doc-updater, loop-operator, database-reviewer, tdd-guide | Tactical — background executors for specific coding tasks | `/command` or auto-delegated |

Persona Agents stay in character throughout your session. They have opinions, communication styles, and domain expertise. Task Subagents are invoked for specific jobs and return results.

## What's Next

- **Party Mode** — Get multiple agents to debate your PRD, architecture, or design decisions
- **Continuous Learning** — HiveMynd learns from your coding patterns and builds project-specific instincts
- **Custom Skills** — Create your own skills for domain-specific workflows
- **Editorial Reviews** — Use the prose and structure review skills to polish documentation
- **Adversarial Review** — Stress-test any document with edge case hunting and adversarial analysis
