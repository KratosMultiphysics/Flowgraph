import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync, spawn } from 'node:child_process';
import { generate_node_list, generate_widget_list } from '../../src/module_importer.js';

const ROOT = path.resolve(import.meta.dirname, '../..');

test('module_importer discovers node and widget modules under public/js/', () => {
  const nodes = generate_node_list();
  const widgets = generate_widget_list();

  assert.ok(Array.isArray(nodes) && nodes.length >= 40, `expected >= 40 node files, got ${nodes.length}`);
  assert.ok(Array.isArray(widgets) && widgets.length >= 1, `expected >= 1 widget file, got ${widgets.length}`);

  for (const rel of [...nodes, ...widgets]) {
    assert.ok(rel.endsWith('.js'), `unexpected non-js file: ${rel}`);
    const full = path.join(ROOT, 'public', rel);
    assert.ok(fs.existsSync(full), `discovered file does not exist: ${full}`);
  }
});

test('all core Kratos 10.4 node files are discovered by module_importer', () => {
  const nodes = new Set(generate_node_list());
  const expected = [
    'js/nodes/solvers/structural_mechanics/structural_mechanics_solver.js',
    'js/nodes/solvers/fluid_dynamics/navier_stokes_solver_monolithic.js',
    'js/nodes/solvers/fluid_dynamics/navier_stokes_solver_fractional.js',
    'js/nodes/solvers/fluid_dynamics/additional_fluid_solvers.js',
    'js/nodes/solvers/components/contact_settings.js',
    'js/nodes/solvers/components/fsi_coupling_settings.js',
    'js/nodes/solvers/components/load_steps.js',
    'js/nodes/solvers/linear_solvers/serial/additional_serial_solvers.js',
    'js/nodes/output_processes/gid_output.js',
    'js/nodes/output_processes/vtk_output.js',
    'js/nodes/output_processes/vtu_output.js',
    'js/nodes/output_processes/additional_outputs.js',
    'js/nodes/processes/core_processes.js',
    'js/nodes/processes/structural_mechanics/structural_processes.js',
    'js/nodes/processes/contact/contact_processes.js',
    'js/nodes/processes/fluid_dynamics/additional_fluid_processes.js',
    'js/nodes/materials/additional_materials.js',
    'js/nodes/modelers/additional_modelers.js',
    'js/nodes/analysis_stages/additional_stages.js',
    'js/nodes/solvers/additional_app_solvers.js',
    'js/nodes/utilities/additional_settings.js',
  ];
  for (const file of expected) {
    assert.ok(nodes.has(file), `missing expected node module: ${file}`);
  }
});

test('parse-processes.py generates valid ESM Process nodes from Kratos python source', () => {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'fg-parse-test-'));
  const kratosSrc = path.join(tmpDir, 'kratos', 'applications', 'CustomApplication', 'python_scripts');
  const outDir = path.join(tmpDir, 'generated');
  fs.mkdirSync(kratosSrc, { recursive: true });

  fs.writeFileSync(
    path.join(kratosSrc, 'sample_bc_process.py'),
    `import KratosMultiphysics
class SampleBcProcess(KratosMultiphysics.Process):
    @staticmethod
    def GetDefaultParameters():
        return KratosMultiphysics.Parameters("""{
            "model_part_name": "MainModelPart",
            "variable_name": "PRESSURE",
            "value": 100.0,
            "constrained": true
        }""")
`,
    'utf-8'
  );

  try {
    execFileSync('python3', [path.join(ROOT, 'parse-processes.py'), path.join(tmpDir, 'kratos'), '--output', outDir], {
      encoding: 'utf-8',
    });
    const generatedFile = path.join(outDir, 'sample_bc_process.js');
    assert.ok(fs.existsSync(generatedFile), 'generated ESM node file missing');
    const code = fs.readFileSync(generatedFile, 'utf-8');
    assert.match(code, /import \{ Process \} from "\/js\/nodes\/processes\/base\/process\.js";/);
    assert.match(code, /"kratos_module": "KratosMultiphysics\.CustomApplication"/);
    assert.match(code, /"python_module": "sample_bc_process"/);
    assert.match(code, /this\.addEnabledWidget\(\);/);
    assert.match(code, /LiteGraph\.registerNodeType\("Processes\/CustomApplication\/SampleBcProcess"/);
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});

test('config/default.json uses portable defaults with no hardcoded user paths', () => {
  const cfg = JSON.parse(fs.readFileSync(path.join(ROOT, 'config/default.json'), 'utf-8'));
  assert.ok(cfg.port, 'port must be defined');
  assert.ok(!String(cfg.kratos_root || '').startsWith('/home/'), 'kratos_root should not hardcode a user home dir');
  assert.ok(!String(cfg.working_dir || '').startsWith('/home/'), 'working_dir should not hardcode a user home dir');
});

test('Express server serves editor HTML with templates, preflight, and auto-discovered nodes', async () => {
  const testPort = '18182';
  const tmpWork = fs.mkdtempSync(path.join(os.tmpdir(), 'fg-srv-test-'));
  const child = spawn('node', ['app.js'], {
    cwd: ROOT,
    env: {
      ...process.env,
      NODE_CONFIG: JSON.stringify({ port: testPort, working_dir: tmpWork, kratos_root: '', python_binary: 'python3' }),
    },
    stdio: ['ignore', 'pipe', 'pipe'],
  });

  const waitReady = new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error('Server failed to start within 5s')), 5000);
    child.stdout.on('data', (chunk) => {
      if (String(chunk).includes('Flowgraph is running')) {
        clearTimeout(timer);
        resolve();
      }
    });
    child.on('error', (err) => {
      clearTimeout(timer);
      reject(err);
    });
    child.on('exit', (code) => {
      clearTimeout(timer);
      reject(new Error(`Server exited early with code ${code}`));
    });
  });

  try {
    await waitReady;
    const res = await fetch(`http://127.0.0.1:${testPort}/`);
    assert.equal(res.status, 200);
    const html = await res.text();
    assert.match(html, /js\/templates\.js/);
    assert.match(html, /js\/preflight\.js/);
    assert.match(html, /js\/nodes\/output_processes\/vtk_output\.js/);
    assert.match(html, /js\/nodes\/solvers\/components\/load_steps\.js/);

    const payload = {
      project_parameters: { problem_data: { problem_name: 'CITest' }, solver_settings: {} },
      materials: { StructuralMaterials: { properties: [] } },
      main_kratos: '# test driver\n',
    };
    const up = await fetch(`http://127.0.0.1:${testPort}/upload_json`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    assert.equal(up.status, 200);
    assert.ok(fs.existsSync(path.join(tmpWork, 'ProjectParameters.json')));
    assert.ok(fs.existsSync(path.join(tmpWork, 'StructuralMaterials.json')));
    assert.ok(fs.existsSync(path.join(tmpWork, 'MainKratos.py')));
  } finally {
    child.kill('SIGTERM');
    fs.rmSync(tmpWork, { recursive: true, force: true });
  }
});
