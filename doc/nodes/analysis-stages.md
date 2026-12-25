# Analysis Stages & Orchestrators

These nodes form the **top level** of a Kratos case. An orchestrator drives one or more analysis
stages, and each stage ties together the problem data, solver, processes and outputs for a single
physics.

## Orchestrators

Directory: `public/js/nodes/orchestrators/`

| Node | Type | Purpose |
| --- | --- | --- |
| Sequential Orchestrator | `Orchestrators/SequentialOrchestrator` | Runs stages one after another (`execution_list`). The default orchestrator injected by an analysis stage when none is connected. |
| Orchestrator (base) | `Orchestrators/Base/Orchestrator` | Base class for orchestrator nodes. |

An analysis stage that has no orchestrator input automatically emits a default
`SequentialOrchestrator` block, so a single stage is usable on its own.

## Analysis stages

Directory: `public/js/nodes/analysis_stages/`

The base **Analysis stage** node
([`base/analysis_stage.js`](https://github.com/loumalouomega/Flowgraph/blob/master/public/js/nodes/analysis_stages/base/analysis_stage.js))
defines the common inputs/outputs. Its inputs are:

| Input | Slot type | Feeds |
| --- | --- | --- |
| Stage | `stage_flow` | Chains additional stages into an orchestrator (auto-switches to `multi_stage`). |
| Stage Pre | `stage_pre` | `stage_preprocess` block. |
| Stage Post | `stage_post` | `stage_postprocess` block. |
| Problem Data | `problem_data` | `problem_data` block. |
| Solver Settings | `solver_settings` | `solver_settings` block. |
| Processes | `process_list` | `processes` map (supports all Kratos lists: `constraints_process_list`, `loads_process_list`, `boundary_conditions_process_list`, `initial_conditions_process_list`, `gravity`, `contact_process_list`, `auxiliar_process_list`, etc.). |
| Output Processes | `output_process_list` | `output_processes` map (auto-categorized into `gid_output`, `vtk_output`, `vtu_output`, `json_output`, `point_output`, `hdf5_output`, `ensight_output`). |
| Modelers | `modeler_list` | `modelers` list (`ImportMDPAModeler`, `ImportObjModeler`, `MmgModeler`, etc.). |
| Additional Settings | `additional_settings` | Optional RFC 7386 JSON Merge Patch applied on top of generated parameters. |

Outputs: **Stage** (`stage_flow`) and **Name** (`string`). Standalone stages default to
**`single_stage`** standard Kratos `ProjectParameters.json` (compatible with `MainKratos.py` and
`VSCode-MDPA-Preview`), and automatically switch to **`multi_stage`** (`orchestrator` + `stages`)
when chained or wired to an `Orchestrator` node.

### Concrete stages

| Node | Type |
| --- | --- |
| Structural Mechanics Analysis | `Analysis stages/StructuralMechanicsAnalysis` |
| Fluid Dynamics Analysis | `Analysis stages/FluidDynamicsAnalysis` |
| Convection Diffusion Analysis | `Analysis stages/ConvectionDiffusionAnalysis` |
| Potential Flow Analysis | `Analysis stages/PotentialFlowAnalysis` |
| FSI Analysis | `Analysis stages/FsiAnalysis` |
| GeoMechanics Analysis | `Analysis stages/GeoMechanicsAnalysis` |
| Shallow Water Analysis | `Analysis stages/ShallowWaterAnalysis` |
| DEM Analysis | `Analysis stages/DEMAnalysisStage` |
| MPM Analysis | `Analysis stages/MPMAnalysis` |
| Conjugate Heat Transfer | `Analysis stages/ConjugateHeatTransferAnalysis` |
| Buoyancy Analysis | `Analysis stages/BuoyancyAnalysis` |
| Thermo-Mechanical Analysis | `Analysis stages/ThermoMechanicalAnalysis` |
| Co-Simulation Analysis | `Analysis stages/CoSimulationAnalysis` |
| ROM Analysis | `Analysis stages/ROMAnalysis` |
| Optimization Analysis | `Analysis stages/OptimizationAnalysis` |

Each sets its `analysis_stage` type string to the corresponding Kratos application module.

### Components

| Node | Type | Purpose |
| --- | --- | --- |
| Problem Data | `Analysis stages/Components/ProblemData` | Emits the `problem_data` block: problem name, parallel type (OpenMP/MPI), echo level, start/end time. |
| Preprocess | `Analysis stages/Components/Preprocess` | `stage_preprocess` operations/modelers. |
| PostProcess | `Analysis stages/Components/PostProcess` | `stage_postprocess` operations. |

The **Problem Data** node is the simplest way to see the tool in action — connect it to a JSON
Viewer to inspect its output:

![Problem Data feeding the JSON viewer](/screenshots/json-viewer.png)

> 📖 Kratos reference:
> [AnalysisStage](https://kratosmultiphysics.github.io/Kratos/pages/Kratos/Sequence_Diagrams/General/AnalysisStage.html)
