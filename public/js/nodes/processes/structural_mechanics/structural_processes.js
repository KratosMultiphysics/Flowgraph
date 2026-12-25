import { Process } from "/js/nodes/processes/base/process.js";

function parseJsonSafe(val, fallback) {
    if (typeof val !== "string") return val !== undefined ? val : fallback;
    try { return JSON.parse(val); } catch (e) { return fallback; }
}

function registerStructuralProcess(opts) {
    class StructuralProcessNode extends Process {
        constructor() {
            super();
            this.addInput("ModelPart", "string");
            this.addOutput("Process", "process_list");
            this.properties = Object.assign({ "model_part_name": "Structure" }, opts.properties || {});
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
            const mp = this.getInputData(0) !== undefined ? this.getInputData(0) : this.properties["model_part_name"];
            const params = opts.buildParams
                ? opts.buildParams(this.properties, mp)
                : Object.assign({}, this.properties, { model_part_name: mp });
            this.setOutputData(0, [{
                "python_module": opts.python_module,
                "kratos_module": "KratosMultiphysics.StructuralMechanicsApplication",
                "process_name": opts.process_name,
                "Parameters": params
            }]);
        }
    }

    StructuralProcessNode.title = opts.title;
    StructuralProcessNode.desc = opts.desc;
    LiteGraph.registerNodeType("Processes/Structural mechanics/" + opts.regName, StructuralProcessNode);
}

registerStructuralProcess({
    regName: "ImposeRigidMovementProcess",
    title: "Impose rigid movement",
    desc: "Link nodes to a master node for rigid body motion (impose_rigid_movement_process).",
    python_module: "impose_rigid_movement_process",
    process_name: "ImposeRigidMovementProcess",
    properties: { "master_model_part_name": "", "new_model_part_name": "", "relation": "linear" },
    widgets: [
        { key: "master_model_part_name", type: "string", label: "Master Part" },
        { key: "relation", type: "combo", label: "Relation", options: { values: ["linear", "non_linear"] } }
    ]
});

registerStructuralProcess({
    regName: "ImposeZStrainProcess",
    title: "Impose Z strain",
    desc: "Impose out-of-plane Z strain for generalized plane strain (impose_z_strain_process).",
    python_module: "impose_z_strain_process",
    process_name: "ImposeZStrainProcess",
    properties: { "z_strain_value": 0.0 },
    widgets: [{ key: "z_strain_value", type: "number", label: "Z Strain", options: { step: 0.001, precision: 6 } }]
});

registerStructuralProcess({
    regName: "RBE2Process",
    title: "RBE2 rigid link",
    desc: "Rigid Body Element 2 multipoint constraint (RBE2_process).",
    python_module: "RBE2_process",
    process_name: "RBE2Process",
    properties: { "master_node_id": 1, "slave_model_part_name": "Structure.Slave" },
    widgets: [
        { key: "master_node_id", type: "number", label: "Master Node ID", options: { min: 1, step: 1, precision: 0 } },
        { key: "slave_model_part_name", type: "string", label: "Slave Part" }
    ]
});

registerStructuralProcess({
    regName: "RBE3Process",
    title: "RBE3 interpolation link",
    desc: "Rigid Body Element 3 weighted interpolation constraint (RBE3_process).",
    python_module: "RBE3_process",
    process_name: "RBE3Process",
    properties: { "slave_node_id": 1, "master_model_part_name": "Structure.Master" },
    widgets: [
        { key: "slave_node_id", type: "number", label: "Slave Node ID", options: { min: 1, step: 1, precision: 0 } },
        { key: "master_model_part_name", type: "string", label: "Master Part" }
    ]
});

registerStructuralProcess({
    regName: "LinkConstraintProcess",
    title: "Link constraint",
    desc: "Create linear master-slave link constraints between model parts.",
    python_module: "link_constraint_process",
    process_name: "LinkConstraintProcess",
    properties: { "master_model_part_name": "", "variable_name": "DISPLACEMENT" },
    widgets: [
        { key: "master_model_part_name", type: "string", label: "Master Part" },
        { key: "variable_name", type: "string", label: "Variable" }
    ]
});

