import { Process } from "/js/nodes/processes/base/process.js";

function parseJsonSafe(val, fallback) {
    if (typeof val !== "string") return val !== undefined ? val : fallback;
    try { return JSON.parse(val); } catch (e) { return fallback; }
}

function registerFluidProcess(opts) {
    class FluidProcessNode extends Process {
        constructor() {
            super();
            this.addInput("ModelPart", "string");
            this.addOutput("Process", "process_list");
            this.properties = Object.assign({ "model_part_name": "FluidModelPart" }, opts.properties || {});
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
                "kratos_module": "KratosMultiphysics.FluidDynamicsApplication",
                "process_name": opts.process_name,
                "Parameters": params
            }]);
        }
    }
    FluidProcessNode.title = opts.title;
    FluidProcessNode.desc = opts.desc;
    LiteGraph.registerNodeType("Processes/Fluid dynamics/" + opts.regName, FluidProcessNode);
}

registerFluidProcess({
    regName: "ApplyBoussinesqForceProcess",
    title: "Apply Boussinesq force",
    desc: "Apply thermal buoyancy body force via Boussinesq approximation.",
    python_module: "apply_boussinesq_force_process",
    process_name: "ApplyBoussinesqForceProcess",
    properties: {
        "gravity": "[0.0, -9.81, 0.0]",
        "ambient_temperature": 293.15,
        "thermal_expansion_coefficient": 0.0034
    },
    widgets: [
        { key: "gravity", type: "text", label: "Gravity [x,y,z]" },
        { key: "ambient_temperature", type: "number", label: "Ambient Temp." },
        { key: "thermal_expansion_coefficient", type: "number", label: "Thermal Exp.", options: { precision: 6 } }
    ],
    buildParams: (p, mp) => ({
        "model_part_name": mp,
        "gravity": parseJsonSafe(p.gravity, [0.0, -9.81, 0.0]),
        "ambient_temperature": p.ambient_temperature,
        "thermal_expansion_coefficient": p.thermal_expansion_coefficient
    })
});

registerFluidProcess({
    regName: "ApplyMassFlowProcess",
    title: "Apply mass flow",
    desc: "Prescribe a target mass flow rate on an inlet boundary.",
    python_module: "apply_mass_flow_process",
    process_name: "ApplyMassFlowProcess",
    properties: { "mass_flow": 1.0, "interval": "[0.0, \"End\"]" },
    widgets: [
        { key: "mass_flow", type: "number", label: "Mass Flow [kg/s]" },
        { key: "interval", type: "text", label: "Interval" }
    ],
    buildParams: (p, mp) => ({
        "model_part_name": mp,
        "mass_flow": p.mass_flow,
        "interval": parseJsonSafe(p.interval, [0.0, "End"])
    })
});

registerFluidProcess({
    regName: "ApplyCompressibleNavierStokesBoundaryConditionsProcess",
    title: "Compressible NS BC",
    desc: "Apply compressible Navier-Stokes inlet/outlet/wall boundary conditions.",
    python_module: "apply_compressible_navier_stokes_boundary_conditions_process",
    process_name: "ApplyCompressibleNavierStokesBoundaryConditionsProcess",
    properties: { "bc_type": "subsonic_inlet", "density": 1.225, "temperature": 293.15, "velocity": "[10.0, 0.0, 0.0]" },
    widgets: [
        { key: "bc_type", type: "combo", label: "BC Type", options: { values: ["subsonic_inlet", "supersonic_inlet", "subsonic_outlet", "supersonic_outlet", "isothermal_wall", "adiabatic_wall"] } },
        { key: "density", type: "number", label: "Density" },
        { key: "temperature", type: "number", label: "Temperature" },
        { key: "velocity", type: "text", label: "Velocity [x,y,z]" }
    ],
    buildParams: (p, mp) => ({
        "model_part_name": mp,
        "bc_type": p.bc_type,
        "density": p.density,
        "temperature": p.temperature,
        "velocity": parseJsonSafe(p.velocity, [10.0, 0.0, 0.0])
    })
});

registerFluidProcess({
    regName: "ApplyDistanceModificationProcess",
    title: "Distance modification",
    desc: "Modify level-set distance field to avoid sliver cut elements in embedded CFD.",
    python_module: "apply_distance_modification_process",
    process_name: "ApplyDistanceModificationProcess",
    properties: { "distance_threshold": 0.001, "continuous_distance": true, "avoid_almost_empty_elements": true },
    widgets: [
        { key: "distance_threshold", type: "number", label: "Threshold", options: { precision: 6 } },
        { key: "continuous_distance", type: "toggle", label: "Continuous" },
        { key: "avoid_almost_empty_elements", type: "toggle", label: "Avoid Empty" }
    ]
});
