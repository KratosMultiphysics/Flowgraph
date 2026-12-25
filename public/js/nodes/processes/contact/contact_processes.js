import { Process } from "/js/nodes/processes/base/process.js";

function registerContactProcess(opts) {
    class ContactProcessNode extends Process {
        constructor() {
            super();
            this.addInput("ModelPart", "string");
            this.addInput("Master Part", "string");
            this.addInput("Slave Part", "string");
            this.addOutput("Process", "process_list");

            this.properties = Object.assign({
                "model_part_name": "Structure",
                "contact_model_part": "Structure.Contact",
                "assume_master_slave_master": "Structure.Master",
                "assume_master_slave_slave": "Structure.Slave",
                "contact_type": opts.defaultContactType || "Frictionless",
                "friction_coefficient": 0.0,
                "search_factor": 2.0,
                "active_check_factor": 0.01
            }, opts.properties || {});

            this.addEnabledWidget();
            for (const w of (opts.widgets || [])) {
                this[w.key] = this.addWidget(w.type, w.label, this.properties[w.key], Object.assign({ property: w.key }, w.options || {}));
            }
            this.serialize_widgets = true;
            this.size = this.computeSize();
        }

        onExecute() {
            if (!this.isEnabled()) {
                this.setOutputData(0, []);
                return;
            }
            const mp = this.getInputData(0) !== undefined ? this.getInputData(0) : this.properties["model_part_name"];
            const master = this.getInputData(1) !== undefined ? this.getInputData(1) : this.properties["assume_master_slave_master"];
            const slave = this.getInputData(2) !== undefined ? this.getInputData(2) : this.properties["assume_master_slave_slave"];

            const params = opts.buildParams(this.properties, mp, master, slave);
            this.setOutputData(0, [{
                "python_module": opts.python_module,
                "kratos_module": "KratosMultiphysics.ContactStructuralMechanicsApplication",
                "process_name": opts.process_name,
                "Parameters": params
            }]);
        }
    }

    ContactProcessNode.title = opts.title;
    ContactProcessNode.desc = opts.desc;
    LiteGraph.registerNodeType("Processes/Contact/" + opts.regName, ContactProcessNode);
}

registerContactProcess({
    regName: "ALMContactProcess",
    title: "ALM Contact",
    desc: "Augmented Lagrangian Mortar contact process (alm_contact_process).",
    python_module: "alm_contact_process",
    process_name: "ALMContactProcess",
    widgets: [
        { key: "contact_type", type: "combo", label: "Contact Type", options: { values: ["Frictionless", "Frictional"] } },
        { key: "friction_coefficient", type: "number", label: "Friction Coeff.", options: { min: 0, max: 5, step: 0.05 } },
        { key: "search_factor", type: "number", label: "Search Factor", options: { min: 0.5, step: 0.5 } }
    ],
    buildParams: (p, mp, master, slave) => {
        const out = {
            "model_part_name": mp,
            "contact_model_part": { "0": [master, slave] },
            "assume_master_slave": { "0": [slave] },
            "contact_type": p.contact_type,
            "search_parameters": {
                "search_factor": p.search_factor,
                "active_check_factor": p.active_check_factor
            }
        };
        if (p.contact_type === "Frictional") {
            out["friction_coefficient"] = p.friction_coefficient;
        }
        return out;
    }
});

registerContactProcess({
    regName: "PenaltyContactProcess",
    title: "Penalty Contact",
    desc: "Penalty mortar contact process (penalty_contact_process).",
    python_module: "penalty_contact_process",
    process_name: "PenaltyContactProcess",
    properties: { "initial_penalty": 1.0e7 },
    widgets: [
        { key: "contact_type", type: "combo", label: "Contact Type", options: { values: ["Frictionless", "Frictional"] } },
        { key: "initial_penalty", type: "number", label: "Initial Penalty", options: { min: 0 } },
        { key: "friction_coefficient", type: "number", label: "Friction Coeff.", options: { min: 0, max: 5, step: 0.05 } }
    ],
    buildParams: (p, mp, master, slave) => ({
        "model_part_name": mp,
        "contact_model_part": { "0": [master, slave] },
        "assume_master_slave": { "0": [slave] },
        "contact_type": p.contact_type,
        "advance_ALM_contact_parameters": { "initial_penalty": p.initial_penalty }
    })
});

registerContactProcess({
    regName: "MeshTyingProcess",
    title: "Mesh Tying",
    desc: "Tie non-conforming meshes via mortar mesh tying (mesh_tying_process).",
    python_module: "mesh_tying_process",
    process_name: "MeshTyingProcess",
    properties: { "variable_name": "DISPLACEMENT" },
    widgets: [
        { key: "variable_name", type: "combo", label: "Variable", options: { values: ["DISPLACEMENT", "ROTATION", "TEMPERATURE", "PRESSURE"] } },
        { key: "search_factor", type: "number", label: "Search Factor", options: { min: 0.5, step: 0.5 } }
    ],
    buildParams: (p, mp, master, slave) => ({
        "model_part_name": mp,
        "mesh_tying_model_part": { "0": [master, slave] },
        "assume_master_slave": { "0": [slave] },
        "variable_name": p.variable_name,
        "search_parameters": { "search_factor": p.search_factor }
    })
});
