import { OutputProcess } from "/js/nodes/output_processes/output_process.js";

function parseList(val) {
    if (Array.isArray(val)) return val;
    if (typeof val !== "string" || !val.trim()) return [];
    const t = val.trim();
    if (t.startsWith("[")) {
        try { const p = JSON.parse(t); if (Array.isArray(p)) return p; } catch (e) {}
    }
    return t.split(",").map(s => s.trim()).filter(Boolean);
}

class VtkOutputNode extends OutputProcess {
    constructor() {
        super();
        this.addInput("ModelPart", "string");
        this.addOutput("Output Process", "output_process_list");

        this.properties = {
            "model_part_name": "MainModelPart",
            "output_control_type": "step",
            "output_interval": 1,
            "file_format": "binary",
            "output_precision": 7,
            "output_sub_model_parts": false,
            "output_path": "vtk_output",
            "save_output_files_in_folder": true,
            "write_deformed_configuration": false,
            "write_ids": false,
            "nodal_solution_step_data_variables": "DISPLACEMENT, REACTION",
            "nodal_data_value_variables": "",
            "element_data_value_variables": "",
            "condition_data_value_variables": "",
            "gauss_point_variables_extrapolated_to_nodes": "VON_MISES_STRESS"
        };

        this.addWidget("string", "Output Path", this.properties["output_path"], { property: "output_path" });
        this.addWidget("combo", "File Format", this.properties["file_format"], { property: "file_format", values: ["binary", "ascii"] });
        this.addWidget("combo", "Control Type", this.properties["output_control_type"], { property: "output_control_type", values: ["step", "time"] });
        this.addWidget("number", "Interval", this.properties["output_interval"], { property: "output_interval", min: 0.0001, step: 1 });
        this.addWidget("number", "Precision", this.properties["output_precision"], { property: "output_precision", min: 1, max: 16, step: 1, precision: 0 });
        this.addWidget("toggle", "Save in Folder", this.properties["save_output_files_in_folder"], { property: "save_output_files_in_folder" });
        this.addWidget("toggle", "SubModelParts", this.properties["output_sub_model_parts"], { property: "output_sub_model_parts" });
        this.addWidget("toggle", "Deformed Mesh", this.properties["write_deformed_configuration"], { property: "write_deformed_configuration" });
        this.addWidget("toggle", "Write IDs", this.properties["write_ids"], { property: "write_ids" });
        this.addWidget("text", "Nodal Variables", this.properties["nodal_solution_step_data_variables"], { property: "nodal_solution_step_data_variables" });
        this.addWidget("text", "Element Variables", this.properties["element_data_value_variables"], { property: "element_data_value_variables" });
        this.addWidget("text", "Gauss -> Nodes", this.properties["gauss_point_variables_extrapolated_to_nodes"], { property: "gauss_point_variables_extrapolated_to_nodes" });

        this.serialize_widgets = true;
        this.size = this.computeSize();
    }

    onExecute() {
        const mp = this.getInputData(0) !== undefined ? this.getInputData(0) : this.properties["model_part_name"];
        const output = {
            "python_module": "vtk_output_process",
            "kratos_module": "KratosMultiphysics",
            "process_name": "VtkOutputProcess",
            "Parameters": {
                "model_part_name": mp,
                "output_control_type": this.properties["output_control_type"],
                "output_interval": this.properties["output_interval"],
                "file_format": this.properties["file_format"],
                "output_precision": Math.round(this.properties["output_precision"]),
                "output_sub_model_parts": Boolean(this.properties["output_sub_model_parts"]),
                "output_path": this.properties["output_path"],
                "save_output_files_in_folder": Boolean(this.properties["save_output_files_in_folder"]),
                "write_deformed_configuration": Boolean(this.properties["write_deformed_configuration"]),
                "write_ids": Boolean(this.properties["write_ids"]),
                "nodal_solution_step_data_variables": parseList(this.properties["nodal_solution_step_data_variables"]),
                "nodal_data_value_variables": parseList(this.properties["nodal_data_value_variables"]),
                "element_data_value_variables": parseList(this.properties["element_data_value_variables"]),
                "condition_data_value_variables": parseList(this.properties["condition_data_value_variables"]),
                "gauss_point_variables_extrapolated_to_nodes": parseList(this.properties["gauss_point_variables_extrapolated_to_nodes"])
            }
        };
        this.setOutputData(0, output);
    }
}

VtkOutputNode.title = "VTK Output";
VtkOutputNode.desc = "Kratos 10.4 VtkOutputProcess (ParaView / VSCode-MDPA-Preview VTK files).";

LiteGraph.registerNodeType("Output processes/VTK", VtkOutputNode);
