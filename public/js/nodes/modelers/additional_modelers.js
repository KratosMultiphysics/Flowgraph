import { Modeler } from "/js/nodes/modelers/base/modeler.js";

class ImportObjModeler extends Modeler {
    constructor() {
        super();
        this.glyph = { shape: '\uf6cf', font: '900 14px "Font Awesome 5 Free"', width: 16, height: 9 };
        this.properties = {
            "input_filename": "geometry.obj",
            "model_part_name": "MainModelPart",
            "echo_level": 0
        };
        this.addWidget("string", "OBJ filename", this.properties["input_filename"], { property: "input_filename" });
        this.addWidget("string", "ModelPart name", this.properties["model_part_name"], { property: "model_part_name" });
        this.addWidget("combo", "Echo level", this.properties["echo_level"], { property: "echo_level", values: [0, 1, 2, 3] });
        this.serialize_widgets = true;
        this.size = this.computeSize();
    }

    onExecute() {
        this.setOutputData(0, [{
            "name": "KratosMultiphysics.modelers.import_obj_modeler.ImportObjModeler",
            "parameters": {
                "echo_level": parseInt(this.properties["echo_level"], 10),
                "input_filename": this.properties["input_filename"],
                "model_part_name": this.properties["model_part_name"]
            }
        }]);
    }
}

ImportObjModeler.title = "Import OBJ modeler";
ImportObjModeler.desc = "Import a Wavefront OBJ surface mesh into a Kratos ModelPart.";
LiteGraph.registerNodeType("Modelers/Import OBJ", ImportObjModeler);

class MmgModeler extends Modeler {
    constructor() {
        super();
        this.glyph = { shape: '\uf6cf', font: '900 14px "Font Awesome 5 Free"', width: 16, height: 9 };
        this.properties = {
            "model_part_name": "MainModelPart",
            "strategy": "LevelSet",
            "minimal_size": 0.01,
            "maximal_size": 1.0,
            "hausdorff_value": 0.01,
            "gradation_value": 1.3,
            "echo_level": 0
        };
        this.addWidget("string", "ModelPart name", this.properties["model_part_name"], { property: "model_part_name" });
        this.addWidget("combo", "Strategy", this.properties["strategy"], { property: "strategy", values: ["LevelSet", "Hessian", "Error"] });
        this.addWidget("number", "Min Size", this.properties["minimal_size"], { property: "minimal_size", min: 1e-6, precision: 5 });
        this.addWidget("number", "Max Size", this.properties["maximal_size"], { property: "maximal_size", min: 1e-5, precision: 5 });
        this.addWidget("number", "Hausdorff", this.properties["hausdorff_value"], { property: "hausdorff_value", min: 1e-6, precision: 5 });
        this.addWidget("number", "Gradation", this.properties["gradation_value"], { property: "gradation_value", min: 1.01, max: 5.0, step: 0.1 });
        this.serialize_widgets = true;
        this.size = this.computeSize();
    }

    onExecute() {
        this.setOutputData(0, [{
            "name": "KratosMultiphysics.MeshingApplication.mmg_modeler.MmgModeler",
            "parameters": {
                "model_part_name": this.properties["model_part_name"],
                "strategy": this.properties["strategy"],
                "minimal_size": this.properties["minimal_size"],
                "maximal_size": this.properties["maximal_size"],
                "hausdorff_value": this.properties["hausdorff_value"],
                "gradation_value": this.properties["gradation_value"],
                "echo_level": parseInt(this.properties["echo_level"], 10)
            }
        }]);
    }
}

MmgModeler.title = "MMG Remeshing modeler";
MmgModeler.desc = "Kratos 10.4.4 MeshingApplication MmgModeler for adaptive remeshing.";
LiteGraph.registerNodeType("Modelers/MMG Remeshing", MmgModeler);
