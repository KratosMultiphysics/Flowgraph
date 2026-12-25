import { Process } from "/js/nodes/processes/base/process.js";

class ApplySlipProcess extends Process {
    constructor() {
        super();

        this.addInput("model_part", "string");
        this.addOutput("Process", "process_list");
        this.properties = {
            "model_part_name": "",
            "avoid_recomputing_normals": false,
            "slip_tangential_correction": true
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
            "python_module": "apply_slip_process",
            "kratos_module": "KratosMultiphysics.FluidDynamicsApplication",
            "process_name": "ApplySlipProcess",
            "Parameters": params
        }]);
    }
}

ApplySlipProcess.title = "Apply slip process";
ApplySlipProcess.desc = "Node to specify a slip boundary process.";

LiteGraph.registerNodeType("Processes/Fluid dynamics/ApplySlipProcess", ApplySlipProcess);
