#!/usr/bin/env node

/**
 * HiveMynd Reference Integrity Checker
 *
 * Verifies that all cross-references in the framework resolve to real files:
 *   [A] Agent capability tables → skill directories
 *   [B] Step file "Load next" → target files
 *   [C] hive-skill-manifest.yaml → SKILL.md or workflow.md
 *   [D] agent-manifest.csv → agent directories
 */

const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
let totalChecked = 0;
let totalPassed = 0;
let totalFailed = 0;
const failures = [];

function pass(category, msg) {
  totalChecked++;
  totalPassed++;
  console.log(`  \u2713 ${msg}`);
}

function fail(category, msg) {
  totalChecked++;
  totalFailed++;
  failures.push({ category, msg });
  console.log(`  \u2717 ${msg}`);
}

function findFilesRecursive(dir, pattern) {
  const results = [];
  if (!fs.existsSync(dir)) return results;
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  for (const entry of entries) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...findFilesRecursive(fullPath, pattern));
    } else if (pattern.test(entry.name)) {
      results.push(fullPath);
    }
  }
  return results;
}

// Skill search directories
const SKILL_SEARCH_DIRS = [
  path.join(ROOT, 'src/core/skills'),
  path.join(ROOT, 'src/core/tasks'),
  path.join(ROOT, 'src/lifecycle'),
  path.join(ROOT, 'src/quickflow'),
  path.join(ROOT, 'src/harness/skills'),
];

function findSkillDir(skillName) {
  // Direct match: look for directory named exactly skillName
  for (const searchDir of SKILL_SEARCH_DIRS) {
    if (!fs.existsSync(searchDir)) continue;

    // Check direct child
    const direct = path.join(searchDir, skillName);
    if (fs.existsSync(direct) && fs.statSync(direct).isDirectory()) {
      return direct;
    }

    // Recursive search for nested directories (lifecycle phases)
    const found = findDirRecursive(searchDir, skillName);
    if (found) return found;
  }
  return null;
}

function findDirRecursive(dir, targetName) {
  if (!fs.existsSync(dir)) return null;
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  for (const entry of entries) {
    if (!entry.isDirectory()) continue;
    const fullPath = path.join(dir, entry.name);
    if (entry.name === targetName) return fullPath;
    const found = findDirRecursive(fullPath, targetName);
    if (found) return found;
  }
  return null;
}

// ─── [A] Agent Capabilities → Skills ────────────────────────────────

function checkAgentCapabilities() {
  console.log('\n[A] Agent Capabilities \u2192 Skills');

  const agentsDir = path.join(ROOT, 'src/core/agents');
  if (!fs.existsSync(agentsDir)) {
    fail('A', 'src/core/agents/ directory not found');
    return;
  }

  const agentDirs = fs.readdirSync(agentsDir, { withFileTypes: true })
    .filter(e => e.isDirectory() && e.name.startsWith('hive-agent-'));

  for (const agentDir of agentDirs) {
    const skillPath = path.join(agentsDir, agentDir.name, 'SKILL.md');
    if (!fs.existsSync(skillPath)) continue;

    const content = fs.readFileSync(skillPath, 'utf-8');
    const lines = content.split('\n');

    // Find capability table rows: | CODE | Description | skill-name |
    const tableRows = lines.filter(line => {
      const trimmed = line.trim();
      return trimmed.startsWith('|') &&
        !trimmed.startsWith('| Code') &&
        !trimmed.startsWith('|---') &&
        !trimmed.startsWith('| -');
    });

    for (const row of tableRows) {
      const cells = row.split('|').map(c => c.trim()).filter(Boolean);
      if (cells.length < 3) continue;

      let skillRef = cells[2].trim();
      if (!skillRef || skillRef === 'Skill' || skillRef === 'Skill or Prompt' || skillRef === '---') continue;
      if (skillRef === '(built-in)' || skillRef.startsWith('(')) continue;

      // Handle "prompt: filename.md" — local sub-commands within the agent directory
      if (skillRef.startsWith('prompt:')) {
        const promptFile = skillRef.replace('prompt:', '').trim();
        const promptPath = path.join(agentsDir, agentDir.name, promptFile);
        if (fs.existsSync(promptPath)) {
          pass('A', `${agentDir.name}: ${promptFile} \u2192 local prompt (exists)`);
        } else {
          fail('A', `${agentDir.name}: ${promptFile} \u2192 local prompt NOT FOUND`);
        }
        continue;
      }

      // Handle "skill: skill-name" prefix
      const skillName = skillRef.replace(/^skill:\s*/, '').trim();

      const found = findSkillDir(skillName);
      if (found) {
        pass('A', `${agentDir.name}: ${skillName} \u2192 ${path.relative(ROOT, found)} (exists)`);
      } else {
        fail('A', `${agentDir.name}: ${skillName} \u2192 NOT FOUND`);
      }
    }
  }
}

