import { Process } from "/js/nodes/processes/base/process.js";

class ApplyOutletProcess extends Process {
    constructor() {
        super();

        this.addInput("model_part", "string");
        this.addOutput("Process", "process_list");

        this.properties = {
            "model_part_name": "",
            "variable_name": "PRESSURE",
            "value": 0.0,
            "constrained": true,
            "hydrostatic_outlet": false,
            "h_top": 0.0,
            "interval": [0.0, "End"]
        };

        this.addEnabledWidget();
        this.variable_name = this.addWidget("string", "Variable", this.properties["variable_name"], { property: "variable_name" });
        this.value = this.addWidget("number", "Value", this.properties["value"], { property: "value" });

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
        params["variable_name"] = this.variable_name.value;
        params["value"] = this.value.value;

        this.setOutputData(0, [{
            "python_module": "apply_outlet_process",
            "kratos_module": "KratosMultiphysics.FluidDynamicsApplication",
            "process_name": "ApplyOutletProcess",
            "Parameters": params
        }]);
    }
}

ApplyOutletProcess.title = "Apply outlet process";
ApplyOutletProcess.desc = "Defines the fluid outlet boundary condition.";

LiteGraph.registerNodeType("Processes/Fluid dynamics/ApplyOutletProcess", ApplyOutletProcess);
