# Node Reference — Overview

FlowGraph ships ~130+ node types synced with **Kratos v10.4.4**, **GiDInterface v10.4.3**, and
**VSCode-MDPA-Preview v6.10.0**. Each corresponds to a Kratos concept and produces a fragment of the
final `ProjectParameters.json`; connections between nodes express the references between those
fragments. Nodes are auto-discovered from
[`public/js/nodes/`](https://github.com/loumalouomega/Flowgraph/tree/master/public/js/nodes) —
the directory layout mirrors the categories in the right-click **Add Node** menu.

![The categorized node library](/screenshots/add-node-menu.png)

## Categories

| Category | Directory | What it contains |
| --- | --- | --- |
| [Analysis stages & orchestrators](/nodes/analysis-stages) | `analysis_stages/`, `orchestrators/` | Top-level drivers: sequential orchestrator and 15+ per-physics analysis stages (Structural, Fluid, Convection-Diffusion, Potential Flow, FSI, GeoMechanics, Shallow Water, DEM, MPM, CHT, Buoyancy, Thermo-Mechanical, Co-Simulation, ROM, Optimization). |
| [Solvers](/nodes/solvers) | `solvers/` | Physics solvers, serial & MPI linear solvers, adaptive CFL time stepping, fluid formulations, contact & FSI coupling settings. |
| [Materials & constitutive laws](/nodes/materials) | `materials/` | Fluid (Newtonian 2D/3D, Herschel-Bulkley), structural (elastic, plasticity, damage, hyperelastic, Kirchhoff, orthotropic, truss, Timoshenko beam with section calculator, shell), thermal, geomechanics, DEM, and MPM materials. |
| [Processes & outputs](/nodes/processes) | `processes/`, `output_processes/` | Core, Structural, Contact, Fluid, Thermal & Potential Flow processes (with enable/disable toggles); GiD, VTK, VTU, JSON, Point, Line, CSV, HDF5, EnSight & Fluid postprocess outputs. |
| [Model parts & modelers](/nodes/modelparts) | `modelparts/`, `modelers/` | Reading `.mdpa`/`.med` meshes and modelers (`ImportMDPAModeler`, `ImportObjModeler`, `MmgModeler`, `DeleteModelPartsModeler`). |
| [IO, lists & utilities](/nodes/io-and-utilities) | `IO/`, `lists/`, `maps/`, `selectors/`, `utilities/` | Case export (`ProjectParameters.json`, `Materials.json`, `MainKratos.py`), RFC 7386 `AdditionalSettings` JSON Merge Patch, container nodes, and element/condition databases. |

## How a node works

Each node is a small ES module that:

1. defines **inputs** and **outputs** (`addInput`/`addOutput`) — the slots, each with a *type* that
   controls which connections are legal;
2. defines **widgets** (`addWidget`) — the editable properties;
3. implements **`onExecute()`** — reads its inputs and widget values, assembles a JSON object, and
   writes it to its outputs.

For example, the base **Analysis stage** node
([`analysis_stages/base/analysis_stage.js`](https://github.com/loumalouomega/Flowgraph/blob/master/public/js/nodes/analysis_stages/base/analysis_stage.js))
takes Problem Data, Solver Settings, Processes, Output Processes, Modelers, and Additional Settings
and emits either a standard single-stage `ProjectParameters.json` or a multi-stage `orchestrator` +
`stages` document when stages are chained.

## Slot types & colours

Slots are typed (e.g. `stage_flow`, `solver_settings`, `problem_data`, `material`, `process_list`).
A connection is only allowed between compatible slot types, which keeps graphs valid by
construction. Some flows are colour-coded — for instance the analysis-stage flow (`stage_flow`) is
drawn in light blue.

Browse the category pages for the concrete nodes in each area.
