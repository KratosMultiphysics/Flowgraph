import { OutputProcess } from "/js/nodes/output_processes/output_process.js";

function parseList(val) {
    if (Array.isArray(val)) return val;
    if (typeof val !== "string" || !val.trim()) return [];
    const t = val.trim();
    if (t.startsWith("[")) {
        try { const p = JSON.parse(t); if (Array.isArray(p)) return p; } catch (e) {}
    }
    return t.split(",").map(s => s.trim()).filter(Boolean);
}

function parseJsonOrDefault(val, fallback) {
    if (typeof val !== "string") return val !== undefined ? val : fallback;
    try { return JSON.parse(val); } catch (e) { return fallback; }
}

function registerSimpleOutput(opts) {
    class SimpleOutputNode extends OutputProcess {
        constructor() {
            super();
            this.addInput("ModelPart", "string");
            this.addOutput("Output Process", "output_process_list");
            this.properties = Object.assign({ "model_part_name": "MainModelPart" }, opts.properties);

            for (const w of (opts.widgets || [])) {
                this[w.key] = this.addWidget(w.type, w.label, this.properties[w.key], Object.assign({ property: w.key }, w.options || {}));
            }
            this.serialize_widgets = true;
            this.size = this.computeSize();
        }

        onExecute() {
            const mp = this.getInputData(0) !== undefined ? this.getInputData(0) : this.properties["model_part_name"];
            const params = opts.buildParams ? opts.buildParams(this.properties, mp) : Object.assign({}, this.properties, { model_part_name: mp });
            this.setOutputData(0, {
                "python_module": opts.python_module,
                "kratos_module": opts.kratos_module,
                "process_name": opts.process_name,
                "Parameters": params
            });
        }
    }

    SimpleOutputNode.title = opts.title;
    SimpleOutputNode.desc = opts.desc;
    LiteGraph.registerNodeType(opts.path, SimpleOutputNode);
}

registerSimpleOutput({
    path: "Output processes/JSON",
    title: "JSON Output",
    desc: "Write nodal/element results to a JSON file for regression testing or postprocessing.",
    python_module: "json_output_process",
    kratos_module: "KratosMultiphysics",
    process_name: "JsonOutputProcess",
    properties: {
        "output_variables": "DISPLACEMENT",
        "output_file_name": "results.json",
        "time_frequency": 1.0,
        "historical_value": true
    },
    widgets: [
        { key: "output_file_name", type: "string", label: "Output File" },
        { key: "output_variables", type: "text", label: "Variables" },
        { key: "time_frequency", type: "number", label: "Time Frequency", options: { min: 0.0, step: 0.1 } },
        { key: "historical_value", type: "toggle", label: "Historical" }
    ],
    buildParams: (p, mp) => ({
        "model_part_name": mp,
        "output_variables": parseList(p.output_variables),
        "output_file_name": p.output_file_name,
        "time_frequency": p.time_frequency,
        "historical_value": Boolean(p.historical_value)
    })
});

registerSimpleOutput({
    path: "Output processes/PointOutput",
    title: "Point Output",
    desc: "Sample variables at a 3D point over time (point_output_process).",
    python_module: "point_output_process",
    kratos_module: "KratosMultiphysics",
    process_name: "PointOutputProcess",
    properties: {
        "position": "[0.0, 0.0, 0.0]",
        "entity_type": "element",
        "output_variables": "VELOCITY, PRESSURE",
        "file_name": "point_output.dat"
    },
    widgets: [
        { key: "position", type: "text", label: "Position [x,y,z]" },
        { key: "entity_type", type: "combo", label: "Entity Type", options: { values: ["element", "condition", "node"] } },
        { key: "output_variables", type: "text", label: "Variables" },
        { key: "file_name", type: "string", label: "File Name" }
    ],
    buildParams: (p, mp) => ({
        "model_part_name": mp,
        "position": parseJsonOrDefault(p.position, [0.0, 0.0, 0.0]),
        "entity_type": p.entity_type,
        "output_variables": parseList(p.output_variables),
        "output_file_settings": { "file_name": p.file_name }
    })
});

registerSimpleOutput({
    path: "Output processes/MultiplePointsOutput",
    title: "Multiple Points Output",
    desc: "Sample variables at multiple 3D points (multiple_points_output_process).",
    python_module: "multiple_points_output_process",
    kratos_module: "KratosMultiphysics",
    process_name: "MultiplePointsOutputProcess",
    properties: {
        "positions": "[[0.0, 0.0, 0.0]]",
        "entity_type": "element",
        "output_variables": "VELOCITY, PRESSURE",
        "file_name": "points_output"
    },
    widgets: [
        { key: "positions", type: "text", label: "Positions JSON" },
        { key: "entity_type", type: "combo", label: "Entity Type", options: { values: ["element", "condition", "node"] } },
        { key: "output_variables", type: "text", label: "Variables" },
        { key: "file_name", type: "string", label: "File Prefix" }
    ],
    buildParams: (p, mp) => ({
        "model_part_name": mp,
        "positions": parseJsonOrDefault(p.positions, [[0.0, 0.0, 0.0]]),
        "entity_type": p.entity_type,
        "output_variables": parseList(p.output_variables),
        "output_file_settings": { "file_name": p.file_name }
    })
});

