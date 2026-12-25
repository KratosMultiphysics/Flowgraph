import { Process } from "/js/nodes/processes/base/process.js";

class AssignScalarVariableProcess extends Process {
    constructor() {
        super();

        this.addInput("model_part", "string");
        this.addOutput("Process", "process_list");

        this.properties = {
            "model_part_name": "",
            "variable_name": "",
            "value": 0.0,
            "interval": [0.0, "End"],
            "constrained": true,
            "local_axes": {}
        };

        this.addEnabledWidget();
        this.variable_name = this.addWidget("string", "Variable", this.properties["variable_name"], { property: "variable_name" });
        this.value = this.addWidget("number", "Value", this.properties["value"], { property: "value", step: 0.01 });
        this.scalar_value = this.value;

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
        params["value"] = this.value.value;
        params["variable_name"] = this.variable_name.value;

        this.setOutputData(0, [{
            "python_module": "assign_scalar_variable_process",
            "kratos_module": "KratosMultiphysics",
            "process_name": "AssignScalarVariableProcess",
            "Parameters": params
        }]);
    }
}

AssignScalarVariableProcess.title = "Assign scalar variable";
AssignScalarVariableProcess.desc = "Sets a given scalar value for a certain variable in all the nodes of a submodelpart";

LiteGraph.registerNodeType("Processes/AssignScalarVariableProcess", AssignScalarVariableProcess);
