class ModelImportSettings {
    constructor() {
        this.addInput("name","string");
        this.addOutput("Settings","model_import_settings");

        this.properties = {
            "input_type": "mdpa",
            "input_filename": ""
        };

        this.model_type = this.addWidget("combo", "Type", this.properties["input_type"], { property: "input_type", values: ["mdpa", "use_input_model_part", "rest"] });
        this.input_filename = this.addWidget("string", "Filename", this.properties["input_filename"], { property: "input_filename" });

        this.serialize_widgets = true;
        this.size = this.computeSize();
    }

    onExecute = function() {
        this._value = Object.assign({}, this.properties);

        this._value["input_type"] = this.model_type.value;
        const connectedName = this.getInputData(0);
        this._value["input_filename"] = connectedName !== undefined ? connectedName : this.input_filename.value;

        this.setOutputData(0, this._value);
    };
}

ModelImportSettings.title = "Model Import Settings";
ModelImportSettings.desc = "Configure how Kratos imports the mesh (mdpa, use_input_model_part, or restart).";

LiteGraph.registerNodeType("Solvers/Components/ModelImportSettings", ModelImportSettings);

console.log("ModelImportSettings node created"); //helps to debug
