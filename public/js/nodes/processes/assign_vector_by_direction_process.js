import { Process } from "/js/nodes/processes/base/process.js";

class AssignVectorByDirectionProcess extends Process {
    constructor() {
        super();

        this.addInput("model_part", "string");
        this.addInput("direction", "array");
        this.addOutput("Process", "process_list");

        this.properties = {
            "model_part_name": "",
            "variable_name": "",
            "modulus": 0.0,
            "direction": [0.0, -1.0, 0.0],
            "interval": [0.0, "End"],
            "constrained": true,
            "local_axes": {}
        };

        this.addEnabledWidget();
        this.variable_name = this.addWidget("string", "Variable", this.properties["variable_name"], { property: "variable_name" });
        this.modulus = this.addWidget("number", "Modulus", this.properties["modulus"], { property: "modulus", step: 0.01 });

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
        const dir = this.getInputData(1);
        if (dir !== undefined) params["direction"] = dir;
        params["modulus"] = this.modulus.value;
        params["variable_name"] = this.variable_name.value;

        this.setOutputData(0, [{
            "python_module": "assign_vector_by_direction_process",
            "kratos_module": "KratosMultiphysics",
            "process_name": "AssignVectorByDirectionProcess",
            "Parameters": params
        }]);
    }
}

AssignVectorByDirectionProcess.title = "Assign vector by direction";
AssignVectorByDirectionProcess.desc = "Sets a variable a certain scalar value in a given direction, for all the nodes belonging to a submodelpart.";

LiteGraph.registerNodeType("Processes/AssignVectorByDirectionProcess", AssignVectorByDirectionProcess);
