import { Process } from "/js/nodes/processes/base/process.js";

class AssignFlagProcess extends Process {
    constructor() {
        super();

        this.addInput("model_part", "string");
        this.addInput("entities", "array");
        this.addOutput("Process", "process_list");

        this.properties = {
            "model_part_name": "",
            "flag_name": "SLIP",
            "value": true,
            "entities": ["nodes"]
        };

        this.addEnabledWidget();
        this.flag_name = this.addWidget("string", "Flag", this.properties["flag_name"], { property: "flag_name" });
        this.boolean_value = this.addWidget("toggle", "Value", this.properties["value"], { property: "value" });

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
        params["flag_name"] = this.flag_name.value;
        params["value"] = Boolean(this.boolean_value.value);

        this.setOutputData(0, [{
            "python_module": "assign_flag_process",
            "kratos_module": "KratosMultiphysics",
            "process_name": "AssignFlagProcess",
            "Parameters": params
        }]);
    }
}

AssignFlagProcess.title = "Assign flag value";
AssignFlagProcess.desc = "Sets a given value for a certain flag in all the given entities of a submodelpart";

LiteGraph.registerNodeType("Processes/AssignFlagProcess", AssignFlagProcess);
