class FormulationMonolithic {
    constructor() {
        this.properties = {
            "element_type": "qsvms",
            "use_orthogonal_subscales": false,
            "dynamic_tau": 1.0,
            "time_integrated": false,
            "fic_beta": 0.8,
            "sound_velocity": 1.0e12
        };

        this.element_type = this.addWidget("combo", "Element type", this.properties["element_type"], {
            property: "element_type",
            values: ["qsvms", "dvms", "fic", "vms", "weakly_compressible", "axisymmetric", "p2p1"]
        });
        this.use_orthogonal_subscales = this.addWidget("toggle", "Orthogonal subscales", this.properties["use_orthogonal_subscales"], {
            property: "use_orthogonal_subscales"
        });
        this.dynamic_tau = this.addWidget("number", "Dynamic tau", this.properties["dynamic_tau"], {
            property: "dynamic_tau", min: 0.0, max: 1.0, step: 0.1
        });
        this.time_integrated = this.addWidget("toggle", "Time integrated", this.properties["time_integrated"], {
            property: "time_integrated"
        });
        this.fic_beta = this.addWidget("number", "FIC beta", this.properties["fic_beta"], {
            property: "fic_beta", min: 0.0, max: 2.0, step: 0.1
        });
        this.sound_velocity = this.addWidget("number", "Sound velocity", this.properties["sound_velocity"], {
            property: "sound_velocity", min: 0.0
        });

        this.addOutput("Formulation", "formulation");
        this.serialize_widgets = true;
        this.size = this.computeSize();
    }

    onExecute() {
        const et = this.element_type.value;
        const formulation = {
            "element_type": et,
            "use_orthogonal_subscales": Boolean(this.use_orthogonal_subscales.value),
            "dynamic_tau": this.dynamic_tau.value
        };
        if (et === "qsvms" && this.time_integrated.value) {
            formulation["time_integrated"] = true;
        }
        if (et === "fic") {
            formulation["fic_beta"] = this.fic_beta.value;
        }
        if (et === "weakly_compressible") {
            formulation["sound_velocity"] = this.sound_velocity.value;
        }
        this.setOutputData(0, {
            "type": "monolithic",
            "formulation": formulation
        });
    }
}

FormulationMonolithic.title = "Monolithic formulation";
FormulationMonolithic.desc = "Kratos 10.4 fluid monolithic formulation (QSVMS, DVMS, FIC, VMS, weakly compressible, axisymmetric, P2-P1).";

LiteGraph.registerNodeType("Solvers/Formulations/Monolithic", FormulationMonolithic);
