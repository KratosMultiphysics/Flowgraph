class ContactSettings {
    constructor() {
        this.properties = {
            "mortar_type": "ALMContactFrictionless",
            "ensure_contact": false,
            "silent_strategy": false,
            "simplified_semi_smooth_newton": false,
            "rescale_linear_solver": false
        };

        this.mortar_type = this.addWidget("combo", "Mortar Type", this.properties["mortar_type"], {
            property: "mortar_type",
            values: [
                "ALMContactFrictionless",
                "ALMContactFrictional",
                "PenaltyContactFrictionless",
                "PenaltyContactFrictional",
                "ComponentsMeshTying",
                "ScalarMeshTying"
            ]
        });
        this.ensure_contact = this.addWidget("toggle", "Ensure contact", this.properties["ensure_contact"], { property: "ensure_contact" });
        this.simplified_semi_smooth_newton = this.addWidget("toggle", "Simplified SSN", this.properties["simplified_semi_smooth_newton"], { property: "simplified_semi_smooth_newton" });

        this.addOutput("Contact Settings", "contact_settings");
        this.serialize_widgets = true;
        this.size = this.computeSize();
    }

    onExecute() {
        this.setOutputData(0, Object.assign({}, this.properties));
    }
}

ContactSettings.title = "Contact settings";
ContactSettings.desc = "Kratos ContactStructuralMechanicsApplication solver contact_settings (mortar_type).";
LiteGraph.registerNodeType("Solvers/Components/ContactSettings", ContactSettings);
