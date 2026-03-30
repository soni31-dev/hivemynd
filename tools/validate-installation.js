#!/usr/bin/env node
// Validates a HiveMynd installation in a project directory

const fs = require('fs');
const path = require('path');

const target = process.argv[2] || process.cwd();
let issues = 0;

function check(desc, condition) {
  if (condition) {
    console.log(`  ✓ ${desc}`);
  } else {
    console.log(`  ✗ ${desc}`);
    issues++;
  }
}

function countFiles(dir) {
  if (!fs.existsSync(dir)) return 0;
  let count = 0;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.isDirectory()) count += countFiles(path.join(dir, entry.name));
    else count++;
  }
  return count;
}

console.log(`\nValidating HiveMynd installation at: ${target}\n`);

// Config files
console.log('Configuration:');
for (const mod of ['core', 'lifecycle', 'quickflow', 'harness']) {
  check(`_hivemynd/${mod}/config.yaml`, fs.existsSync(path.join(target, '_hivemynd', mod, 'config.yaml')));
}

// Module sources
console.log('\nModules:');
for (const mod of ['core', 'lifecycle', 'quickflow', 'harness']) {
  const dir = path.join(target, '_hivemynd', mod, 'src');
  const exists = fs.existsSync(dir);
  const count = exists ? countFiles(dir) : 0;
  check(`${mod} module (${count} files)`, exists && count > 0);
}

// Hook scripts
console.log('\nHooks:');
const hooksDir = path.join(target, 'scripts', 'hooks');
const hookCount = fs.existsSync(hooksDir) ? fs.readdirSync(hooksDir).length : 0;
check(`Hook scripts (${hookCount} files)`, hookCount > 10);

// Platform files
console.log('\nPlatform:');
check('AGENTS.md', fs.existsSync(path.join(target, 'AGENTS.md')));
check('CLAUDE.md', fs.existsSync(path.join(target, 'CLAUDE.md')));
check('.claude/ directory', fs.existsSync(path.join(target, '.claude')));

// Agent manifest
console.log('\nData:');
const csvPath = path.join(target, '_hivemynd', 'core', 'src', 'data', 'agent-manifest.csv');
if (fs.existsSync(csvPath)) {
  const lines = fs.readFileSync(csvPath, 'utf-8').split('\n').filter(l => l.trim()).length - 1;
  check(`agent-manifest.csv (${lines} agents)`, lines >= 10);
} else {
  check('agent-manifest.csv', false);
}

// Summary
console.log(`\n${issues === 0 ? 'Installation valid.' : `${issues} issue(s) found.`}`);
process.exit(issues > 0 ? 1 : 0);
