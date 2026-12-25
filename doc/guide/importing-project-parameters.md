# Importing a ProjectParameters.json

FlowGraph can work in both directions. Besides *generating* a Kratos `ProjectParameters.json` from a
graph, it can **reconstruct a graph from an existing** `ProjectParameters.json` — useful for
inspecting, editing or documenting cases you already have.

This is handled by the "from-JSON converter" in
[`public/js/extensions/load_project_parameters.js`](https://github.com/loumalouomega/Flowgraph/blob/master/public/js/extensions/load_project_parameters.js),
which adds `LGraph.prototype.configure_project_parameters()` and a `KratosProblemParametersBuilder`
class.

## How it works

When you load a Kratos `ProjectParameters.json` (either a **standard single-stage** file with
top-level `problem_data` + `solver_settings` or a **multi-stage** Orchestrator file with
`orchestrator` + `stages`), the builder:

1. **Detects node types from the JSON structure.** `problem_data`, `solver_settings` (Structural,
   Fluid, Convection-Diffusion, Potential Flow, FSI, GeoMechanics, Shallow Water, DEM, MPM),
   `linear_solver_settings` (Serial & MPI), `time_stepping`, `formulation`, `model_import_settings`,
   `material_import_settings`, `modelers`, `processes` (grouped by list key), and `output_processes`
   (`GiD`, `VTK`, `VTU`, `JSON`, `Point`, `HDF5`, `EnSight`, etc.) each become FlowGraph nodes.
   Unrecognized custom processes/outputs fall back to `Processes/GenericProcess` and
   `Output processes/GenericOutputProcess` so no settings are silently lost.
2. **Recreates each node** with its widget values hydrated from the JSON (including nested arrays
   and objects).
3. **Auto-positions** the reconstructed nodes into columns so the graph is readable immediately.
4. **Auto-connects** the nodes and wires the stage/orchestrator into `IO/DownloadProblem` (`Export
   case files`) and `IO/JSONView`, enabling seamless round-tripping both standalone and inside the
   [VSCode-MDPA-Preview](https://github.com/loumalouomega/VSCode-MDPA-Preview) embedded bridge.

## Typical workflow

1. Open FlowGraph.
2. Load your existing `ProjectParameters.json` through the import entry point.
3. Review the reconstructed graph, adjust widgets or connections as needed.
4. Click **Generate** and open the **Viewer** to confirm the regenerated JSON.
5. [Export a case](/guide/exporting) to produce an updated, runnable bundle.

::: tip Round-tripping
Because import and export are symmetric, FlowGraph is a convenient editor for cases authored by
hand or by other tools — import, tweak visually, and export back to JSON.
:::

## Related

- [Exporting a Case](/guide/exporting) — the reverse direction.
- [Analysis Stages & Orchestrators](/nodes/analysis-stages) — the top-level structure the importer
  reconstructs.
