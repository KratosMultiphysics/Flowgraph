import { Process } from "/js/nodes/processes/base/process.js";

class ApplyInletProcess extends Process {
    constructor() {
        super();

        this.addInput("model_part", "string");
        this.addOutput("Process", "process_list");

        this.properties = {
            "model_part_name": "",
            "variable_name": "VELOCITY",
            "modulus": "1.0",
            "direction": "automatic_inwards_normal",
            "interval": [0.0, "End"]
        };

        this.addEnabledWidget();
        this.variable_name = this.addWidget("string", "Variable", this.properties["variable_name"], { property: "variable_name" });
        this.modulus = this.addWidget("string", "Modulus", this.properties["modulus"], { property: "modulus" });
        this.direction = this.addWidget("string", "Direction", this.properties["direction"], { property: "direction" });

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
        const rawMod = this.modulus.value;
        params["modulus"] = (typeof rawMod === "string" && rawMod.trim() !== "" && !isNaN(Number(rawMod))) ? Number(rawMod) : rawMod;
        params["direction"] = this.direction.value;

        this.setOutputData(0, [{
            "python_module": "apply_inlet_process",
            "kratos_module": "KratosMultiphysics.FluidDynamicsApplication",
            "process_name": "ApplyInletProcess",
            "Parameters": params
        }]);
    }
}

ApplyInletProcess.title = "Apply inlet process";
ApplyInletProcess.doc_ref = "https://kratosmultiphysics.github.io/Kratos/pages/Kratos/Processes/General/AnalysisStage.html";
ApplyInletProcess.desc = "Define fluid inlet velocity boundary condition.";
ApplyInletProcess.doc = `<span class='glyph-solid'>&#xf02d</span> <a href="${ApplyInletProcess.doc_ref}">Apply Inlet Process</a>`;

LiteGraph.registerNodeType("Processes/Fluid dynamics/ApplyInletProcess", ApplyInletProcess);
