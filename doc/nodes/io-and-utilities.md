# IO, Lists & Utilities

This page collects the input/output nodes, the container nodes that group other nodes into lists and
maps, the element/condition selectors, and small helper nodes.

## IO

Directory: `public/js/nodes/IO/`

| Node | Type | Purpose |
| --- | --- | --- |
| Input Modelpart | `IO/Parse Modelpart` | Parse a model-part `.mdpa` file into model-part settings + sub-model-part lists. |
| Parse Materials | `IO/Parse Materials` | Parse a materials file into a list of materials. |
| Assign Material To ModelPart | `IO/AssignMaterialToModelPart` | Bind a material to a (sub-)model part. |
| Combine Materials & Modelparts | `IO/CombineMaterialsModelparts` | Merge material and model-part assignments into a Kratos materials JSON. |
| Export case files | `IO/DownloadProblem` | Zip `ProjectParameters.json`, material files, and optional `MainKratos.py` (with Kratos application checks) into `case.zip` ([details](/guide/exporting)). |
| JSON Viewer | `IO/JSONView` | Render the connected JSON in the side panel. |
| Run Problem | `IO/Run Problem` | Trigger a backend Kratos run (requires a local Kratos). |
| Key/Value | `IO/KeyValue` | A single key/value pair building block. |

The **JSON Viewer** node connected to a data source is the quickest way to inspect generated output:

![JSON Viewer showing a generated block](/screenshots/json-viewer.png)

## Lists & maps

Directory: `public/js/nodes/lists/`, `public/js/nodes/maps/`

Container nodes that aggregate their inputs into an array or object.

| Node | Type | Purpose |
| --- | --- | --- |
| Generic List | `Lists/Generic List` | Ordered list of arbitrary inputs. |
| List of Processes | `Lists/Processes` | Collect process nodes into named Kratos process lists (`constraints_process_list`, `loads_process_list`, `boundary_conditions_process_list`, `contact_process_list`, etc.). |
| List of Output processes | `Lists/Output processes` | Collect output-process nodes (optionally grouped by output key). |
| List of Materials | `Lists/Materials` | Collect material nodes. |
| List of Submodelparts | `Lists/Submodelparts` | Collect sub-model parts. |
| Map | `Lists/Map` | Key→value map of inputs. |

## Output processes

Directory: `public/js/nodes/output_processes/`

| Node | Type | Purpose |
| --- | --- | --- |
| GiD Output | `Output processes/GiD` | Configure Kratos 10.4 GiD output (`output_interval`, `gidpost_flags`). |
| VTK Output | `Output processes/VTK` | Configure ParaView / VSCode-MDPA-Preview VTK output. |
| VTU Output | `Output processes/VTU` | Configure XML VTU output (`binary`/`ascii`/`raw`). |
| JSON / Point / Line / CSV / HDF5 / EnSight | `Output processes/JSON`, `PointOutput`, `MultiplePointsOutput`, `LineOutput`, `CsvPointsOutput`, `HDF5`, `EnSight` | Structured postprocess & probe outputs. |
| Fluid Postprocess | `Output processes/Fluid dynamics/ComputeDrag`, `ComputeYPlus`, `ComputeCFL` | Fluid aerodynamic forces, wall y+, and CFL computation. |
| Generic Output Process | `Output processes/GenericOutputProcess` | Custom Kratos output process by module name + raw JSON parameters. |

## Selectors

Directory: `public/js/nodes/selectors/`

| Node | Type | Purpose |
| --- | --- | --- |
| Elements | `Elem & Cond/Elements` | Pick a Kratos element type (backed by `db/elements.js`). |
| Conditions | `Elem & Cond/Conditions` | Pick a Kratos condition type (backed by `db/conditions.js`). |

## Utilities

Directory: `public/js/nodes/utilities/`

| Helper | File | Purpose |
| --- | --- | --- |
| Additional Settings (JSON Patch) | `utilities/additional_settings.js` | RFC 7386 JSON Merge Patch (`Utilities/AdditionalSettings`) applied on top of stage parameters. |
| Error Handler | `utilities/error_handler.js` | Draws error marks/tooltips on nodes with validation problems. |
| Key/Value | `utilities/key_value.js` | Key/value helper. |
| Process Parser | `utilities/process_parser.js` | Helpers for turning parsed Kratos processes into node data. |

Generic building blocks (constants, math, watch, console, JSON parse/merge, download) also come from
[`public/js/base.js`](https://github.com/loumalouomega/Flowgraph/blob/master/public/js/base.js).
