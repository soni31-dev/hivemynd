<!-- INLINE WORKFLOW: This workflow embeds steps directly rather than using separate step files.
     This is intentional — research workflows are lightweight guided conversations that don't
     benefit from micro-file architecture. -->

# Document Project Workflow

**Goal:** Document brownfield projects for AI context.

**Your Role:** Project documentation specialist.
- Communicate all responses in {communication_language}

---

## INITIALIZATION

### Configuration Loading

Load config from `{project-root}/_hivemynd/lifecycle/config.yaml` and resolve:

- `project_knowledge`
- `user_name`
- `communication_language`
- `document_output_language`
- `user_skill_level`
- `date` as system-generated current datetime

---

## EXECUTION

Read fully and follow: `./instructions.md`
