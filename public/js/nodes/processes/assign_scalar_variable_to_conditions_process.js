import { Process } from "/js/nodes/processes/base/process.js";

class AssignScalarVariableToConditionsProcess extends Process {
    constructor() {
        super();

        this.addInput("model_part", "string");
        this.addInput("entities", "array");
        this.addOutput("Process", "process_list");

        this.properties = {
            "model_part_name": "",
            "variable_name": "",
            "value": 0.0,
            "interval": [0.0, "End"],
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
        const entities = this.getInputData(1);
        if (entities !== undefined) params["entities"] = entities;
        params["value"] = this.value.value;
        params["variable_name"] = this.variable_name.value;

        this.setOutputData(0, [{
            "python_module": "assign_scalar_variable_to_conditions_process",
            "kratos_module": "KratosMultiphysics",
            "process_name": "AssignScalarVariableToConditionsProcess",
            "Parameters": params
        }]);
    }
}

AssignScalarVariableToConditionsProcess.title = "Assign scalar variable to conditions";
AssignScalarVariableToConditionsProcess.desc = "Sets a variable a certain scalar value for all the conditions belonging to a submodelpart.";

LiteGraph.registerNodeType("Processes/AssignScalarVariableToConditionsProcess", AssignScalarVariableToConditionsProcess);
