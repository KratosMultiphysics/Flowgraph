class FormulationFractionalStep {
    constructor() {
        this.properties = {
            "use_orthogonal_subscales": false,
            "dynamic_tau": 1.0
        };

        this.use_orthogonal_subscales = this.addWidget("toggle", "Orthogonal subscales", this.properties["use_orthogonal_subscales"], {
            property: "use_orthogonal_subscales"
        });
        this.dynamic_tau = this.addWidget("number", "Dynamic tau", this.properties["dynamic_tau"], {
            property: "dynamic_tau", min: 0.0, max: 1.0, step: 0.1
        });

        this.addOutput("Formulation", "formulation");
        this.serialize_widgets = true;
        this.size = this.computeSize();
    }

    onExecute() {
        this.setOutputData(0, {
            "type": "fractional_step",
            "formulation": {
                "use_orthogonal_subscales": Boolean(this.use_orthogonal_subscales.value),
                "dynamic_tau": this.dynamic_tau.value
            }
        });
    }
}

FormulationFractionalStep.title = "Fractional step formulation";
FormulationFractionalStep.desc = "Kratos 10.4 fluid fractional step stabilization settings.";

LiteGraph.registerNodeType("Solvers/Formulations/FractionalStep", FormulationFractionalStep);
