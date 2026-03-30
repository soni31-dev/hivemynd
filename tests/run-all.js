#!/usr/bin/env node
// Runs all HiveMynd test suites

const { execSync } = require('child_process');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
let totalPassed = 0, totalFailed = 0;

function runNodeTest(name, file) {
  try {
    const result = require(file);
    totalPassed += result.passed || 0;
    totalFailed += result.failed || 0;
    return result.failed === 0;
  } catch (e) {
    console.error(`\n  ERROR running ${name}: ${e.message}`);
    totalFailed++;
    return false;
  }
}

function runBashTest(name, file) {
  console.log(`\n${name}:`);
  try {
    const output = execSync(`bash "${file}"`, { encoding: 'utf-8', stdio: ['pipe', 'pipe', 'pipe'] });
    console.log(output);
    // Parse pass/fail from output
    const match = output.match(/(\d+) passed, (\d+) failed/);
    if (match) {
      totalPassed += parseInt(match[1]);
      totalFailed += parseInt(match[2]);
    }
    return true;
  } catch (e) {
    console.log(e.stdout || '');
    console.error(e.stderr || '');
    const match = (e.stdout || '').match(/(\d+) passed, (\d+) failed/);
    if (match) {
      totalPassed += parseInt(match[1]);
      totalFailed += parseInt(match[2]);
    } else {
      totalFailed++;
    }
    return false;
  }
}

console.log('=== HiveMynd Test Suite ===\n');

// Run all test files
runNodeTest('Reference Integrity', path.join(__dirname, 'verify-references.js'));
runBashTest('Installer Tests', path.join(__dirname, 'test-installer.sh'));
runNodeTest('Config System', path.join(__dirname, 'test-config-system.js'));
runNodeTest('Workflow Integrity', path.join(__dirname, 'test-workflow-integrity.js'));
runNodeTest('Manifests', path.join(__dirname, 'test-manifests.js'));

console.log('\n========================================');
console.log(`TOTAL: ${totalPassed} passed, ${totalFailed} failed`);
console.log('========================================');

process.exit(totalFailed > 0 ? 1 : 0);
