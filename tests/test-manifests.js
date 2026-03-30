#!/usr/bin/env node
// Tests manifest file validity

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

console.log('\n[Manifest Tests]');

// Test: every hive-skill-manifest.yaml is valid YAML-like structure
const manifests = findFiles(path.join(ROOT, 'src'), /^hive-skill-manifest\.yaml$/);
test(`found manifest files (expected 40+)`, () => {
  if (manifests.length < 40) throw new Error(`Only ${manifests.length} manifests found`);
});

for (const m of manifests) {
  const rel = path.relative(ROOT, m);
  const content = fs.readFileSync(m, 'utf-8');

  test(`manifest valid: ${rel}`, () => {
    if (content.trim().length === 0) throw new Error('Empty manifest');
    // Should contain type: or canonicalId: or capabilities:
    if (!/type:|canonicalId:|capabilities:/i.test(content)) {
      throw new Error('Missing required fields (type/canonicalId/capabilities)');
    }
  });
}

// Test: agent-manifest.csv
const csvPath = path.join(ROOT, 'src', 'core', 'data', 'agent-manifest.csv');
test('agent-manifest.csv exists', () => {
  if (!fs.existsSync(csvPath)) throw new Error('File not found');
});

test('agent-manifest.csv has 10+ agents', () => {
  const lines = fs.readFileSync(csvPath, 'utf-8').split('\n').filter(l => l.trim());
  const dataRows = lines.length - 1; // minus header
  if (dataRows < 10) throw new Error(`Only ${dataRows} agents, expected 10+`);
});

test('agent-manifest.csv paths resolve', () => {
  const content = fs.readFileSync(csvPath, 'utf-8');
  const lines = content.split('\n').filter(l => l.trim());
  const header = lines[0].split(',');
  const pathIdx = header.findIndex(h => h.trim().toLowerCase() === 'path');
  if (pathIdx === -1) throw new Error('No path column');

  let missing = [];
  for (let i = 1; i < lines.length; i++) {
    // Simple CSV parse for the path field
    const fields = [];
    let current = '', inQuotes = false;
    for (const ch of lines[i]) {
      if (ch === '"') inQuotes = !inQuotes;
      else if (ch === ',' && !inQuotes) { fields.push(current.trim()); current = ''; }
      else current += ch;
    }
    fields.push(current.trim());

    if (fields.length > pathIdx) {
      const agentPath = fields[pathIdx];
      if (agentPath && !fs.existsSync(path.join(ROOT, agentPath))) {
        missing.push(agentPath);
      }
    }
  }
  if (missing.length > 0) throw new Error(`Missing: ${missing.join(', ')}`);
});

console.log(`\nManifests: ${passed} passed, ${failed} failed`);
module.exports = { passed, failed, errors };