registerStructuralProcess({
    regName: "DistributeLoadOnSurfaceProcess",
    title: "Distribute load on surface",
    desc: "Distribute a total force over a surface submodelpart as surface load.",
    python_module: "distribute_load_on_surface_process",
    process_name: "DistributeLoadOnSurfaceProcess",
    properties: { "load": "[0.0, -1000.0, 0.0]", "interval": "[0.0, \"End\"]" },
    widgets: [
        { key: "load", type: "text", label: "Total Load [Fx,Fy,Fz]" },
        { key: "interval", type: "text", label: "Interval" }
    ],
    buildParams: (p, mp) => ({
        "model_part_name": mp,
        "load": parseJsonSafe(p.load, [0.0, -1000.0, 0.0]),
        "interval": parseJsonSafe(p.interval, [0.0, "End"])
    })
});

registerStructuralProcess({
    regName: "ProjectVectorOnSurfaceProcess",
    title: "Project vector on surface",
    desc: "Project a vector load onto a surface along local or global directions.",
    python_module: "project_vector_on_surface_process",
    process_name: "ProjectVectorOnSurfaceProcess",
    properties: { "variable_name": "SURFACE_LOAD", "value": "[0.0, 0.0, -1.0]" },
    widgets: [
        { key: "variable_name", type: "string", label: "Variable" },
        { key: "value", type: "text", label: "Vector [x,y,z]" }
    ],
    buildParams: (p, mp) => ({
        "model_part_name": mp,
        "variable_name": p.variable_name,
        "value": parseJsonSafe(p.value, [0.0, 0.0, -1.0])
    })
});

registerStructuralProcess({
    regName: "SetCartesianLocalAxesProcess",
    title: "Set Cartesian local axes",
    desc: "Assign Cartesian local coordinate axes to elements/conditions.",
    python_module: "set_cartesian_local_axes_process",
    process_name: "SetCartesianLocalAxesProcess",
    properties: { "cartesian_local_axis": "[[1.0, 0.0, 0.0], [0.0, 1.0, 0.0]]" },
    widgets: [{ key: "cartesian_local_axis", type: "text", label: "Local Axes JSON" }],
    buildParams: (p, mp) => ({
        "model_part_name": mp,
        "cartesian_local_axis": parseJsonSafe(p.cartesian_local_axis, [[1.0, 0.0, 0.0], [0.0, 1.0, 0.0]])
    })
});

registerStructuralProcess({
    regName: "SetCylindricalLocalAxesProcess",
    title: "Set Cylindrical local axes",
    desc: "Assign cylindrical local coordinate axes.",
    python_module: "set_cylindrical_local_axes_process",
    process_name: "SetCylindricalLocalAxesProcess",
    properties: { "cylindrical_axis": "[0.0, 0.0, 1.0]", "cylindrical_origin": "[0.0, 0.0, 0.0]" },
    widgets: [
        { key: "cylindrical_axis", type: "text", label: "Axis [x,y,z]" },
        { key: "cylindrical_origin", type: "text", label: "Origin [x,y,z]" }
    ],
    buildParams: (p, mp) => ({
        "model_part_name": mp,
        "cylindrical_axis": parseJsonSafe(p.cylindrical_axis, [0.0, 0.0, 1.0]),
        "cylindrical_origin": parseJsonSafe(p.cylindrical_origin, [0.0, 0.0, 0.0])
    })
});

registerStructuralProcess({
    regName: "SetSphericalLocalAxesProcess",
    title: "Set Spherical local axes",
    desc: "Assign spherical local coordinate axes.",
    python_module: "set_spherical_local_axes_process",
    process_name: "SetSphericalLocalAxesProcess",
    properties: { "spherical_origin": "[0.0, 0.0, 0.0]" },
    widgets: [{ key: "spherical_origin", type: "text", label: "Origin [x,y,z]" }],
    buildParams: (p, mp) => ({
        "model_part_name": mp,
        "spherical_origin": parseJsonSafe(p.spherical_origin, [0.0, 0.0, 0.0])
    })
});

