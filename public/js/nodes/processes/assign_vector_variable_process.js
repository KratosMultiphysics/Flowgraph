import { Process } from "/js/nodes/processes/base/process.js";

class AssignVectorVariableProcess extends Process {
    constructor() {
        super();

        this.addInput("model_part", "string");
        this.addInput("value", "array");
        this.addOutput("Process", "process_list");

        this.properties = {
            "model_part_name": "",
            "variable_name": "",
            "value": [0.0, 0.0, 0.0],
            "interval": [0.0, "End"],
            "constrained": [true, true, true],
            "local_axes": {}
        };

        this.addEnabledWidget();
        this.variable_name = this.addWidget("string", "Variable", this.properties["variable_name"], { property: "variable_name" });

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
        const val = this.getInputData(1);
        if (val !== undefined) params["value"] = val;
        params["variable_name"] = this.variable_name.value;

        this.setOutputData(0, [{
            "python_module": "assign_vector_variable_process",
            "kratos_module": "KratosMultiphysics",
            "process_name": "AssignVectorVariableProcess",
            "Parameters": params
        }]);
    }
}

AssignVectorVariableProcess.title = "Assign vector variable";
AssignVectorVariableProcess.desc = "Sets a given vector for a certain variable to all the nodes of a submodelpart";

LiteGraph.registerNodeType("Processes/AssignVectorVariableProcess", AssignVectorVariableProcess);
