import { Process } from "/js/nodes/processes/base/process.js";

function parseJsonSafe(val, fallback) {
    if (typeof val !== "string") return val !== undefined ? val : fallback;
    try { return JSON.parse(val); } catch (e) { return fallback; }
}

function parseCsv(val) {
    if (Array.isArray(val)) return val;
    if (typeof val !== "string" || !val.trim()) return [];
    return val.split(",").map(s => s.trim()).filter(Boolean);
}

function registerProcess(opts) {
    class KratosProcessNode extends Process {
        constructor() {
            super();
            if (opts.hasModelPart !== false) {
                this.addInput("ModelPart", "string");
            }
            this.addOutput("Process", "process_list");
            this.properties = Object.assign(
                opts.hasModelPart !== false ? { "model_part_name": "MainModelPart" } : {},
                opts.properties || {}
            );
            this.addEnabledWidget();
            for (const w of (opts.widgets || [])) {
                this[w.key] = this.addWidget(w.type, w.label, this.properties[w.key], Object.assign({ property: w.key }, w.options || {}));
            }
            this.serialize_widgets = true;
            this.size = this.computeSize();
        }

        onExecute() {
            if (!this.isEnabled()) {
                this.setOutputData(0, []);
                return;
            }
            const mp = opts.hasModelPart !== false
                ? (this.getInputData(0) !== undefined ? this.getInputData(0) : this.properties["model_part_name"])
                : undefined;
            const params = opts.buildParams
                ? opts.buildParams(this.properties, mp)
                : Object.assign({}, this.properties, mp !== undefined ? { model_part_name: mp } : {});
            this.setOutputData(0, [{
                "python_module": opts.python_module,
                "kratos_module": opts.kratos_module || "KratosMultiphysics",
                "process_name": opts.process_name,
                "Parameters": params
            }]);
        }
    }

    KratosProcessNode.title = opts.title;
    KratosProcessNode.desc = opts.desc;
    LiteGraph.registerNodeType(opts.path, KratosProcessNode);
}

registerProcess({
    path: "Processes/FixScalarVariableProcess",
    title: "Fix scalar variable",
    desc: "Fix a nodal scalar variable on a model part (fix_scalar_variable_process).",
    python_module: "fix_scalar_variable_process",
    process_name: "FixScalarVariableProcess",
    properties: { "variable_name": "PRESSURE", "constrained": true },
    widgets: [
        { key: "variable_name", type: "string", label: "Variable" },
        { key: "constrained", type: "toggle", label: "Constrained" }
    ]
});

registerProcess({
    path: "Processes/FixVectorVariableProcess",
    title: "Fix vector variable",
    desc: "Fix components of a nodal vector variable on a model part (fix_vector_variable_process).",
    python_module: "fix_vector_variable_process",
    process_name: "FixVectorVariableProcess",
    properties: { "variable_name": "DISPLACEMENT", "constrained": "[true, true, true]" },
    widgets: [
        { key: "variable_name", type: "string", label: "Variable" },
        { key: "constrained", type: "text", label: "Constrained [x,y,z]" }
    ],
    buildParams: (p, mp) => ({
        "model_part_name": mp,
        "variable_name": p.variable_name,
        "constrained": parseJsonSafe(p.constrained, [true, true, true])
    })
});

registerProcess({
    path: "Processes/SetInitialStateProcess",
    title: "Set initial state",
    desc: "Impose initial stress, strain, or deformation gradient on elements (set_initial_state_process).",
    python_module: "set_initial_state_process",
    process_name: "SetInitialStateProcess",
    properties: {
        "imposed_direction": "[0, 1, 2]",
        "value": "[0.0, 0.0, 0.0]",
        "variable_name": "INITIAL_STRESS"
    },
    widgets: [
        { key: "variable_name", type: "combo", label: "Variable", options: { values: ["INITIAL_STRESS", "INITIAL_STRAIN", "INITIAL_DEFORMATION_GRADIENT"] } },
        { key: "imposed_direction", type: "text", label: "Directions" },
        { key: "value", type: "text", label: "Values" }
    ],
    buildParams: (p, mp) => ({
        "model_part_name": mp,
        "imposed_direction": parseJsonSafe(p.imposed_direction, [0, 1, 2]),
        "value": parseJsonSafe(p.value, [0.0, 0.0, 0.0])
    })
});

registerProcess({
    path: "Processes/SaveRestartProcess",
    title: "Save restart",
    desc: "Periodically save Kratos restart files (save_restart_process).",
    python_module: "save_restart_process",
    process_name: "SaveRestartProcess",
    properties: {
        "restart_control_type": "step",
        "restart_control_frequency": 1.0,
        "restart_save_file_label": "step",
        "json_output": false
    },
    widgets: [
        { key: "restart_control_type", type: "combo", label: "Control Type", options: { values: ["step", "time"] } },
        { key: "restart_control_frequency", type: "number", label: "Frequency", options: { min: 0.0001, step: 1 } },
        { key: "restart_save_file_label", type: "combo", label: "File Label", options: { values: ["step", "time"] } },
        { key: "json_output", type: "toggle", label: "JSON Output" }
    ]
});

registerProcess({
    path: "Processes/AssignScalarVariableToElementsProcess",
    title: "Assign scalar to elements",
    desc: "Assign a scalar variable value to elements.",
    python_module: "assign_scalar_variable_to_elements_process",
    process_name: "AssignScalarVariableToElementsProcess",
    properties: { "variable_name": "HEAT_FLUX", "value": 0.0, "interval": "[0.0, \"End\"]" },
    widgets: [
        { key: "variable_name", type: "string", label: "Variable" },
        { key: "value", type: "number", label: "Value" },
        { key: "interval", type: "text", label: "Interval" }
    ],
    buildParams: (p, mp) => ({
        "model_part_name": mp,
        "variable_name": p.variable_name,
        "value": p.value,
        "interval": parseJsonSafe(p.interval, [0.0, "End"])
    })
});

