import { Process } from "/js/nodes/processes/base/process.js";

class AssignVectorVariableToConditionsProcess extends Process {
    constructor() {
        super();

        this.addInput("model_part", "string");
        this.addInput("value", "array");
        this.addInput("entities", "array");
        this.addOutput("Process", "process_list");

        this.properties = {
            "model_part_name": "",
            "variable_name": "",
            "value": [0.0, 0.0, 0.0],
            "interval": [0.0, "End"],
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
        const entities = this.getInputData(2);
        if (entities !== undefined) params["entities"] = entities;
        params["variable_name"] = this.variable_name.value;

        this.setOutputData(0, [{
            "python_module": "assign_vector_variable_to_conditions_process",
            "kratos_module": "KratosMultiphysics",
            "process_name": "AssignVectorVariableToConditionsProcess",
            "Parameters": params
        }]);
    }
}

AssignVectorVariableToConditionsProcess.title = "Assign vector variable to conditions";
AssignVectorVariableToConditionsProcess.desc = "Sets a given vector to the conditions belonging to a certain submodelpart";

LiteGraph.registerNodeType("Processes/AssignVectorVariableToConditionsProcess", AssignVectorVariableToConditionsProcess);
