#!/usr/bin/env node
// Tests for hive_init.js config system

const fs = require('fs');
const path = require('path');
const os = require('os');
const { execSync } = require('child_process');

const SCRIPT = path.resolve(__dirname, '..', 'src', 'core', 'skills', 'hive-init', 'scripts', 'hive_init.js');
let passed = 0, failed = 0, errors = [];

function test(name, fn) {
  try {
    fn();
    passed++;
    console.log(`  \u2713 ${name}`);
  } catch (e) {
    failed++;
    errors.push({ name, error: e.message });
    console.log(`  \u2717 ${name}: ${e.message}`);
  }
}

function run(args, cwd) {
  return JSON.parse(execSync(`node "${SCRIPT}" ${args}`, {
    cwd: cwd || process.cwd(),
    encoding: 'utf-8',
    stdio: ['pipe', 'pipe', 'pipe']
  }));
}

function runRaw(args, cwd) {
  try {
    return { stdout: execSync(`node "${SCRIPT}" ${args}`, { cwd, encoding: 'utf-8', stdio: ['pipe', 'pipe', 'pipe'] }), code: 0 };
  } catch (e) {
    return { stdout: e.stdout || '', stderr: e.stderr || '', code: e.status };
  }
}

function makeTempDir() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'hive-test-'));
  return dir;
}

function cleanup(dir) {
  fs.rmSync(dir, { recursive: true, force: true });
}

console.log('\n[Config System Tests]');

// Test: load with existing config
test('load returns config values from existing file', () => {
  const dir = makeTempDir();
  fs.mkdirSync(path.join(dir, '_hivemynd', 'core'), { recursive: true });
  fs.writeFileSync(path.join(dir, '_hivemynd', 'core', 'config.yaml'),
    'user_name: TestUser\ncommunication_language: English\n');
  const result = run(`load --project-root "${dir}" --all`, dir);
  if (result.user_name !== 'TestUser') throw new Error(`Expected TestUser, got ${result.user_name}`);
  if (result.communication_language !== 'English') throw new Error('Missing communication_language');
  cleanup(dir);
});

// Test: load with missing config returns init_required
test('load with missing config exits with error', () => {
  const dir = makeTempDir();
  fs.mkdirSync(path.join(dir, '_hivemynd'), { recursive: true });
  const result = runRaw(`load --project-root "${dir}" --all`, dir);
  if (result.code === 0) throw new Error('Expected non-zero exit');
  cleanup(dir);
});

// Test: check with existing config returns ready
test('check returns ready when config exists', () => {
  const dir = makeTempDir();
  fs.mkdirSync(path.join(dir, '_hivemynd', 'core'), { recursive: true });
  fs.writeFileSync(path.join(dir, '_hivemynd', 'core', 'config.yaml'), 'user_name: Test\n');
  const result = run(`check --project-root "${dir}"`, dir);
  if (result.status !== 'ready') throw new Error(`Expected ready, got ${result.status}`);
  cleanup(dir);
});

// Test: check with missing config returns core_missing
test('check returns core_missing when no config', () => {
  const dir = makeTempDir();
  fs.mkdirSync(path.join(dir, '_hivemynd'), { recursive: true });
  const result = run(`check --project-root "${dir}"`, dir);
  if (result.status !== 'core_missing') throw new Error(`Expected core_missing, got ${result.status}`);
  cleanup(dir);
});

// Test: write creates config file
test('write creates config file from answers', () => {
  const dir = makeTempDir();
  fs.mkdirSync(path.join(dir, '_hivemynd'), { recursive: true });
  const answers = JSON.stringify({ core: { user_name: 'Amit', communication_language: 'English' } });
  const result = run(`write --project-root "${dir}" --answers '${answers}'`, dir);
  if (result.status !== 'written') throw new Error(`Expected written, got ${result.status}`);
  const config = fs.readFileSync(path.join(dir, '_hivemynd', 'core', 'config.yaml'), 'utf-8');
  if (!config.includes('user_name: Amit')) throw new Error('Config missing user_name');
  cleanup(dir);
});

// Test: load specific vars with defaults
test('load specific vars with defaults', () => {
  const dir = makeTempDir();
  fs.mkdirSync(path.join(dir, '_hivemynd', 'core'), { recursive: true });
  fs.writeFileSync(path.join(dir, '_hivemynd', 'core', 'config.yaml'), 'user_name: Test\n');
  const result = run(`load --project-root "${dir}" --vars user_name,missing_var:fallback`, dir);
  if (result.user_name !== 'Test') throw new Error('Wrong user_name');
  if (result.missing_var !== 'fallback') throw new Error('Default not applied');
  cleanup(dir);
});

// Test: write then load roundtrip
test('write then load roundtrip preserves values', () => {
  const dir = makeTempDir();
  fs.mkdirSync(path.join(dir, '_hivemynd'), { recursive: true });
  const answers = JSON.stringify({ core: { user_name: 'RoundTrip', skill_level: 'advanced', output_folder: '_hivemynd-output' } });
  run(`write --project-root "${dir}" --answers '${answers}'`, dir);
  const loaded = run(`load --project-root "${dir}" --all`, dir);
  if (loaded.user_name !== 'RoundTrip') throw new Error('Roundtrip failed for user_name');
  if (loaded.skill_level !== 'advanced') throw new Error('Roundtrip failed for skill_level');
  cleanup(dir);
});

// Test: empty config file is handled
test('load handles empty config file gracefully', () => {
  const dir = makeTempDir();
  fs.mkdirSync(path.join(dir, '_hivemynd', 'core'), { recursive: true });
  fs.writeFileSync(path.join(dir, '_hivemynd', 'core', 'config.yaml'), '# empty\n');
  const result = runRaw(`load --project-root "${dir}" --all`, dir);
  // Should either return empty object or error, not crash
  if (result.code !== 0 && result.code !== 1) throw new Error(`Unexpected exit code: ${result.code}`);
});

console.log(`\nConfig: ${passed} passed, ${failed} failed`);
module.exports = { passed, failed, errors };
