import { test, expect } from '@playwright/test';

async function ready(page) {
  await page.waitForFunction(() => window.graph && window.graphcanvas && window.LiteGraph);
  await page.waitForTimeout(400);
}

test('all registered nodes instantiate and execute cleanly', async ({ page }) => {
  const pageErrors = [];
  page.on('pageerror', (err) => pageErrors.push(err.message));

  await page.goto('/');
  await ready(page);

  const summary = await page.evaluate(() => {
    const types = Object.keys(window.LiteGraph.registered_node_types);
    const failures = [];
    for (const t of types) {
      try {
        window.graph.clear();
        const node = window.LiteGraph.createNode(t);
        if (!node) {
          failures.push(`${t}: createNode returned null`);
          continue;
        }
        window.graph.add(node);
        if (typeof node.onExecute === 'function') {
          node.onExecute();
        }
      } catch (e) {
        failures.push(`${t}: ${e.message}`);
      }
    }
    return { count: types.length, failures };
  });

  expect(summary.count).toBeGreaterThan(70);
  expect(summary.failures).toEqual([]);
  expect(pageErrors).toEqual([]);
});

test('all starter templates round-trip through configure_project_parameters and Export case files', async ({ page }) => {
  await page.goto('/');
  await ready(page);

  const results = await page.evaluate(() => {
    const out = {};
    for (const [key, tpl] of Object.entries(window.FLOWGRAPH_TEMPLATES)) {
      const ok = window.graph.configure_project_parameters(JSON.parse(JSON.stringify(tpl.params)));
      const exportNode = window.graph._nodes.find((n) => n.type === 'IO/DownloadProblem');
      out[key] = {
        ok,
        nodeCount: window.graph._nodes.length,
        hasExport: Boolean(exportNode && exportNode.value),
        problemName: exportNode?.value?.problem_data?.problem_name,
        solverType: exportNode?.value?.solver_settings?.solver_type,
        hasOutputs: Boolean(exportNode?.value?.output_processes && Object.keys(exportNode.value.output_processes).length > 0),
      };
    }
    return out;
  });

  for (const [key, r] of Object.entries(results)) {
    expect(r.ok, `template ${key} failed to load`).toBe(true);
    expect(r.nodeCount, `template ${key} node count`).toBeGreaterThan(4);
    expect(r.hasExport, `template ${key} export node`).toBe(true);
    expect(r.solverType, `template ${key} solver_type`).toBeTruthy();
    expect(r.hasOutputs, `template ${key} output_processes`).toBe(true);
  }
});

test('multi-stage Orchestrator ProjectParameters imports and exports cleanly', async ({ page }) => {
  await page.goto('/');
  await ready(page);

  const result = await page.evaluate(() => {
    const multiStage = {
      orchestrator: {
        name: 'Orchestrators.KratosMultiphysics.SequentialOrchestrator',
        settings: { echo_level: 1, execution_list: ['fluid_stage'], load_from_checkpoint: null, stage_checkpoints: false },
      },
      stages: {
        fluid_stage: {
          stage_settings: {
            analysis_stage: 'KratosMultiphysics.FluidDynamicsApplication.fluid_dynamics_analysis',
            problem_data: { problem_name: 'MultiFluid', parallel_type: 'OpenMP', echo_level: 0, start_time: 0, end_time: 2 },
            solver_settings: { solver_type: 'monolithic', domain_size: 2, model_part_name: 'FluidModelPart' },
            processes: {},
            output_processes: {},
          },
        },
      },
    };
    const ok = window.graph.configure_project_parameters(multiStage);
    const exportNode = window.graph._nodes.find((n) => n.type === 'IO/DownloadProblem');
    return {
      ok,
      hasOrchestrator: Boolean(exportNode?.value?.orchestrator),
      hasStages: Boolean(exportNode?.value?.stages?.fluid_stage),
    };
  });

  expect(result.ok).toBe(true);
  expect(result.hasOrchestrator).toBe(true);
  expect(result.hasStages).toBe(true);
});

test('preflight validation detects MPI + serial linear solver conflict and lists required apps', async ({ page }) => {
  await page.goto('/');
  await ready(page);

  const report = await page.evaluate(() => {
    const tpl = JSON.parse(JSON.stringify(window.FLOWGRAPH_TEMPLATES.structural_static.params));
    tpl.problem_data.parallel_type = 'MPI';
    window.graph.configure_project_parameters(tpl);
    return window.validateFlowgraph(window.graph);
  });

  expect(report.ok).toBe(false);
  expect(report.errors.some((e) => e.includes('serial-only'))).toBe(true);
  expect(report.requiredApps).toContain('StructuralMechanicsApplication');
  expect(report.requiredApps).toContain('LinearSolversApplication');
});

test('disabled process is omitted and AdditionalSettings JSON patch merges cleanly', async ({ page }) => {
  await page.goto('/');
  await ready(page);

  const res = await page.evaluate(() => {
    window.graph.clear();
    const pd = window.LiteGraph.createNode('Analysis stages/Components/ProblemData');
    const solver = window.LiteGraph.createNode('Solvers/Structural mechanics/Structural Mechanics Solver');
    const proc = window.LiteGraph.createNode('Processes/FixVectorVariableProcess');
    const patch = window.LiteGraph.createNode('Utilities/AdditionalSettings');
    const stage = window.LiteGraph.createNode('Analysis stages/StructuralMechanicsAnalysis');

    proc._enabled_widget.value = false;
    patch.properties.json_patch = '{"problem_data":{"echo_level":3}}';
    patch.patch_widget.value = '{"problem_data":{"echo_level":3}}';

    for (const n of [pd, solver, proc, patch, stage]) window.graph.add(n);
    pd.connect(0, stage, 3);
    solver.connect(0, stage, 4);
    proc.connect(0, stage, 5);
    patch.connect(0, stage, 8);

    window.graph.runStep();
    return stage._value;
  });

  expect(res.problem_data.echo_level).toBe(3);
  expect(Object.keys(res.processes)).toHaveLength(0);
  expect(res.solver_settings.solver_type).toBe('static');
});

