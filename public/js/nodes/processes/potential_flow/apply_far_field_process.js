import { Process } from "/js/nodes/processes/base/process.js";

class ApplyFarFieldProcess extends Process {
    constructor() {
        super();

        this.addInput("model_part", "string");
        this.addOutput("Process", "process_list");

        this.properties = {
            "model_part_name": "",
            "angle_of_attack": 0.0,
            "mach_infinity": 0.8,
            "speed_of_sound": 332.0
        };

        this.addEnabledWidget();
        this.angle_of_attack = this.addWidget("number", "Angle of attack", this.properties["angle_of_attack"], { property: "angle_of_attack" });
        this.mach_infinity = this.addWidget("number", "Mach Infinity", this.properties["mach_infinity"], { property: "mach_infinity" });
        this.speed_of_sound = this.addWidget("number", "Sound Speed", this.properties["speed_of_sound"], { property: "speed_of_sound" });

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
        params["angle_of_attack"] = parseFloat(this.angle_of_attack.value);
        params["mach_infinity"] = parseFloat(this.mach_infinity.value);
        params["speed_of_sound"] = parseFloat(this.speed_of_sound.value);

        this.setOutputData(0, [{
            "python_module": "apply_far_field_process",
            "kratos_module": "KratosMultiphysics.CompressiblePotentialFlowApplication",
            "process_name": "FarFieldProcess",
            "Parameters": params
        }]);
    }
}

ApplyFarFieldProcess.title = "Apply far field process";
ApplyFarFieldProcess.desc = "Applies a far field condition to a model part.";

LiteGraph.registerNodeType("Processes/Potential flow/ApplyFarFieldProcess", ApplyFarFieldProcess);