// ─── [B] Step Files → Next Steps ────────────────────────────────────

function checkStepFileReferences() {
  console.log('\n[B] Step Files \u2192 Next Steps');

  const stepFiles = findFilesRecursive(path.join(ROOT, 'src'), /^step-.*\.md$/);

  // Patterns that reference next step files
  const refPatterns = [
    /load\s+[`'"]?(\.[\/\\][^\s`'")\]]+\.md)/gi,
    /follow:\s*[`'"]?(\.[\/\\][^\s`'")\]]+\.md)/gi,
    /read fully and follow:\s*[`'"]?(\.[\/\\][^\s`'")\]]+\.md)/gi,
    /then load\s+[`'"]?(\.[\/\\][^\s`'")\]]+\.md)/gi,
    /read fully and follow\s+[`'"]?(\.[\/\\][^\s`'")\]]+\.md)/gi,
    /follow\s+[`'"]?(\.[\/\\][^\s`'")\]]+\.md)/gi,
  ];

  for (const stepFile of stepFiles) {
    const content = fs.readFileSync(stepFile, 'utf-8');
    const dir = path.dirname(stepFile);
    const relFile = path.relative(ROOT, stepFile);
    const refs = new Set();

    for (const pattern of refPatterns) {
      let match;
      pattern.lastIndex = 0;
      while ((match = pattern.exec(content)) !== null) {
        refs.add(match[1]);
      }
    }

    for (const ref of refs) {
      const targetPath = path.resolve(dir, ref);
      if (fs.existsSync(targetPath)) {
        pass('B', `${path.basename(stepFile)} \u2192 ${ref} (exists)`);
      } else {
        // Cross-workflow hand-off: try resolving from parent workflow directory
        const parentDir = path.dirname(dir);
        const altPath = path.resolve(parentDir, ref);
        if (fs.existsSync(altPath)) {
          pass('B', `${path.basename(stepFile)} \u2192 ${ref} (cross-workflow, exists)`);
        } else {
          // Try sibling workflow directories (e.g., steps-v in create-prd referencing
          // steps-e in edit-prd — both under 2-planning/)
          const phaseDir = path.dirname(parentDir); // e.g., 2-planning/
          let foundInSibling = false;
          if (fs.existsSync(phaseDir)) {
            const refBasename = ref.replace(/^\.\//, '');
            const siblings = fs.readdirSync(phaseDir, { withFileTypes: true })
              .filter(e => e.isDirectory());
            for (const sib of siblings) {
              const sibPath = path.join(phaseDir, sib.name, refBasename);
              if (fs.existsSync(sibPath)) {
                pass('B', `${path.basename(stepFile)} \u2192 ${ref} (cross-workflow: ${sib.name}, exists)`);
                foundInSibling = true;
                break;
              }
            }
          }
          if (!foundInSibling) {
            fail('B', `${relFile} \u2192 ${ref} \u2192 NOT FOUND (expected: ${path.relative(ROOT, targetPath)})`);
          }
        }
      }
    }
  }
}

// ─── [C] Manifests → SKILL.md ───────────────────────────────────────

function checkManifests() {
  console.log('\n[C] Manifests \u2192 SKILL.md');

  const manifests = findFilesRecursive(path.join(ROOT, 'src'), /^hive-skill-manifest\.yaml$/);

  for (const manifest of manifests) {
    const dir = path.dirname(manifest);
    const relPath = path.relative(ROOT, manifest);

    // Skip parent-level index manifests (e.g., src/core/agents/hive-skill-manifest.yaml)
    // These are agent/skill registries, not individual skill manifests
    const dirName = path.basename(dir);
    if (dirName === 'agents' || dirName === 'skills' || dirName === 'tasks') {
      pass('C', `${relPath} \u2192 index manifest (skipped)`);
      continue;
    }

    // Check for SKILL.md in same dir or parent
    const skillInDir = path.join(dir, 'SKILL.md');
    const workflowInDir = path.join(dir, 'workflow.md');
    const skillInParent = path.join(path.dirname(dir), 'SKILL.md');

    if (fs.existsSync(skillInDir)) {
      pass('C', `${relPath} \u2192 SKILL.md (exists)`);
    } else if (fs.existsSync(workflowInDir)) {
      pass('C', `${relPath} \u2192 workflow.md (exists)`);
    } else if (fs.existsSync(skillInParent)) {
      pass('C', `${relPath} \u2192 ../SKILL.md (exists)`);
    } else {
      fail('C', `${relPath} \u2192 no SKILL.md or workflow.md found`);
    }
  }
}

// ─── [D] Agent Manifest CSV → Directories ───────────────────────────

function checkAgentManifestCSV() {
  console.log('\n[D] Agent Manifest \u2192 Directories');

  const csvPath = path.join(ROOT, 'src/core/data/agent-manifest.csv');
  if (!fs.existsSync(csvPath)) {
    fail('D', 'agent-manifest.csv not found');
    return;
  }

  const content = fs.readFileSync(csvPath, 'utf-8');
  const lines = content.split('\n').filter(l => l.trim());

  // Parse header to find 'path' column index
  const header = lines[0].split(',');
  const pathIdx = header.findIndex(h => h.trim().toLowerCase() === 'path');
  const nameIdx = header.findIndex(h => h.trim().toLowerCase() === 'name');

  if (pathIdx === -1) {
    fail('D', 'No "path" column found in agent-manifest.csv');
    return;
  }

  for (let i = 1; i < lines.length; i++) {
    // Simple CSV parse (handles quoted fields with commas)
    const fields = parseCSVLine(lines[i]);
    if (!fields || fields.length <= pathIdx) continue;

    const agentName = fields[nameIdx] || `row-${i}`;
    const agentPath = fields[pathIdx];
    if (!agentPath) continue;

    const fullPath = path.join(ROOT, agentPath);
    if (fs.existsSync(fullPath)) {
      pass('D', `${agentName} \u2192 ${agentPath} (exists)`);
    } else {
      fail('D', `${agentName} \u2192 ${agentPath} \u2192 NOT FOUND`);
    }
  }
}

function parseCSVLine(line) {
  const fields = [];
  let current = '';
  let inQuotes = false;

  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') {
        current += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (ch === ',' && !inQuotes) {
      fields.push(current.trim());
      current = '';
    } else {
      current += ch;
    }
  }
  fields.push(current.trim());
  return fields;
}

// ─── Main ───────────────────────────────────────────────────────────

console.log('=== HiveMynd Reference Integrity ===');

checkAgentCapabilities();
checkStepFileReferences();
checkManifests();
checkAgentManifestCSV();

console.log(`\nResults: ${totalChecked} checked, ${totalPassed} passed, ${totalFailed} failed`);

if (totalFailed > 0) {
  console.log('\nFailures:');
  for (const f of failures) {
    console.log(`  [${f.category}] ${f.msg}`);
  }
  process.exit(1);
} else {
  console.log('\nAll references valid.');
  process.exit(0);
}
