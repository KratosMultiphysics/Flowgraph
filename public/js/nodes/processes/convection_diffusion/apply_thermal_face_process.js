import { Process } from "/js/nodes/processes/base/process.js";

class ApplyThermalFaceProcess extends Process {
    constructor() {
        super();

        this.addInput("model_part","string");
        this.addOutput("Process","process_list");

        this.properties = {
            "model_part_name": "",
            "ambient_temperature": 273.15,
            "add_ambient_radiation": false,
            "emissivity": 0.0,
            "add_ambient_convection": false,
            "convection_coefficient": 0.0,
            "interval": [0.0, "End"]
        };

        this.addWidget("number", "Ambient Temp.", this.properties["ambient_temperature"], { property: "ambient_temperature", step: 1 });
        this.addWidget("toggle", "Radiation", this.properties["add_ambient_radiation"], { property: "add_ambient_radiation" });
        this.addWidget("number", "Emissivity", this.properties["emissivity"], { property: "emissivity", min: 0, max: 1, step: 0.05 });
        this.addWidget("toggle", "Convection", this.properties["add_ambient_convection"], { property: "add_ambient_convection" });
        this.addWidget("number", "Convection Coeff.", this.properties["convection_coefficient"], { property: "convection_coefficient", min: 0, step: 1 });

        this.serialize_widgets = true;
        this.size = this.computeSize();
    }

    onExecute = function() {
        if (this.isEnabled && !this.isEnabled()) {
            this.setOutputData(0, []);
            return;
        }
        let params = Object.assign({}, this.properties);
        const mp = this.getInputData(0);
        if (mp !== undefined) {
            params["model_part_name"] = mp;
        }
        let output = {
            "python_module": "apply_thermal_face_process",
            "kratos_module": "KratosMultiphysics.ConvectionDiffusionApplication",
            "process_name": "ApplyThermalFaceProcess",
            "Parameters": params
        };

        this.setOutputData(0, [output]);
    };
}

ApplyThermalFaceProcess.title = "Thermal face process";
ApplyThermalFaceProcess.desc = "Define a thermal face.";

LiteGraph.registerNodeType("Processes/ApplyThermalFaceProcess", ApplyThermalFaceProcess);

console.log("ApplyThermalFaceProcess created"); //helps to debug
