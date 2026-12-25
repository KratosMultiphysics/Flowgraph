import { Process } from "/js/nodes/processes/base/process.js";

class ApplyNoSlipProcess extends Process {
    constructor() {
        super();

        this.addInput("model_part", "string");
        this.addOutput("Process", "process_list");
        this.properties = {
            "model_part_name": "",
            "variable_name": "VELOCITY",
            "interval": [0.0, "End"],
            "value": [0.0, 0.0, 0.0],
            "constrained": [true, true, true]
        };

        this.addEnabledWidget();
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

        this.setOutputData(0, [{
            "python_module": "apply_noslip_process",
            "kratos_module": "KratosMultiphysics.FluidDynamicsApplication",
            "process_name": "ApplyNoSlipProcess",
            "Parameters": params
        }]);
    }
}

ApplyNoSlipProcess.title = "Apply no-slip process";
ApplyNoSlipProcess.desc = "Process to specify a no-slip boundary condition.";

LiteGraph.registerNodeType("Processes/Fluid dynamics/ApplyNo-SlipProcess", ApplyNoSlipProcess);