test('Round 2: legacy processes preserve model_part_name and value across ProjectParameters round-trip', async ({ page }) => {
  await page.goto('/');
  await ready(page);

  const res = await page.evaluate(() => {
    const tpl = JSON.parse(JSON.stringify(window.FLOWGRAPH_TEMPLATES.structural_static.params));
    window.graph.configure_project_parameters(tpl);
    window.graph.runStep();
    const exportNode = window.graph._nodes.find((n) => n.type === 'IO/DownloadProblem');
    const out = exportNode.value;
    const constraint = out.processes.constraints_process_list[0].Parameters;
    const load = out.processes.loads_process_list[0].Parameters;

    const fluidTpl = JSON.parse(JSON.stringify(window.FLOWGRAPH_TEMPLATES.fluid_monolithic.params));
    window.graph.configure_project_parameters(fluidTpl);
    window.graph.runStep();
    const fluidExport = window.graph._nodes.find((n) => n.type === 'IO/DownloadProblem').value;
    const inlet = fluidExport.processes.boundary_conditions_process_list[0].Parameters;

    return { constraint, load, inlet };
  });

  expect(res.constraint.model_part_name).toBe('Structure.DISPLACEMENT_Support');
  expect(res.constraint.value).toEqual([0, 0, 0]);
  expect(res.load.model_part_name).toBe('Structure.SurfaceLoad3D_Load');
  expect(res.load.modulus).toBe(1000);
  expect(res.inlet.model_part_name).toBe('FluidModelPart.Inlet2D');
  expect(res.inlet.modulus).toBe(1);
});

test('Round 2: MainKratos.py uses exact Kratos Python class names for GeoMechanics, FSI, DEM, MPM', async ({ page }) => {
  await page.goto('/');
  await ready(page);

  const scripts = await page.evaluate(() => {
    const cases = [
      ['geo', 'KratosMultiphysics.GeoMechanicsApplication.geomechanics_analysis'],
      ['fsi', 'KratosMultiphysics.FSIApplication.fsi_analysis'],
      ['dem', 'KratosMultiphysics.DEMApplication.DEM_analysis_stage'],
      ['mpm', 'KratosMultiphysics.MPMApplication.mpm_analysis'],
    ];
    const out = {};
    for (const [k, mod] of cases) {
      const doc = { problem_data: {}, solver_settings: {} };
      Object.defineProperty(doc, '_kratos_stage_meta', { value: { stage_name: k, analysis_stage: mod }, enumerable: false });
      out[k] = window.generateMainKratosPy(doc);
    }
    return out;
  });

  expect(scripts.geo).toContain('from KratosMultiphysics.GeoMechanicsApplication.geomechanics_analysis import GeoMechanicsAnalysis');
  expect(scripts.fsi).toContain('from KratosMultiphysics.FSIApplication.fsi_analysis import FSIAnalysis');
  expect(scripts.dem).toContain('from KratosMultiphysics.DEMApplication.DEM_analysis_stage import DEMAnalysisStage');
  expect(scripts.mpm).toContain('from KratosMultiphysics.MPMApplication.mpm_analysis import MPMAnalysis');
});

test('Round 2: LoadSteps ramps static loads, Lists/Submodelparts wires to Fluid solver, and preflight catches 2D/3D law mismatch', async ({ page }) => {
  await page.goto('/');
  await ready(page);

  const res = await page.evaluate(() => {
    // 1. LoadSteps test
    const tpl = JSON.parse(JSON.stringify(window.FLOWGRAPH_TEMPLATES.structural_static.params));
    window.graph.configure_project_parameters(tpl);
    const stage = window.graph._nodes.find((n) => n.type === 'Analysis stages/StructuralMechanicsAnalysis');
    const ls = window.LiteGraph.createNode('Solvers/Components/LoadSteps');
    ls.load_steps.value = 4;
    window.graph.add(ls);
    stage.connect(0, ls, 0);
    window.graph.runStep();
    const ramped = ls.getOutputData(0);

    // 2. Lists/Submodelparts -> Fluid solver connection test
    window.graph.clear();
    const smpList = window.LiteGraph.createNode('Lists/Submodelparts');
    const fluidSolver = window.LiteGraph.createNode('Solvers/Fluid dynamics/NavierStokesSolverMonolithic');
    const mat3d = window.LiteGraph.createNode('Materials/StructuralMechanics/ElasticIsotropic3D');
    fluidSolver.domain_size.value = 2;
    fluidSolver.properties.domain_size = 2;
    window.graph.add(smpList);
    window.graph.add(fluidSolver);
    window.graph.add(mat3d);
    const connected = Boolean(smpList.connect(0, fluidSolver, 4));
    const preflight = window.validateFlowgraph(window.graph);

    return {
      rampedStep: ramped.solver_settings.time_stepping.time_step,
      rampedModulus: ramped.processes.loads_process_list[0].Parameters.modulus,
      connected,
      preflightErrors: preflight.errors,
    };
  });

  expect(res.rampedStep).toBeCloseTo(0.25, 6);
  expect(res.rampedModulus).toBe('1000*t');
  expect(res.connected).toBe(true);
  expect(res.preflightErrors.some((e) => e.includes('3D constitutive law'))).toBe(true);
});
