import { Solver } from "/js/nodes/solvers/base/solver.js";

class StructuralMechanicsSolver extends Solver {
    constructor() {
        super();

        this.addInput("Modelpart settings", "model_import_settings");   // 0
        this.addInput("Material settings", "material_import_settings"); // 1
        this.addInput("Modelpart name", "string");                      // 2
        this.addInput("Linear solver", "linear_solver_settings");       // 3
        this.addInput("Time stepping", "time");                         // 4
        this.addInput("Contact settings", "contact_settings");          // 5

        this.addOutput("solver_settings", "solver_settings,structure_solver_settings");

        this.properties = {
            "solver_type": "static",
            "model_part_name": "Structure",
            "computing_sub_model_part_name": "",
            "domain_size": 3,
            "echo_level": 0,
            "buffer_size": 2,
            "analysis_type": "non_linear",
            "time_integration_method": "implicit",
            "scheme_type": "static",
            "model_import_settings": {
                "input_type": "mdpa",
                "input_filename": "Structure"
            },
            "material_import_settings": {
                "materials_filename": "StructuralMaterials.json"
            },
            "time_stepping": {
                "time_step": 1.0
            },
            "convergence_criterion": "residual_criterion",
            "displacement_relative_tolerance": 1.0e-4,
            "displacement_absolute_tolerance": 1.0e-9,
            "residual_relative_tolerance": 1.0e-4,
            "residual_absolute_tolerance": 1.0e-9,
            "max_iteration": 10,
            "solving_strategy_type": "newton_raphson",
            "builder_and_solver_type": "block",
            "rotation_dofs": false,
            "volumetric_strain_dofs": false,
            "strain_dofs": false,
            "pressure_dofs": false,
            "displacement_control": false,
            "compute_reactions": true,
            "move_mesh_flag": true,
            "reform_dofs_at_each_step": false,
            "multi_point_constraints_used": true,
            "rayleigh_alpha": 0.0,
            "rayleigh_beta": 0.0,
            "linear_solver_settings": {}
        };

        this.solver_type = this.addWidget("combo", "Solver Type", this.properties["solver_type"], {
            property: "solver_type",
            values: ["static", "dynamic", "eigen_value", "harmonic_analysis", "prebuckling", "formfinding"]
        });
        this.analysis_type = this.addWidget("combo", "Analysis Type", this.properties["analysis_type"], {
            property: "analysis_type",
            values: ["linear", "non_linear"]
        });
        this.domain_size = this.addWidget("combo", "Domain Size", this.properties["domain_size"], {
            property: "domain_size",
            values: [2, 3]
        });
        this.time_integration_method = this.addWidget("combo", "Time Integration", this.properties["time_integration_method"], {
            property: "time_integration_method",
            values: ["implicit", "explicit"]
        });
        this.scheme_type = this.addWidget("combo", "Scheme Type", this.properties["scheme_type"], {
            property: "scheme_type",
            values: ["static", "bossak", "newmark", "bdf", "backward_euler", "central_differences"]
        });
        this.solving_strategy_type = this.addWidget("combo", "Strategy", this.properties["solving_strategy_type"], {
            property: "solving_strategy_type",
            values: ["newton_raphson", "line_search", "arc_length", "linear"]
        });
        this.builder_and_solver_type = this.addWidget("combo", "Builder & Solver", this.properties["builder_and_solver_type"], {
            property: "builder_and_solver_type",
            values: ["block", "elimination"]
        });
        this.convergence_criterion = this.addWidget("combo", "Convergence", this.properties["convergence_criterion"], {
            property: "convergence_criterion",
            values: ["residual_criterion", "displacement_criterion", "and_criterion", "or_criterion"]
        });
        this.max_iteration = this.addWidget("number", "Max Iterations", this.properties["max_iteration"], {
            property: "max_iteration", min: 1, max: 500, step: 1, precision: 0
        });
        this.buffer_size = this.addWidget("number", "Buffer Size", this.properties["buffer_size"], {
            property: "buffer_size", min: 1, max: 10, step: 1, precision: 0
        });
        this.rotation_dofs = this.addWidget("toggle", "Rotation DOFs", this.properties["rotation_dofs"], { property: "rotation_dofs" });
        this.compute_reactions = this.addWidget("toggle", "Compute Reactions", this.properties["compute_reactions"], { property: "compute_reactions" });
        this.move_mesh_flag = this.addWidget("toggle", "Move Mesh", this.properties["move_mesh_flag"], { property: "move_mesh_flag" });
        this.echo_level = this.addWidget("combo", "Echo Level", this.properties["echo_level"], {
            property: "echo_level", values: [0, 1, 2, 3]
        });

        this.serialize_widgets = true;
        this.size = this.computeSize();
        this.crop_title = 5;
    }

