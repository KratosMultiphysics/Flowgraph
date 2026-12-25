import { Solver } from "/js/nodes/solvers/base/solver.js";

class PotentialFlowSolver extends Solver {
    constructor() {
        super();

        this.addInput("Modelpart Name", "string");                        // 0
        this.addInput("Modelpart Settings", "model_import_settings");     // 1
        this.addInput("Material Settings", "material_import_settings");   // 2
        this.addInput("Volume submodelpart", "string");                   // 3
        this.addInput("Skin submodelparts", "array");                     // 4
        this.addInput("NonSkin submodelparts", "array");                  // 5
        this.addInput("Linear solver", "linear_solver_settings");         // 6

        this.addOutput("Solver", "solver_settings,fluid_solver_settings");

        this.properties = {
            "model_part_name": "FluidModelPart",
            "domain_size": 2,
            "solver_type": "potential_flow",
            "model_import_settings": {
                "input_type": "mdpa",
                "input_filename": "FluidModelPart"
            },
            "material_import_settings": {
                "materials_filename": "FluidMaterials.json"
            },
            "formulation": {
                "element_type": "compressible"
            },
            "maximum_iterations": 50,
            "echo_level": 0,
            "volume_model_part_name": "FluidParts_Fluid",
            "skin_parts": [],
            "no_skin_parts": [],
            "reform_dofs_at_each_step": false,
            "linear_solver_settings": {}
        };

        this.domain_size = this.addWidget("combo", "Domain size", this.properties["domain_size"], { property: "domain_size", values: [2, 3] });
        this.element_type = this.addWidget("combo", "Element type", "compressible", function () {}, { values: ["compressible", "incompressible", "embedded_compressible"] });
        this.echo_level = this.addWidget("combo", "Echo level", this.properties["echo_level"], { property: "echo_level", values: [0, 1, 2, 3] });
        this.max_iterat = this.addWidget("number", "Maximum iterations", this.properties["maximum_iterations"], { property: "maximum_iterations", min: 1, max: 500, step: 1, precision: 0 });
        this.reform_dofs = this.addWidget("toggle", "Reform DOFs/step", this.properties["reform_dofs_at_each_step"], { property: "reform_dofs_at_each_step" });

        this.serialize_widgets = true;
        this.size = this.computeSize();
    }

    onExecute() {
        this._value = Object.assign({}, this.properties);
        this._value["domain_size"] = parseInt(this.domain_size.value, 10);
        this._value["echo_level"] = parseInt(this.echo_level.value, 10);
        this._value["maximum_iterations"] = Math.round(this.max_iterat.value);
        this._value["formulation"] = { "element_type": this.element_type.value };

        if (this.getInputData(0) !== undefined) this._value["model_part_name"] = this.getInputData(0);
        if (this.getInputData(1) !== undefined) this._value["model_import_settings"] = this.getInputData(1);
        if (this.getInputData(2) !== undefined) this._value["material_import_settings"] = this.getInputData(2);
        if (this.getInputData(3) !== undefined) this._value["volume_model_part_name"] = this.getInputData(3);
        if (this.getInputData(4) !== undefined) this._value["skin_parts"] = this.getInputData(4);
        if (this.getInputData(5) !== undefined) this._value["no_skin_parts"] = this.getInputData(5);
        if (this.getInputData(6) !== undefined) this._value["linear_solver_settings"] = this.getInputData(6);

        this.setOutputData(0, this._value);
    }
}

PotentialFlowSolver.title = "Potential flow solver";
PotentialFlowSolver.desc = "Kratos 10.4 CompressiblePotentialFlowApplication solver.";

LiteGraph.registerNodeType("Solvers/Potential flow/PotentialFlowSolver", PotentialFlowSolver);
