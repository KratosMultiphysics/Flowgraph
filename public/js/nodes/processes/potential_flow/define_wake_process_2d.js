import { Process } from "/js/nodes/processes/base/process.js";

class DefineWakeProcess2D extends Process {
    constructor() {
        super();

        this.addInput("model_part", "string");
        this.addOutput("Process", "process_list");

        this.properties = {
            "model_part_name": "",
            "epsilon": 1e-9,
            "echo_level": 0
        };

        this.addEnabledWidget();
        this.epsilon = this.addWidget("string", "Epsilon", String(this.properties["epsilon"]), { property: "epsilon" });
        this.echo_level = this.addWidget("combo", "Echo level", this.properties["echo_level"], {
            property: "echo_level",
            values: [0, 1, 2, 3]
        });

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
        params["epsilon"] = parseFloat(this.epsilon.value);
        params["echo_level"] = parseInt(this.echo_level.value, 10);

        this.setOutputData(0, [{
            "python_module": "define_wake_process_2d",
            "kratos_module": "KratosMultiphysics.CompressiblePotentialFlowApplication",
            "process_name": "DefineWakeProcess2D",
            "Parameters": params
        }]);
    }
}

DefineWakeProcess2D.title = "Define wake process (2D)";
DefineWakeProcess2D.desc = "Defines the wake in 2D.";

LiteGraph.registerNodeType("Processes/Potential flow/DefineWakeProcess2D", DefineWakeProcess2D);