registerProcess({
    path: "Processes/AssignVectorVariableToElementsProcess",
    title: "Assign vector to elements",
    desc: "Assign a vector variable value to elements.",
    python_module: "assign_vector_variable_to_elements_process",
    process_name: "AssignVectorVariableToElementsProcess",
    properties: { "variable_name": "VOLUME_ACCELERATION", "value": "[0.0, -9.81, 0.0]", "interval": "[0.0, \"End\"]" },
    widgets: [
        { key: "variable_name", type: "string", label: "Variable" },
        { key: "value", type: "text", label: "Value [x,y,z]" },
        { key: "interval", type: "text", label: "Interval" }
    ],
    buildParams: (p, mp) => ({
        "model_part_name": mp,
        "variable_name": p.variable_name,
        "value": parseJsonSafe(p.value, [0.0, -9.81, 0.0]),
        "interval": parseJsonSafe(p.interval, [0.0, "End"])
    })
});

registerProcess({
    path: "Processes/IntegrationValuesExtrapolationToNodesProcess",
    title: "Extrapolate Gauss to nodes",
    desc: "Extrapolate integration point values to nodal variables.",
    python_module: "integration_values_extrapolation_to_nodes_process",
    process_name: "IntegrationValuesExtrapolationToNodesProcess",
    properties: { "list_of_variables": "VON_MISES_STRESS, CAUCHY_STRESS_TENSOR", "area_average": true },
    widgets: [
        { key: "list_of_variables", type: "text", label: "Variables" },
        { key: "area_average", type: "toggle", label: "Area Average" }
    ],
    buildParams: (p, mp) => ({
        "model_part_name": mp,
        "list_of_variables": parseCsv(p.list_of_variables),
        "area_average": Boolean(p.area_average)
    })
});

registerProcess({
    path: "Processes/SkinDetectionProcess",
    title: "Skin detection",
    desc: "Detect skin boundary entities and assign them to a submodelpart.",
    python_module: "skin_detection_process",
    process_name: "SkinDetectionProcess",
    properties: { "name_auxiliar_model_part": "SkinModelPart", "name_auxiliar_condition": "Condition" },
    widgets: [
        { key: "name_auxiliar_model_part", type: "string", label: "Skin Part Name" },
        { key: "name_auxiliar_condition", type: "string", label: "Condition Name" }
    ]
});

registerProcess({
    path: "Processes/FromJsonCheckResultProcess",
    title: "Check results from JSON",
    desc: "Compare simulation results against a reference JSON file.",
    python_module: "from_json_check_result_process",
    process_name: "FromJsonCheckResultProcess",
    properties: {
        "check_variables": "DISPLACEMENT",
        "input_file_name": "reference.json",
        "time_frequency": 1.0,
        "tolerance": 1.0e-6,
        "relative_tolerance": 1.0e-3
    },
    widgets: [
        { key: "input_file_name", type: "string", label: "Reference JSON" },
        { key: "check_variables", type: "text", label: "Variables" },
        { key: "tolerance", type: "number", label: "Abs. Tol.", options: { precision: 8 } },
        { key: "relative_tolerance", type: "number", label: "Rel. Tol.", options: { precision: 6 } }
    ],
    buildParams: (p, mp) => ({
        "model_part_name": mp,
        "check_variables": parseCsv(p.check_variables),
        "input_file_name": p.input_file_name,
        "time_frequency": p.time_frequency,
        "tolerance": p.tolerance,
        "relative_tolerance": p.relative_tolerance
    })
});

registerProcess({
    path: "Processes/TimerProcess",
    title: "Timer process",
    desc: "Measure and print simulation timing statistics.",
    python_module: "timer_process",
    process_name: "TimerProcess",
    hasModelPart: false,
    properties: { "output_file_name": "timing.json", "print_timing_to_screen": true },
    widgets: [
        { key: "output_file_name", type: "string", label: "Output File" },
        { key: "print_timing_to_screen", type: "toggle", label: "Print Screen" }
    ]
});

// Generic fallback process for lossless import of any Kratos process
class GenericProcess extends Process {
    constructor() {
        super();
        this.addOutput("Process", "process_list");
        this.properties = {
            "python_module": "assign_vector_variable_process",
            "kratos_module": "KratosMultiphysics",
            "process_name": "",
            "parameters_json": "{}"
        };
        this.addEnabledWidget();
        this.addWidget("string", "Python Module", this.properties["python_module"], { property: "python_module" });
        this.addWidget("string", "Kratos Module", this.properties["kratos_module"], { property: "kratos_module" });
        this.addWidget("string", "Process Name", this.properties["process_name"], { property: "process_name" });
        this.addWidget("text", "Parameters JSON", this.properties["parameters_json"], { property: "parameters_json" });
        this.serialize_widgets = true;
        this.size = this.computeSize();
    }

    onExecute() {
        if (!this.isEnabled()) {
            this.setOutputData(0, []);
            return;
        }
        const out = {
            "python_module": this.properties["python_module"],
            "kratos_module": this.properties["kratos_module"],
            "Parameters": parseJsonSafe(this.properties["parameters_json"], {})
        };
        if (this.properties["process_name"]) {
            out["process_name"] = this.properties["process_name"];
        }
        this.setOutputData(0, [out]);
    }
}

GenericProcess.title = "Generic Process";
GenericProcess.desc = "Configure any Kratos process by python_module, kratos_module, and raw Parameters JSON.";
LiteGraph.registerNodeType("Processes/GenericProcess", GenericProcess);
