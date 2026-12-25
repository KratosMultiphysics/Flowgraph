import { Process } from "/js/nodes/processes/base/process.js";

class ApplyWallLawProcess extends Process {
    constructor() {
        super();

        this.addInput("model_part", "string");
        this.addOutput("Process", "process_list");

        this.properties = {
            "model_part_name": "",
            "wall_model_name": "navier_slip",
            "calculate_normals_at_each_step": false
        };

        this.addEnabledWidget();
        this.wall_model_name = this.addWidget("string", "Wall model", this.properties["wall_model_name"], { property: "wall_model_name" });

        this.serialize_widgets = true;
        this.size = this.computeSize();
    }

    onExecute() {
        if (!this.isEnabled()) {
            this.setOutputData(0, []);
            return;
        }
        const params = Object.assign({}, this.properties);
        const mp = this.getInputData(0);
        if (mp !== undefined) params["model_part_name"] = mp;
        params["wall_model_name"] = this.wall_model_name.value;

        this.setOutputData(0, [{
            "python_module": "apply_wall_law_process",
            "kratos_module": "KratosMultiphysics.FluidDynamicsApplication",
            "process_name": "ApplyWallLawProcess",
            "Parameters": params
        }]);
    }
}

ApplyWallLawProcess.title = "Apply wall law process";
ApplyWallLawProcess.desc = "Node to specify a wall law boundary process.";

LiteGraph.registerNodeType("Processes/Fluid dynamics/ApplyWallLawProcess", ApplyWallLawProcess);
