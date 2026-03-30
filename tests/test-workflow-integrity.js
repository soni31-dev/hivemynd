#!/usr/bin/env node
// Tests workflow structure, step files, and agent SKILL.md integrity

const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
let passed = 0, failed = 0, errors = [];

function test(name, fn) {
  try { fn(); passed++; console.log(`  \u2713 ${name}`); }
  catch (e) { failed++; errors.push({ name, error: e.message }); console.log(`  \u2717 ${name}: ${e.message}`); }
}

function findFiles(dir, pattern) {
  const results = [];
  if (!fs.existsSync(dir)) return results;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) results.push(...findFiles(full, pattern));
    else if (pattern.test(entry.name)) results.push(full);
  }
  return results;
}

// Inline workflow directories that intentionally skip micro-file architecture
const INLINE_WORKFLOWS = [
  'hive-domain-research', 'hive-market-research', 'hive-technical-research',
  'hive-qa-generate-e2e-tests', 'hive-sprint-status', 'hive-retrospective',
  'hive-correct-course', 'hive-dev-story'
];

console.log('\n[Workflow Integrity Tests]');

// Test: all workflow.md files have architecture rules or inline marker
const workflows = findFiles(path.join(ROOT, 'src'), /^workflow\.md$/);
for (const wf of workflows) {
  const rel = path.relative(ROOT, wf);
  const content = fs.readFileSync(wf, 'utf-8');
  const dirName = path.basename(path.dirname(wf));
  const isInline = INLINE_WORKFLOWS.some(n => dirName.includes(n));

  test(`workflow has rules or inline marker: ${rel}`, () => {
    const hasRules = /architecture|micro-file|step-file|sequential|WORKFLOW ARCHITECTURE/i.test(content);
    const hasInlineMarker = /INLINE WORKFLOW|inline.steps|steps are embedded/i.test(content);
    if (!hasRules && !hasInlineMarker && !isInline) {
      throw new Error('Missing workflow architecture rules and no inline marker');
    }
  });
}

// Test: step files have "Load next" or are final steps
const stepFiles = findFiles(path.join(ROOT, 'src'), /^step-.*\.md$/);
let finalStepPatterns = /complete|final|exit|graceful|report-complete|polish|present|synthesis|assessment/i;
for (const sf of stepFiles) {
  const rel = path.relative(ROOT, sf);
  const content = fs.readFileSync(sf, 'utf-8');
  const name = path.basename(sf);
  const isFinal = finalStepPatterns.test(name);

  test(`step file navigation: ${path.basename(sf)}`, () => {
    const hasNext = /load\s+[`"']?\.\//i.test(content) ||
                    /follow.*\.\//i.test(content) ||
                    /next.*step/i.test(content) ||
                    /NEXT STEP/i.test(content);
    const contentIsFinal = /workflow complete|session complete|process complete/i.test(content);
    if (!hasNext && !isFinal && !contentIsFinal) {
      throw new Error('No "Load next" reference and not a final step');
    }
  });
}

// Test: every persona agent SKILL.md has required elements
const agentDirs = fs.readdirSync(path.join(ROOT, 'src', 'core', 'agents'), { withFileTypes: true })
  .filter(e => e.isDirectory() && e.name.startsWith('hive-agent-'));

for (const agentDir of agentDirs) {
  const skillPath = path.join(ROOT, 'src', 'core', 'agents', agentDir.name, 'SKILL.md');
  if (!fs.existsSync(skillPath)) {
    test(`agent exists: ${agentDir.name}`, () => { throw new Error('SKILL.md missing'); });
    continue;
  }
  const content = fs.readFileSync(skillPath, 'utf-8');

  test(`${agentDir.name}: has YAML frontmatter`, () => {
    if (!content.startsWith('---')) throw new Error('Missing --- frontmatter');
    if (content.indexOf('---', 3) === -1) throw new Error('Missing closing ---');
  });

  test(`${agentDir.name}: has hive-init call`, () => {
    if (!/hive-init/i.test(content)) throw new Error('No hive-init reference');
  });

  test(`${agentDir.name}: has persistence rule`, () => {
    if (!/embody this persona/i.test(content)) throw new Error('Missing persistence rule');
  });

  test(`${agentDir.name}: has capabilities table`, () => {
    if (!/\|\s*Code\s*\|/i.test(content)) throw new Error('No capabilities table');
  });

  test(`${agentDir.name}: has STOP and WAIT`, () => {
    if (!/STOP and WAIT/i.test(content)) throw new Error('Missing STOP and WAIT');
  });
}

console.log(`\nWorkflow Integrity: ${passed} passed, ${failed} failed`);
module.exports = { passed, failed, errors };
