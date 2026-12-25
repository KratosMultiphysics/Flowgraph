import { FluidSolver } from "/js/nodes/solvers/fluid_dynamics/fluid_solver.js";

class NavierStokesSolverFractionalStep extends FluidSolver {
    constructor() {
        super();

        // set inputs
        let iidx = 0;
        this.imod = iidx++; this.addInput("Modelpart settings", "model_import_settings");
        this.imat = iidx++; this.addInput("Materials settings", "material_import_settings");
        this.imodn = iidx++; this.addInput("Modelpart name", "string");
        this.ivolmp = iidx++; this.addInput("Volume submodelpart", "string");
        this.iskinmp = iidx++; this.addInput("Skin submodelparts", "array");
        this.inskinmp = iidx++; this.addInput("NonSkin submodelparts", "array");
        this.vilinsol = iidx++; this.addInput("Velocity Linear solver", "linear_solver_settings");
        this.pilinsol = iidx++; this.addInput("Pressure Linear solver", "linear_solver_settings");
        this.itime = iidx++; this.addInput("Time stepping", "time");
        this.iformulation = iidx++; this.addInput("Formulation", "formulation");

        this.osolver = 0;
        this.addOutput("Solver settings", "solver_settings,fluid_solver_settings");

        this.properties = {
            "solver_type": "fractional_step",
            "domain_size": 2,
            "echo_level": 0,
            "buffer_size": 3,
            "compute_reactions": false,
            "reform_dofs_at_each_step": false,
            "predictor_corrector": false,
            "time_order": 2,
            "use_slip_conditions": true,
            "maximum_velocity_iterations": 4,
            "maximum_pressure_iterations": 4,
            "velocity_tolerance": 1.0e-3,
            "pressure_tolerance": 1.0e-3,
            "model_import_settings": {
                "input_type": "mdpa",
                "input_filename": "FluidModelPart"
            },
            "model_part_name": "FluidModelPart",
            "volume_model_part_name": "FluidParts_Fluid",
            "skin_parts": [],
            "no_skin_parts": [],
            "material_import_settings": {
                "materials_filename": "FluidMaterials.json"
            },
            "velocity_linear_solver_settings": {},
            "pressure_linear_solver_settings": {},
            "time_stepping": {
                "automatic_time_step": false,
                "time_step": 0.1
            },
            "formulation": {
                "use_orthogonal_subscales": false,
                "dynamic_tau": 1.0
            }
        };

        this.domain_size = this.addWidget("combo", "Domain size", this.properties["domain_size"], { property: "domain_size", values: [2, 3] });
        this.echo_level = this.addWidget("combo", "Echo level", this.properties["echo_level"], { property: "echo_level", values: [0, 1, 2, 3] });
        this.buffer_size = this.addWidget("number", "Buffer size", this.properties["buffer_size"], { property: "buffer_size", min: 2, max: 10, step: 1, precision: 0 });
        this.time_order = this.addWidget("combo", "Time order", this.properties["time_order"], { property: "time_order", values: [1, 2] });
        this.compute_reactions = this.addWidget("toggle", "Compute reactions", this.properties["compute_reactions"], { property: "compute_reactions" });
        this.predictor_corrector = this.addWidget("toggle", "Predictor-corrector", this.properties["predictor_corrector"], { property: "predictor_corrector" });
        this.use_slip_conditions = this.addWidget("toggle", "Use slip conditions", this.properties["use_slip_conditions"], { property: "use_slip_conditions" });
        this.maximum_velocity_iterations = this.addWidget("number", "Max vel. iter.", this.properties["maximum_velocity_iterations"], { property: "maximum_velocity_iterations", min: 1, max: 100, step: 1, precision: 0 });
        this.maximum_pressure_iterations = this.addWidget("number", "Max pres. iter.", this.properties["maximum_pressure_iterations"], { property: "maximum_pressure_iterations", min: 1, max: 100, step: 1, precision: 0 });
        this.velocity_tolerance = this.addWidget("number", "Velocity tol.", this.properties["velocity_tolerance"], { property: "velocity_tolerance", precision: 6 });
        this.pressure_tolerance = this.addWidget("number", "Pressure tol.", this.properties["pressure_tolerance"], { property: "pressure_tolerance", precision: 6 });

        this.serialize_widgets = true;
        this.size = this.computeSize();
    }

    onExecute() {
        this._value = Object.assign({}, this.properties);
        this._value["domain_size"] = parseInt(this.domain_size.value, 10);
        this._value["echo_level"] = parseInt(this.echo_level.value, 10);
        this._value["buffer_size"] = Math.round(this.buffer_size.value);
        this._value["time_order"] = parseInt(this.time_order.value, 10);
        this._value["maximum_velocity_iterations"] = Math.round(this.maximum_velocity_iterations.value);
        this._value["maximum_pressure_iterations"] = Math.round(this.maximum_pressure_iterations.value);

        if (this.getInputData(this.imod) !== undefined) this._value["model_import_settings"] = this.getInputData(this.imod);
        if (this.getInputData(this.imat) !== undefined) this._value["material_import_settings"] = this.getInputData(this.imat);
        if (this.getInputData(this.imodn) !== undefined) this._value["model_part_name"] = this.getInputData(this.imodn);
        if (this.getInputData(this.ivolmp) !== undefined) this._value["volume_model_part_name"] = this.getInputData(this.ivolmp);
        if (this.getInputData(this.iskinmp) !== undefined) this._value["skin_parts"] = this.getInputData(this.iskinmp);
        if (this.getInputData(this.inskinmp) !== undefined) this._value["no_skin_parts"] = this.getInputData(this.inskinmp);
        if (this.getInputData(this.vilinsol) !== undefined) this._value["velocity_linear_solver_settings"] = this.getInputData(this.vilinsol);
        if (this.getInputData(this.pilinsol) !== undefined) this._value["pressure_linear_solver_settings"] = this.getInputData(this.pilinsol);
        if (this.getInputData(this.itime) !== undefined) this._value["time_stepping"] = this.getInputData(this.itime);
        if (this.getInputData(this.iformulation) !== undefined) {
            const form = this.getInputData(this.iformulation);
            this._value["formulation"] = form.formulation || form;
        }

        this.setOutputData(this.osolver, this._value);
    }
}

NavierStokesSolverFractionalStep.title = "Navier-Stokes fractional step solver";
NavierStokesSolverFractionalStep.desc = "Incompressible Navier-Stokes fractional step solver (Kratos 10.4).";

LiteGraph.registerNodeType("Solvers/Fluid dynamics/NavierStokesSolverFractionalStep", NavierStokesSolverFractionalStep);
