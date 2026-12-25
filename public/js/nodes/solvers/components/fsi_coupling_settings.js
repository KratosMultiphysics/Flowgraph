class FSICouplingSettings {
    constructor() {
        this.properties = {
            "coupling_scheme": "dirichlet_neumann",
            "coupling_strategy": "implicit",
            "coupling_type": "strong",
            "max_iteration": 25,
            "relative_tolerance": 1.0e-5,
            "absolute_tolerance": 1.0e-7,
            "accelerator_type": "aitken",
            "relaxation_factor": 0.5,
            "mapper_type": "nearest_neighbor"
        };

        this.addWidget("combo", "Scheme", this.properties["coupling_scheme"], { property: "coupling_scheme", values: ["dirichlet_neumann", "robin_neumann"] });
        this.addWidget("combo", "Coupling", this.properties["coupling_type"], { property: "coupling_type", values: ["strong", "weak"] });
        this.addWidget("combo", "Accelerator", this.properties["accelerator_type"], { property: "accelerator_type", values: ["aitken", "mvqn", "iqnils", "constant"] });
        this.addWidget("number", "Relaxation", this.properties["relaxation_factor"], { property: "relaxation_factor", min: 0.01, max: 1.0, step: 0.05 });
        this.addWidget("number", "Max iterations", this.properties["max_iteration"], { property: "max_iteration", min: 1, max: 200, step: 1, precision: 0 });
        this.addWidget("combo", "Mapper", this.properties["mapper_type"], { property: "mapper_type", values: ["nearest_neighbor", "nearest_element", "barycentric", "mortar"] });

        this.addOutput("Coupling", "fsi_coupling_settings");
        this.serialize_widgets = true;
        this.size = this.computeSize();
    }

    onExecute() {
        this.setOutputData(0, {
            "coupling_scheme": this.properties["coupling_scheme"],
            "coupling_strategy": this.properties["coupling_strategy"],
            "coupling_type": this.properties["coupling_type"],
            "max_iteration": Math.round(this.properties["max_iteration"]),
            "relative_tolerance": this.properties["relative_tolerance"],
            "absolute_tolerance": this.properties["absolute_tolerance"],
            "convergence_accelerator": {
                "solver_type": this.properties["accelerator_type"],
                "w_0": this.properties["relaxation_factor"]
            },
            "mapper_settings": {
                "mapper_type": this.properties["mapper_type"]
            }
        });
    }
}

FSICouplingSettings.title = "FSI coupling settings";
FSICouplingSettings.desc = "Configure FSI partitioned coupling scheme, convergence accelerator, and interface mapper.";
LiteGraph.registerNodeType("Solvers/Components/FSICouplingSettings", FSICouplingSettings);
