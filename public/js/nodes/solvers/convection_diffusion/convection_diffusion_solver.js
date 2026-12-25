import { Solver } from "/js/nodes/solvers/base/solver.js";

class ConvectionDiffusionSolver extends Solver {
    constructor() {
        super();

        this.addInput("Modelpart settings", "model_import_settings");    // 0
        this.addInput("Materials settings", "material_import_settings"); // 1
        this.addInput("Modelpart name", "string");                       // 2
        this.addInput("Linear solver", "linear_solver_settings");        // 3
        this.addInput("Time stepping", "time");                          // 4

        this.addOutput("Solver", "solver_settings");

        this.properties = {
            "solver_type": "stationary",
            "analysis_type": "linear",
            "time_integration_method": "implicit",
            "domain_size": 2,
            "echo_level": 0,
            "buffer_size": 2,
            "compute_reactions": false,
            "maximum_iterations": 10,
            "solution_relative_tolerance": 1.0e-4,
            "solution_absolute_tolerance": 1.0e-9,
            "residual_relative_tolerance": 1.0e-4,
            "residual_absolute_tolerance": 1.0e-9,
            "model_import_settings": {
                "input_type": "mdpa",
                "input_filename": "ThermalModelPart"
            },
            "model_part_name": "ThermalModelPart",
            "material_import_settings": {
                "materials_filename": "ThermalMaterials.json"
            },
            "linear_solver_settings": {},
            "time_stepping": {
                "time_step": 1.0
            },
            "convection_diffusion_variables": {
                "density_variable": "DENSITY",
                "diffusion_variable": "CONDUCTIVITY",
                "unknown_variable": "TEMPERATURE",
                "volume_source_variable": "HEAT_FLUX",
                "surface_source_variable": "FACE_HEAT_FLUX",
                "projection_variable": "PROJECTED_SCALAR1",
                "convection_variable": "CONVECTION_VELOCITY",
                "gradient_variable": "TEMPERATURE_GRADIENT",
                "mesh_velocity_variable": "MESH_VELOCITY",
                "transfer_coefficient_variable": "TRANSFER_COEFFICIENT",
                "velocity_variable": "VELOCITY",
                "specific_heat_variable": "SPECIFIC_HEAT",
                "reaction_variable": "REACTION_FLUX",
                "reaction_gradient_variable": "REACTION"
            }
        };

        this.solver_type = this.addWidget("combo", "Solver Type", this.properties["solver_type"], {
            property: "solver_type",
            values: ["stationary", "transient", "explicit", "semi_eulerian"]
        });
        this.analysis_type = this.addWidget("combo", "Analysis Type", this.properties["analysis_type"], {
            property: "analysis_type",
            values: ["linear", "non_linear"]
        });
        this.domain_size = this.addWidget("combo", "Domain Size", this.properties["domain_size"], {
            property: "domain_size",
            values: [2, 3]
        });
        this.echo_level = this.addWidget("combo", "Echo level", this.properties["echo_level"], {
            property: "echo_level",
            values: [0, 1, 2, 3]
        });
        this.buffer_size = this.addWidget("number", "Buffer size", this.properties["buffer_size"], {
            property: "buffer_size", min: 1, max: 10, step: 1, precision: 0
        });
        this.compute_reactions = this.addWidget("toggle", "Compute reactions", this.properties["compute_reactions"], { property: "compute_reactions" });
        this.maximum_iterations = this.addWidget("number", "Max iterations", this.properties["maximum_iterations"], {
            property: "maximum_iterations", min: 1, max: 200, step: 1, precision: 0
        });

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
        if (this.getInputData(3) !== undefined) this._value["linear_solver_settings"] = this.getInputData(3);
        if (this.getInputData(4) !== undefined) this._value["time_stepping"] = this.getInputData(4);

        this.setOutputData(0, this._value);
    }
}

ConvectionDiffusionSolver.title = "Convection-diffusion solver";
ConvectionDiffusionSolver.desc = "Kratos 10.4 ConvectionDiffusionApplication solver (stationary, transient, explicit, semi-eulerian).";

LiteGraph.registerNodeType("Solvers/Convection-diffusion/ConvectionDiffusionSolver", ConvectionDiffusionSolver);
