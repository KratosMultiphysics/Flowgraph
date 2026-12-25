import { OutputProcess } from "/js/nodes/output_processes/output_process.js";

function parseCsvList(str) {
    if (Array.isArray(str)) return str;
    if (typeof str !== "string") return [];
    const trimmed = str.trim();
    if (!trimmed) return [];
    if (trimmed.startsWith("[")) {
        try {
            const parsed = JSON.parse(trimmed);
            if (Array.isArray(parsed)) return parsed;
        } catch (e) { /* fall back to CSV */ }
    }
    return trimmed.split(",").map(s => s.trim()).filter(Boolean);
}

class GiDIO extends OutputProcess {
    constructor() {
        super();

        this.addInput("ModelPart", "string");
        this.addInput("OutputName", "string");
        this.addOutput("Output Process", "output_process_list");

        this.properties = {
            "model_part_name": "FluidModelPart",
            "output_name": "gid_output",
            "folder_name": "gid_output",
            "file_label": "step",
            "output_control_type": "step",
            "output_interval": 1,
            "body_output": true,
            "node_output": false,
            "skin_output": false,
            "plane_output": [],
            "nodal_results": "VELOCITY, PRESSURE",
            "gauss_point_results": "",
            "GiDPostMode": "GiD_PostBinary",
            "WriteDeformedMeshFlag": "WriteDeformed",
            "WriteConditionsFlag": "WriteConditions",
            "MultiFileFlag": "SingleFile"
        };

        this.addWidget("string", "Folder", this.properties["folder_name"], { property: "folder_name" });
        this.addWidget("combo", "File Label", this.properties["file_label"], { property: "file_label", values: ["step", "time"] });
        this.addWidget("combo", "Control Type", this.properties["output_control_type"], { property: "output_control_type", values: ["step", "time"] });
        this.addWidget("number", "Interval", this.properties["output_interval"], { property: "output_interval", min: 0.0001, step: 1 });
        this.addWidget("combo", "Post Mode", this.properties["GiDPostMode"], { property: "GiDPostMode", values: ["GiD_PostBinary", "GiD_PostAscii", "GiD_PostAsciiZipped"] });
        this.addWidget("combo", "Mesh Flag", this.properties["WriteDeformedMeshFlag"], { property: "WriteDeformedMeshFlag", values: ["WriteDeformed", "WriteUndeformed"] });
        this.addWidget("combo", "Conditions", this.properties["WriteConditionsFlag"], { property: "WriteConditionsFlag", values: ["WriteConditions", "WriteElementsOnly", "WriteConditionsOnly"] });
        this.addWidget("combo", "Multi-file", this.properties["MultiFileFlag"], { property: "MultiFileFlag", values: ["SingleFile", "MultipleFiles"] });
        this.addWidget("toggle", "Body Output", this.properties["body_output"], { property: "body_output" });
        this.addWidget("toggle", "Node Output", this.properties["node_output"], { property: "node_output" });
        this.addWidget("toggle", "Skin Output", this.properties["skin_output"], { property: "skin_output" });
        this.addWidget("text", "Nodal Results", this.properties["nodal_results"], { property: "nodal_results" });
        this.addWidget("text", "Gauss Results", this.properties["gauss_point_results"], { property: "gauss_point_results" });

        this.serialize_widgets = true;
        this.size = this.computeSize();
    }

    onExecute() {
        const modelPartName = this.getInputData(0) !== undefined ? this.getInputData(0) : this.properties["model_part_name"];
        const outputName = this.getInputData(1) !== undefined ? this.getInputData(1) : this.properties["output_name"];

        const output = {
            "python_module": "gid_output_process",
            "kratos_module": "KratosMultiphysics",
            "process_name": "GiDOutputProcess",
            "Parameters": {
                "model_part_name": modelPartName,
                "output_name": outputName,
                "postprocess_parameters": {
                    "result_file_configuration": {
                        "gidpost_flags": {
                            "GiDPostMode": this.properties["GiDPostMode"],
                            "WriteDeformedMeshFlag": this.properties["WriteDeformedMeshFlag"],
                            "WriteConditionsFlag": this.properties["WriteConditionsFlag"],
                            "MultiFileFlag": this.properties["MultiFileFlag"]
                        },
                        "file_label": this.properties["file_label"],
                        "output_control_type": this.properties["output_control_type"],
                        "output_interval": this.properties["output_interval"],
                        "body_output": Boolean(this.properties["body_output"]),
                        "node_output": Boolean(this.properties["node_output"]),
                        "skin_output": Boolean(this.properties["skin_output"]),
                        "plane_output": Array.isArray(this.properties["plane_output"]) ? this.properties["plane_output"] : [],
                        "nodal_results": parseCsvList(this.properties["nodal_results"]),
                        "gauss_point_results": parseCsvList(this.properties["gauss_point_results"])
                    },
                    "point_data_configuration": []
                }
            }
        };

        if (this.properties["folder_name"]) {
            output["Parameters"]["postprocess_parameters"]["result_file_configuration"]["folder_name"] = this.properties["folder_name"];
        }

        this.setOutputData(0, output);
    }
}

GiDIO.title = "GiD Output";
GiDIO.desc = "Kratos 10.4 GiDOutputProcess (postprocess files for GiD).";

LiteGraph.registerNodeType("Output processes/GiD", GiDIO);
