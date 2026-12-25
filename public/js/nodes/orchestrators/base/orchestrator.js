export class Orchestrator {
    constructor() {
        // Identifier Glyph
        this.glyph = {shape: '\uf70e', font:'900 14px "Font Awesome 5 Free"', width: 16, height: 9};

        // Properties
        this.properties = {}

        // Type identification
        this._type = "Orchestrators.KratosMultiphysics.Orchestrator"

        // List of inputs and outputs ("name", "type")
        this.echo_level  = this.addWidget("combo", "Echo level", 0, function(v) {}, {values: [0, 1, 2, 3]});

        this.addInput("Stage", "stage_flow");
        this.addInput("Save Checkpoints", null)
        this.addInput("Load Checkpoint", null);

        this.addOutput("Output", "stage_flow");

        this.error_list = [];
    }

    onExecute() {
        this.error_list = [];
        const upstream = this.getInputData(0);

        if (upstream === undefined) {
            this._value = {
                "orchestrator": {
                    "name": this._type,
                    "settings": Object.assign({}, this.properties)
                },
                "stages": {}
            };
        } else if (upstream.orchestrator && upstream.stages) {
            this._value = upstream;
            this._value["orchestrator"]["name"] = this._type;
        } else {
            const meta = upstream._kratos_stage_meta || {
                stage_name: "stage_1",
                analysis_stage: "KratosMultiphysics.analysis_stage"
            };
            this._value = {
                "orchestrator": {
                    "name": this._type,
                    "settings": Object.assign({
                        "echo_level": 0,
                        "execution_list": [meta.stage_name],
                        "load_from_checkpoint": null,
                        "stage_checkpoints": false
                    }, this.properties, { "execution_list": [meta.stage_name] })
                },
                "stages": {
                    [meta.stage_name]: {
                        "stage_settings": Object.assign({ "analysis_stage": meta.analysis_stage }, upstream)
                    }
                }
            };
        }

        // Add the orchestrator values
        this._value["orchestrator"]["settings"]["echo_level"] = this.echo_level.value;

        // Save checkpoints
        if (this.getInputData(1) === undefined) {
            this._value["orchestrator"]["settings"]["stage_checkpoints"] = false;
        } else {
            this._value["orchestrator"]["settings"]["stage_checkpoints"] = this.getInputData(1);
        }

        // Load checkpoints
        if (this.getInputData(2) === undefined) {
            this._value["orchestrator"]["settings"]["load_from_checkpoint"] = null;
        } else {
            this._value["orchestrator"]["settings"]["load_from_checkpoint"] = this.getInputData(2);
        }

        this.setOutputData(0, this._value);
    }
};

Orchestrator.title = "Orchestrator";
Orchestrator.desc = "Creates a base Orchestrator object for several stages.";

LiteGraph.registerNodeType("Orchestrators/Base/Orchestrator", Orchestrator);

console.log("Orchestrator node created");