registerSimpleOutput({
    path: "Output processes/LineOutput",
    title: "Line Output",
    desc: "Sample variables along a line segment (line_output_process).",
    python_module: "line_output_process",
    kratos_module: "KratosMultiphysics",
    process_name: "LineOutputProcess",
    properties: {
        "start_point": "[0.0, 0.0, 0.0]",
        "end_point": "[1.0, 0.0, 0.0]",
        "sampling_points": 20,
        "output_variables": "VELOCITY, PRESSURE",
        "file_name": "line_output"
    },
    widgets: [
        { key: "start_point", type: "text", label: "Start [x,y,z]" },
        { key: "end_point", type: "text", label: "End [x,y,z]" },
        { key: "sampling_points", type: "number", label: "Samples", options: { min: 2, max: 1000, step: 1, precision: 0 } },
        { key: "output_variables", type: "text", label: "Variables" },
        { key: "file_name", type: "string", label: "File Prefix" }
    ],
    buildParams: (p, mp) => ({
        "model_part_name": mp,
        "start_point": parseJsonOrDefault(p.start_point, [0.0, 0.0, 0.0]),
        "end_point": parseJsonOrDefault(p.end_point, [1.0, 0.0, 0.0]),
        "sampling_points": Math.round(p.sampling_points),
        "output_variables": parseList(p.output_variables),
        "output_file_settings": { "file_name": p.file_name }
    })
});

registerSimpleOutput({
    path: "Output processes/CsvPointsOutput",
    title: "CSV Points Output",
    desc: "Sample variables at points loaded from a CSV file (csv_points_output_process).",
    python_module: "csv_points_output_process",
    kratos_module: "KratosMultiphysics",
    process_name: "CsvPointsOutputProcess",
    properties: {
        "csv_file_name": "points.csv",
        "output_variables": "VELOCITY, PRESSURE"
    },
    widgets: [
        { key: "csv_file_name", type: "string", label: "CSV File" },
        { key: "output_variables", type: "text", label: "Variables" }
    ],
    buildParams: (p, mp) => ({
        "model_part_name": mp,
        "csv_file_name": p.csv_file_name,
        "output_variables": parseList(p.output_variables)
    })
});

registerSimpleOutput({
    path: "Output processes/HDF5",
    title: "HDF5 Output",
    desc: "Write model part and results to HDF5 via HDF5Application.",
    python_module: "single_mesh_temporal_output_process",
    kratos_module: "KratosMultiphysics.HDF5Application",
    process_name: "SingleMeshTemporalOutputProcess",
    properties: {
        "file_name": "kratos_output.h5",
        "output_step": 1,
        "nodal_variables": "DISPLACEMENT"
    },
    widgets: [
        { key: "file_name", type: "string", label: "HDF5 File" },
        { key: "output_step", type: "number", label: "Step Freq.", options: { min: 1, step: 1, precision: 0 } },
        { key: "nodal_variables", type: "text", label: "Nodal Variables" }
    ],
    buildParams: (p, mp) => ({
        "model_part_name": mp,
        "file_settings": { "file_name": p.file_name },
        "model_part_output_settings": { "prefix": "/ModelData" },
        "nodal_solution_step_data_settings": { "list_of_variables": parseList(p.nodal_variables) },
        "output_time_settings": { "step_frequency": Math.round(p.output_step) }
    })
});

registerSimpleOutput({
    path: "Output processes/EnSight",
    title: "EnSight Output",
    desc: "Write EnSight Gold postprocessing files (ensight_output_process).",
    python_module: "ensight_output_process",
    kratos_module: "KratosMultiphysics",
    process_name: "EnSightOutputProcess",
    properties: {
        "output_path": "ensight_output",
        "output_interval": 1,
        "nodal_solution_step_data_variables": "VELOCITY, PRESSURE"
    },
    widgets: [
        { key: "output_path", type: "string", label: "Output Path" },
        { key: "output_interval", type: "number", label: "Interval", options: { min: 1, step: 1 } },
        { key: "nodal_solution_step_data_variables", type: "text", label: "Nodal Variables" }
    ],
    buildParams: (p, mp) => ({
        "model_part_name": mp,
        "output_path": p.output_path,
        "output_interval": p.output_interval,
        "nodal_solution_step_data_variables": parseList(p.nodal_solution_step_data_variables)
    })
});

