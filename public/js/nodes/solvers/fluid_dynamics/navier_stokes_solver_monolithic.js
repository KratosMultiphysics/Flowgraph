import { FluidSolver } from "/js/nodes/solvers/fluid_dynamics/fluid_solver.js";

class NavierStokesSolverMonolithic extends FluidSolver {
    constructor() {
        super();

        // set inputs
        this.addInput("Modelpart settings", "model_import_settings");    // 0
        this.addInput("Materials settings", "material_import_settings"); // 1
        this.addInput("Modelpart name", "string");                       // 2
        this.addInput("Volume submodelpart", "string");                  // 3
        this.addInput("Skin submodelparts", "array");                    // 4
        this.addInput("NonSkin submodelparts", "array");                 // 5
        this.addInput("Linear solver", "linear_solver_settings");        // 6
        this.addInput("Time stepping", "time");                          // 7
        this.addInput("Formulation", "formulation");                     // 8

        // set outputs
        this.addOutput("Solver", "solver_settings,fluid_solver_settings");

        // properties
        this.properties = {
            "solver_type": "monolithic",
            "domain_size": 2,
            "echo_level": 0,
            "buffer_size": 3,
            "compute_reactions": false,
            "reform_dofs_at_each_step": false,
            "move_mesh_flag": false,
            "maximum_iterations": 10,
            "relative_velocity_tolerance": 1.0e-3,
            "absolute_velocity_tolerance": 1.0e-5,
            "relative_pressure_tolerance": 1.0e-3,
            "absolute_pressure_tolerance": 1.0e-5,
            "time_scheme": "bdf2",
            "alpha": -0.3,
            "turbulence_model": "none",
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
            "linear_solver_settings": {},
            "time_stepping": {
                "automatic_time_step": false,
                "time_step": 0.1
            },
            "formulation": {
                "element_type": "qsvms",
                "use_orthogonal_subscales": false,
                "dynamic_tau": 1.0
            }
        };

        this.domain_size = this.addWidget("combo", "Domain size", this.properties["domain_size"], { property: "domain_size", values: [2, 3] });
        this.echo_level = this.addWidget("combo", "Echo level", this.properties["echo_level"], { property: "echo_level", values: [0, 1, 2, 3] });
        this.buffer_size = this.addWidget("number", "Buffer size", this.properties["buffer_size"], { property: "buffer_size", min: 2, max: 10, step: 1, precision: 0 });
        this.time_scheme = this.addWidget("combo", "Time scheme", this.properties["time_scheme"], { property: "time_scheme", values: ["bdf2", "bossak"] });
        this.turbulence_model = this.addWidget("combo", "Turbulence", this.properties["turbulence_model"], { property: "turbulence_model", values: ["none", "Spalart-Allmaras", "k-omega SST", "Smagorinsky"] });
        this.compute_reactions = this.addWidget("toggle", "Compute reactions", this.properties["compute_reactions"], { property: "compute_reactions" });
        this.reform_dofs_at_each_step = this.addWidget("toggle", "Reform DOFs/step", this.properties["reform_dofs_at_each_step"], { property: "reform_dofs_at_each_step" });
        this.maximum_iterations = this.addWidget("number", "Maximum iterations", this.properties["maximum_iterations"], { property: "maximum_iterations", min: 1, max: 200, step: 1, precision: 0 });
        this.relative_velocity_tolerance = this.addWidget("number", "Velocity rel. tol.", this.properties["relative_velocity_tolerance"], { property: "relative_velocity_tolerance", precision: 6 });
        this.absolute_velocity_tolerance = this.addWidget("number", "Velocity abs. tol.", this.properties["absolute_velocity_tolerance"], { property: "absolute_velocity_tolerance", precision: 6 });
        this.relative_pressure_tolerance = this.addWidget("number", "Pressure rel. tol.", this.properties["relative_pressure_tolerance"], { property: "relative_pressure_tolerance", precision: 6 });
        this.absolute_pressure_tolerance = this.addWidget("number", "Pressure abs. tol.", this.properties["absolute_pressure_tolerance"], { property: "absolute_pressure_tolerance", precision: 6 });

        this.serialize_widgets = true;
        this.size = this.computeSize();
    }

    onExecute() {
        this._value = Object.assign({}, this.properties);
        this._value["domain_size"] = parseInt(this.domain_size.value, 10);
        this._value["echo_level"] = parseInt(this.echo_level.value, 10);
        this._value["buffer_size"] = Math.round(this.buffer_size.value);
        this._value["maximum_iterations"] = Math.round(this.maximum_iterations.value);

        if (this.getInputData(0) !== undefined) this._value["model_import_settings"] = this.getInputData(0);
        if (this.getInputData(1) !== undefined) this._value["material_import_settings"] = this.getInputData(1);
        if (this.getInputData(2) !== undefined) this._value["model_part_name"] = this.getInputData(2);
        if (this.getInputData(3) !== undefined) this._value["volume_model_part_name"] = this.getInputData(3);
        if (this.getInputData(4) !== undefined) this._value["skin_parts"] = this.getInputData(4);
        if (this.getInputData(5) !== undefined) this._value["no_skin_parts"] = this.getInputData(5);
        if (this.getInputData(6) !== undefined) this._value["linear_solver_settings"] = this.getInputData(6);
        if (this.getInputData(7) !== undefined) this._value["time_stepping"] = this.getInputData(7);
        if (this.getInputData(8) !== undefined) {
            const form = this.getInputData(8);
            if (form.type) this._value["solver_type"] = form.type;
            this._value["formulation"] = form.formulation || form;
        }

        if (this._value["time_scheme"] !== "bossak") {
            delete this._value["alpha"];
        }
        if (this._value["turbulence_model"] === "none") {
            delete this._value["turbulence_model"];
        }

        this.setOutputData(0, this._value);
    }
}

NavierStokesSolverMonolithic.title = "Navier-Stokes monolithic solver";
NavierStokesSolverMonolithic.desc = "Incompressible Navier-Stokes monolithic solver (Kratos 10.4).";

LiteGraph.registerNodeType("Solvers/Fluid dynamics/NavierStokesSolverMonolithic", NavierStokesSolverMonolithic);