    onExecute() {
        const solverType = this.solver_type.value;
        const out = {
            "solver_type": solverType,
            "model_part_name": this.getInputData(2) !== undefined ? this.getInputData(2) : this.properties["model_part_name"],
            "domain_size": parseInt(this.domain_size.value, 10),
            "echo_level": parseInt(this.echo_level.value, 10),
            "buffer_size": Math.round(this.buffer_size.value),
            "analysis_type": this.analysis_type.value,
            "model_import_settings": this.getInputData(0) !== undefined ? this.getInputData(0) : Object.assign({}, this.properties["model_import_settings"]),
            "material_import_settings": this.getInputData(1) !== undefined ? this.getInputData(1) : Object.assign({}, this.properties["material_import_settings"]),
            "time_stepping": this.getInputData(4) !== undefined ? this.getInputData(4) : Object.assign({}, this.properties["time_stepping"]),
            "convergence_criterion": this.convergence_criterion.value,
            "displacement_relative_tolerance": this.properties["displacement_relative_tolerance"],
            "displacement_absolute_tolerance": this.properties["displacement_absolute_tolerance"],
            "residual_relative_tolerance": this.properties["residual_relative_tolerance"],
            "residual_absolute_tolerance": this.properties["residual_absolute_tolerance"],
            "max_iteration": Math.round(this.max_iteration.value),
            "solving_strategy_settings": {
                "type": this.solving_strategy_type.value,
                "advanced_settings": {}
            },
            "builder_and_solver_settings": {
                "type": this.builder_and_solver_type.value,
                "advanced_settings": {}
            },
            "rotation_dofs": Boolean(this.rotation_dofs.value),
            "volumetric_strain_dofs": Boolean(this.properties["volumetric_strain_dofs"]),
            "strain_dofs": Boolean(this.properties["strain_dofs"]),
            "pressure_dofs": Boolean(this.properties["pressure_dofs"]),
            "displacement_control": Boolean(this.properties["displacement_control"]),
            "compute_reactions": Boolean(this.compute_reactions.value),
            "move_mesh_flag": Boolean(this.move_mesh_flag.value),
            "reform_dofs_at_each_step": Boolean(this.properties["reform_dofs_at_each_step"]),
            "multi_point_constraints_used": Boolean(this.properties["multi_point_constraints_used"]),
            "linear_solver_settings": this.getInputData(3) !== undefined ? this.getInputData(3) : Object.assign({}, this.properties["linear_solver_settings"])
        };

        if (this.properties["computing_sub_model_part_name"]) {
            out["computing_sub_model_part_name"] = this.properties["computing_sub_model_part_name"];
        }
        if (solverType === "dynamic") {
            out["time_integration_method"] = this.time_integration_method.value;
            out["scheme_type"] = this.scheme_type.value === "static" ? "bossak" : this.scheme_type.value;
            if (this.properties["rayleigh_alpha"] || this.properties["rayleigh_beta"]) {
                out["rayleigh_alpha"] = this.properties["rayleigh_alpha"];
                out["rayleigh_beta"] = this.properties["rayleigh_beta"];
            }
        }
        const contactSettings = this.getInputData(5);
        if (contactSettings !== undefined) {
            out["contact_settings"] = contactSettings;
        }

        this._value = out;
        this.setOutputData(0, this._value);
    }
}

StructuralMechanicsSolver.title = "Structural mechanics solver";
StructuralMechanicsSolver.desc = "Kratos 10.4 StructuralMechanicsApplication solver (static, dynamic, eigenvalue, harmonic, prebuckling, formfinding).";

LiteGraph.registerNodeType("Solvers/Structural mechanics/Structural Mechanics Solver", StructuralMechanicsSolver);