// Fluid postprocess outputs
registerSimpleOutput({
    path: "Output processes/Fluid dynamics/ComputeDrag",
    title: "Compute Drag",
    desc: "Compute aerodynamic/hydrodynamic drag force on a body-fitted submodelpart.",
    python_module: "compute_body_fitted_flow_forces_and_moments_process",
    kratos_module: "KratosMultiphysics.FluidDynamicsApplication",
    process_name: "ComputeBodyFittedFlowForcesAndMomentsProcess",
    properties: {
        "write_drag_output_file": true,
        "print_drag_to_screen": false,
        "interval": "[0.0, \"End\"]"
    },
    widgets: [
        { key: "write_drag_output_file", type: "toggle", label: "Write File" },
        { key: "print_drag_to_screen", type: "toggle", label: "Print Screen" }
    ],
    buildParams: (p, mp) => ({
        "model_part_name": mp,
        "write_drag_output_file": Boolean(p.write_drag_output_file),
        "print_drag_to_screen": Boolean(p.print_drag_to_screen),
        "interval": parseJsonOrDefault(p.interval, [0.0, "End"])
    })
});

registerSimpleOutput({
    path: "Output processes/Fluid dynamics/ComputeYPlus",
    title: "Compute Y+",
    desc: "Compute dimensionless wall distance y+ on wall boundaries.",
    python_module: "compute_y_plus_process",
    kratos_module: "KratosMultiphysics.FluidDynamicsApplication",
    process_name: "ComputeYPlusProcess",
    properties: { "output_variable": "Y_PLUS", "calculate_normals": true },
    widgets: [
        { key: "output_variable", type: "string", label: "Output Variable" },
        { key: "calculate_normals", type: "toggle", label: "Calc. Normals" }
    ]
});

registerSimpleOutput({
    path: "Output processes/Fluid dynamics/ComputeCFL",
    title: "Compute CFL",
    desc: "Compute element Courant-Friedrichs-Lewy (CFL) number.",
    python_module: "compute_cfl_process",
    kratos_module: "KratosMultiphysics.FluidDynamicsApplication",
    process_name: "ComputeCFLProcess",
    properties: { "output_variable": "CFL_NUMBER" },
    widgets: [{ key: "output_variable", type: "string", label: "Output Variable" }]
});

registerSimpleOutput({
    path: "Output processes/Fluid dynamics/ComputePressureCoefficient",
    title: "Compute Cp",
    desc: "Compute dimensionless pressure coefficient Cp on a boundary.",
    python_module: "compute_pressure_coefficient_process",
    kratos_module: "KratosMultiphysics.FluidDynamicsApplication",
    process_name: "ComputePressureCoefficientProcess",
    properties: { "freestream_pressure": 0.0, "freestream_density": 1.225, "freestream_velocity": 1.0 },
    widgets: [
        { key: "freestream_pressure", type: "number", label: "P_inf [Pa]" },
        { key: "freestream_density", type: "number", label: "rho_inf [kg/m3]" },
        { key: "freestream_velocity", type: "number", label: "U_inf [m/s]" }
    ]
});

registerSimpleOutput({
    path: "Output processes/Fluid dynamics/ComputeAerodynamicCoefficients",
    title: "Aerodynamic Coefficients",
    desc: "Compute lift, drag, and moment coefficients (Cl, Cd, Cm).",
    python_module: "compute_aerodynamic_coefficients_process",
    kratos_module: "KratosMultiphysics.FluidDynamicsApplication",
    process_name: "ComputeAerodynamicCoefficientsProcess",
    properties: {
        "reference_area": 1.0,
        "reference_length": 1.0,
        "freestream_density": 1.225,
        "freestream_velocity": 1.0,
        "output_file_name": "aerodynamic_coefficients.dat"
    },
    widgets: [
        { key: "reference_area", type: "number", label: "Ref. Area [m2]" },
        { key: "reference_length", type: "number", label: "Ref. Length [m]" },
        { key: "freestream_density", type: "number", label: "rho_inf" },
        { key: "freestream_velocity", type: "number", label: "U_inf" },
        { key: "output_file_name", type: "string", label: "Output File" }
    ]
});

// Generic fallback output process for lossless import of any custom Kratos output process
class GenericOutputProcess extends OutputProcess {
    constructor() {
        super();
        this.addOutput("Output Process", "output_process_list");
        this.properties = {
            "python_module": "vtk_output_process",
            "kratos_module": "KratosMultiphysics",
            "process_name": "",
            "parameters_json": "{}"
        };
        this.addWidget("string", "Python Module", this.properties["python_module"], { property: "python_module" });
        this.addWidget("string", "Kratos Module", this.properties["kratos_module"], { property: "kratos_module" });
        this.addWidget("string", "Process Name", this.properties["process_name"], { property: "process_name" });
        this.addWidget("text", "Parameters JSON", this.properties["parameters_json"], { property: "parameters_json" });
        this.serialize_widgets = true;
        this.size = this.computeSize();
    }

    onExecute() {
        const out = {
            "python_module": this.properties["python_module"],
            "kratos_module": this.properties["kratos_module"],
            "Parameters": parseJsonOrDefault(this.properties["parameters_json"], {})
        };
        if (this.properties["process_name"]) {
            out["process_name"] = this.properties["process_name"];
        }
        this.setOutputData(0, out);
    }
}

GenericOutputProcess.title = "Generic Output Process";
GenericOutputProcess.desc = "Configure any Kratos output process by module name and raw JSON parameters.";
LiteGraph.registerNodeType("Output processes/GenericOutputProcess", GenericOutputProcess);