registerStructuralProcess({
    regName: "SetMovingLoadProcess",
    title: "Set moving load",
    desc: "Apply a moving load along a 1D beam/truss submodelpart.",
    python_module: "set_moving_load_process",
    process_name: "SetMovingLoadProcess",
    properties: { "variable_name": "POINT_LOAD", "load": "[0.0, -1000.0, 0.0]", "direction": "[1, 0, 0]", "velocity": 10.0, "origin": "[0.0, 0.0, 0.0]" },
    widgets: [
        { key: "load", type: "text", label: "Load [x,y,z]" },
        { key: "velocity", type: "number", label: "Velocity" },
        { key: "origin", type: "text", label: "Origin [x,y,z]" }
    ],
    buildParams: (p, mp) => ({
        "model_part_name": mp,
        "variable_name": p.variable_name,
        "load": parseJsonSafe(p.load, [0.0, -1000.0, 0.0]),
        "direction": parseJsonSafe(p.direction, [1, 0, 0]),
        "velocity": p.velocity,
        "origin": parseJsonSafe(p.origin, [0.0, 0.0, 0.0])
    })
});

registerStructuralProcess({
    regName: "AutomaticRayleighParametersComputationProcess",
    title: "Auto Rayleigh damping",
    desc: "Compute Rayleigh alpha & beta damping coefficients from target modal damping ratios.",
    python_module: "automatic_rayleigh_parameters_computation_process",
    process_name: "AutomaticRayleighParametersComputationProcess",
    properties: { "damping_ratio_1": 0.02, "damping_ratio_2": 0.02, "eigen_values_vector": "[1.0, 10.0]" },
    widgets: [
        { key: "damping_ratio_1", type: "number", label: "Damping Ratio 1", options: { min: 0, max: 1, step: 0.005 } },
        { key: "damping_ratio_2", type: "number", label: "Damping Ratio 2", options: { min: 0, max: 1, step: 0.005 } },
        { key: "eigen_values_vector", type: "text", label: "Modes [w1,w2]" }
    ],
    buildParams: (p, mp) => ({
        "model_part_name": mp,
        "damping_ratio_1": p.damping_ratio_1,
        "damping_ratio_2": p.damping_ratio_2,
        "eigen_values_vector": parseJsonSafe(p.eigen_values_vector, [1.0, 10.0])
    })
});

registerStructuralProcess({
    regName: "DisplacementControlWithDirectionProcess",
    title: "Displacement control",
    desc: "Prescribe displacement control along a direction vector.",
    python_module: "displacement_control_with_direction_process",
    process_name: "DisplacementControlWithDirectionProcess",
    properties: { "direction": "[0.0, -1.0, 0.0]", "modulus": 0.01 },
    widgets: [
        { key: "direction", type: "text", label: "Direction [x,y,z]" },
        { key: "modulus", type: "number", label: "Modulus", options: { step: 0.001 } }
    ],
    buildParams: (p, mp) => ({
        "model_part_name": mp,
        "direction": parseJsonSafe(p.direction, [0.0, -1.0, 0.0]),
        "modulus": p.modulus
    })
});

registerStructuralProcess({
    regName: "PostprocessEigenvaluesProcess",
    title: "Postprocess eigenvalues",
    desc: "Write modal shapes and natural frequencies to output.",
    python_module: "postprocess_eigenvalues_process",
    process_name: "PostprocessEigenvaluesProcess",
    properties: { "result_file_name": "eigen_results", "result_file_format_use_ascii": false, "animation_steps": 20 },
    widgets: [
        { key: "result_file_name", type: "string", label: "Result File" },
        { key: "animation_steps", type: "number", label: "Animation Steps", options: { min: 1, step: 1, precision: 0 } }
    ]
});

registerStructuralProcess({
    regName: "CheckEigenvaluesProcess",
    title: "Check eigenvalues",
    desc: "Verify computed eigenvalues against reference values.",
    python_module: "check_eigenvalues_process",
    process_name: "CheckEigenvaluesProcess",
    properties: { "reference_values": "[]", "tolerance": 1.0e-4 },
    widgets: [
        { key: "reference_values", type: "text", label: "Reference JSON" },
        { key: "tolerance", type: "number", label: "Tolerance", options: { precision: 6 } }
    ],
    buildParams: (p, mp) => ({
        "model_part_name": mp,
        "reference_values": parseJsonSafe(p.reference_values, []),
        "tolerance": p.tolerance
    })
});

registerStructuralProcess({
    regName: "EigenSolutionOutputProcess",
    title: "Eigen solution output",
    desc: "Export eigenpairs to file for reuse in subsequent analyses.",
    python_module: "eigen_solution_output_process",
    process_name: "EigenSolutionOutputProcess",
    properties: { "file_name": "eigen_solution.json" },
    widgets: [{ key: "file_name", type: "string", label: "File Name" }]
});
