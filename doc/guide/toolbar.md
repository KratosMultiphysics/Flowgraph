# The Toolbar

All top-level actions live in the header toolbar. Their behaviour is implemented in
[`public/js/code.js`](https://github.com/loumalouomega/Flowgraph/blob/master/public/js/code.js)
and [`public/js/side.js`](https://github.com/loumalouomega/Flowgraph/blob/master/public/js/side.js).

![The FlowGraph toolbar](/screenshots/editor-overview.png)

## Generate

Runs one execution step of the graph (`graph.runStep()`), invoking every node's `onExecute()`.
This is what actually *computes* the configuration: data flows from source nodes (Problem Data,
solvers, materials, processes…) through the connections into sink nodes (JSON Viewer, Export case).
Run **Generate** whenever you want the JSON viewer or an export to reflect your latest changes.

## Save / Load

- **Save** serialises the entire graph (nodes, widget values, positions and links) and downloads it
  as `graph.json`.
- **Load** reads a previously saved `graph.json` back onto the canvas, restoring the whole editor
  state.

Use Save/Load to persist your work-in-progress. This is the FlowGraph-native format — it captures
the graph, not the Kratos case. To produce a Kratos case, use [Export a case](/guide/exporting).

::: tip Automatic backup
FlowGraph also writes a backup of the graph to the browser's `localStorage` on page unload, so an
accidental refresh won't lose everything.
:::

## Import Params (ProjectParameters.json)

Loads an existing Kratos `ProjectParameters.json` (either standard single-stage or multi-stage
Orchestrator format) directly onto the canvas, reconstructing stages, solvers, linear solvers,
time stepping, formulations, modelers, processes, and output processes, and auto-wiring `Export case
files` and `JSONView`.

## Templates

Select a ready-to-edit Kratos 10.4 starter template (**Structural Static**, **Fluid Monolithic**,
**Convection-Diffusion**, or **GeoMechanics U-Pw**) to populate the canvas immediately instead of
starting from scratch.

## Validate (Preflight)

Runs preflight validation across the current graph (`window.validateFlowgraph(graph)`), flagging
missing required connections, invalid time intervals, and serial-only linear solvers under
`parallel_type: "MPI"`. Also lists all **Required Kratos Applications** in the side viewer.

## Export / Import (selections) & Clear

- **Export** serialises **only the currently selected nodes** and the links between them, and
  downloads them as `selection.json`.
- **Import** loads a `selection.json` back onto the canvas with remapped IDs so you can reuse
  building blocks across projects.
- **Clear** wipes the current canvas and resets the preflight summary.

## Viewer

Toggles the JSON side panel (`#side-viewer`). When open, it renders the JSON produced by a connected
`JSONView` node using a collapsible JSON tree viewer.

![The JSON side viewer open](/screenshots/json-viewer.png)

## + (Add Viewer node)

Adds an `IO/JSONView` node to the canvas (`addViewerNode()`). Connect any JSON-producing output into
its `json` input, click **Generate**, and open the **Viewer** panel to inspect the result live.

## Canvas interactions

Beyond the toolbar, the canvas itself supports the standard litegraph interactions, extended by
FlowGraph:

| Interaction | Result |
| --- | --- |
| **Right-click canvas → Add Node** | Opens the categorized node library ([`extended_menu.js`](https://github.com/loumalouomega/Flowgraph/blob/master/public/js/extensions/extended_menu.js)). |
| **Drag output → input** | Creates a connection between two nodes. |
| **Drag node** | Moves it; **drag canvas** pans the view; **scroll** zooms. |
| **Click a widget** | Edits the property inline (text / number / combo / toggle / button). |
| **Select + Delete** | Removes nodes ([`remove_node.js`](https://github.com/loumalouomega/Flowgraph/blob/master/public/js/extensions/remove_node.js)). |
