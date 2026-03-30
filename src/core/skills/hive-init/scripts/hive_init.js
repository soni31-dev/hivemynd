#!/usr/bin/env node
'use strict';

const fs = require('fs');
const path = require('path');

// --- Simple YAML parser (flat key-value only) ---
function parseYaml(text) {
  const result = {};
  for (const line of text.split('\n')) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const idx = trimmed.indexOf(':');
    if (idx === -1) continue;
    const key = trimmed.slice(0, idx).trim();
    let val = trimmed.slice(idx + 1).trim();
    // Remove quotes
    if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
      val = val.slice(1, -1);
    }
    // Type coercion
    if (val === 'true') val = true;
    else if (val === 'false') val = false;
    else if (val === 'null' || val === '~' || val === '') val = null;
    else if (/^\d+$/.test(val)) val = parseInt(val, 10);
    else if (/^\d+\.\d+$/.test(val)) val = parseFloat(val);
    result[key] = val;
  }
  return result;
}

function dumpYaml(data, comment) {
  let lines = [];
  if (comment) {
    for (const c of comment.split('\n')) lines.push(`# ${c}`);
    lines.push('');
  }
  for (const [key, val] of Object.entries(data)) {
    if (val === null || val === undefined) lines.push(`${key}:`);
    else if (typeof val === 'boolean') lines.push(`${key}: ${val}`);
    else if (typeof val === 'number') lines.push(`${key}: ${val}`);
    else {
      const s = String(val);
      const needsQuote = /[:#{}[\],&*!|>'"@`]/.test(s) || s !== s.trim() || s === '';
      lines.push(`${key}: ${needsQuote ? `"${s}"` : s}`);
    }
  }
  return lines.join('\n') + '\n';
}

// --- Project root detection ---
function findProjectRoot(provided) {
  if (provided) {
    const p = path.resolve(provided);
    if (fs.existsSync(path.join(p, '_hivemynd')) || fs.existsSync(p)) return p;
  }
  let dir = process.cwd();
  while (true) {
    if (fs.existsSync(path.join(dir, '_hivemynd'))) return dir;
    const parent = path.dirname(dir);
    if (parent === dir) break;
    dir = parent;
  }
  return null;
}

// --- Config loading ---
function loadConfigFile(filePath) {
  try {
    const text = fs.readFileSync(filePath, 'utf-8');
    const data = parseYaml(text);
    return Object.keys(data).length > 0 ? data : null;
  } catch {
    return null;
  }
}

// --- Arg parsing ---
function parseArgs(argv) {
  const args = { _command: argv[2] };
  for (let i = 3; i < argv.length; i++) {
    if (argv[i] === '--all') { args.all = true; continue; }
    if (argv[i].startsWith('--') && i + 1 < argv.length) {
      const key = argv[i].slice(2);
      args[key] = argv[i + 1];
      i++;
    }
  }
  return args;
}

function parseVarSpecs(str) {
  if (!str) return [];
  return str.split(',').map(s => s.trim()).filter(Boolean).map(s => {
    const idx = s.indexOf(':');
    if (idx === -1) return { name: s, default: null };
    return { name: s.slice(0, idx).trim(), default: s.slice(idx + 1).trim() };
  });
}

// --- Commands ---
function cmdLoad(args) {
  const root = findProjectRoot(args['project-root']);
  if (!root) {
    process.stderr.write(JSON.stringify({ error: 'Project root not found' }) + '\n');
    process.exit(1);
  }
  const mod = args.module || 'core';
  const configPath = path.join(root, '_hivemynd', mod, 'config.yaml');
  const config = loadConfigFile(configPath);
  if (!config) {
    process.stderr.write(JSON.stringify({ init_required: true, missing_module: mod }) + '\n');
    process.exit(1);
  }
  // Resolve {project-root} placeholders
  for (const k of Object.keys(config)) {
    if (typeof config[k] === 'string' && config[k].includes('{project-root}')) {
      config[k] = config[k].replace(/\{project-root\}/g, root);
    }
  }
  if (args.all) {
    console.log(JSON.stringify(config, null, 2));
  } else {
    const specs = parseVarSpecs(args.vars);
    if (!specs.length) {
      process.stderr.write(JSON.stringify({ error: 'Specify --all or --vars' }) + '\n');
      process.exit(1);
    }
    const result = {};
    for (const spec of specs) {
      const val = config[spec.name];
      result[spec.name] = (val !== undefined && val !== null && val !== '') ? val : spec.default;
    }
    console.log(JSON.stringify(result, null, 2));
  }
}

function cmdCheck(args) {
  const root = findProjectRoot(args['project-root']);
  if (!root) {
    console.log(JSON.stringify({ status: 'no_project', message: 'No project root found' }, null, 2));
    return;
  }
  const mod = args.module || 'core';
  const config = loadConfigFile(path.join(root, '_hivemynd', mod, 'config.yaml'));
  if (config) {
    console.log(JSON.stringify({ status: 'ready', project_root: root }, null, 2));
  } else {
    console.log(JSON.stringify({ status: 'core_missing', project_root: root }, null, 2));
  }
}

function cmdWrite(args) {
  const root = findProjectRoot(args['project-root']);
  if (!root && args['project-root']) {
    var rootPath = path.resolve(args['project-root']);
  } else if (root) {
    var rootPath = root;
  } else {
    process.stderr.write(JSON.stringify({ error: 'Project root not found' }) + '\n');
    process.exit(1);
  }

  let answers;
  try { answers = JSON.parse(args.answers); } catch (e) {
    process.stderr.write(JSON.stringify({ error: 'Invalid JSON in --answers' }) + '\n');
    process.exit(1);
  }

  const filesWritten = [];
  const now = new Date().toISOString();

  for (const [mod, values] of Object.entries(answers)) {
    const configDir = path.join(rootPath, '_hivemynd', mod);
    fs.mkdirSync(configDir, { recursive: true });
    const configPath = path.join(configDir, 'config.yaml');

    // Merge with existing
    const existing = loadConfigFile(configPath) || {};
    Object.assign(existing, values);

    const header = `${mod.toUpperCase()} Module Configuration\nGenerated by hive-init\nDate: ${now}`;
    fs.writeFileSync(configPath, dumpYaml(existing, header));
    filesWritten.push(configPath);
  }

  console.log(JSON.stringify({ status: 'written', files_written: filesWritten, dirs_created: [] }, null, 2));
}

// --- Main ---
const args = parseArgs(process.argv);
switch (args._command) {
  case 'load': cmdLoad(args); break;
  case 'check': cmdCheck(args); break;
  case 'write': cmdWrite(args); break;
  default:
    console.error('Usage: hive_init.js <load|check|write> [options]');
    process.exit(1);
}
