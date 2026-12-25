export function applyMergePatch(target, patch) {
    if (patch === null || typeof patch !== "object" || Array.isArray(patch)) {
        return patch;
    }
    const base = (target !== null && typeof target === "object" && !Array.isArray(target))
        ? Object.assign({}, target)
        : {};
    for (const [key, value] of Object.entries(patch)) {
        if (key === "__proto__" || key === "constructor" || key === "prototype") continue;
        if (value === null) {
            delete base[key];
        } else {
            base[key] = applyMergePatch(base[key], value);
        }
    }
    return base;
}

export function normalizeProcesses(raw) {
    if (!raw) return {};
    if (Array.isArray(raw)) {
        const result = {};
        for (const item of raw) {
            if (!item || typeof item !== "object") continue;
            if (!item.python_module && !item.name && !item.registry_path) {
                for (const [k, v] of Object.entries(item)) {
                    if (!result[k]) result[k] = [];
                    if (Array.isArray(v)) result[k].push(...v);
                    else result[k].push(v);
                }
            } else {
                const key = "constraints_process_list";
                if (!result[key]) result[key] = [];
                result[key].push(item);
            }
        }
        return result;
    }
    if (typeof raw === "object") {
        if (raw.python_module || raw.name || raw.registry_path) {
            return { "constraints_process_list": [raw] };
        }
        return raw;
    }
    return {};
}

function outputCategoryFor(proc) {
    const mod = (proc && (proc.python_module || proc.name || "")) || "";
    const kmod = (proc && proc.kratos_module) || "";
    if (mod.includes("gid_output")) return "gid_output";
    if (mod.includes("vtk_output")) return "vtk_output";
    if (mod.includes("vtu_output")) return "vtu_output";
    if (mod.includes("json_output")) return "json_output";
    if (mod.includes("point_output") || mod.includes("multiple_points_output") || mod.includes("csv_points_output") || mod.includes("line_output")) return "point_output";
    if (mod.includes("hdf5_output") || mod.includes("single_mesh_temporal_output") || kmod.includes("HDF5Application")) return "hdf5_output";
    if (mod.includes("ensight_output")) return "ensight_output";
    return "output_process_list";
}

export function normalizeOutputProcesses(raw) {
    if (!raw) return {};
    if (Array.isArray(raw)) {
        const result = {};
        for (const item of raw) {
            if (!item || typeof item !== "object") continue;
            if (!item.python_module && !item.name && !item.registry_path) {
                for (const [k, v] of Object.entries(item)) {
                    if (!result[k]) result[k] = [];
                    if (Array.isArray(v)) result[k].push(...v);
                    else result[k].push(v);
                }
            } else {
                const key = outputCategoryFor(item);
                if (!result[key]) result[key] = [];
                result[key].push(item);
            }
        }
        return result;
    }
    if (typeof raw === "object") {
        if (raw.python_module || raw.name || raw.registry_path) {
            const key = outputCategoryFor(raw);
            return { [key]: [raw] };
        }
        return raw;
    }
    return {};
}

export class AnalysisStage {
    constructor() {
        // Model
        this.MODEL_INPUT  = 0;
        this.MODEL_OUTPUT = 0;

        // Identifier Glyph
        this.glyph = {shape: '\uf15b', font:'900 14px "Font Awesome 5 Free"', width: 16, height: 9};

        // Type
        this._type = "KratosMultiphysics.analysis_stage";

        // Properties
        this.properties = {
            "output_mode": "single_stage"
        };

        // Stage Name & Mode
        this._name = this.addWidget("text", "Stage Name", "", function(v){}, {} );
        this._output_mode = this.addWidget("combo", "Output Mode", this.properties["output_mode"], {
            property: "output_mode",
            values: ["single_stage", "multi_stage"]
        });

        this.SetUpInputs();
        this.SetUpOutputs();

        this.crop_title = 20;
        this.hover_tooltip = false;
        this.error_list = [];
        this.serialize_widgets = true;
    }

    SetUpInputs(){
        // List of inputs and outputs ("name", "type")
        this.addInput("Stage",              "stage_flow");          // 0
        this.addInput("Stage Pre",          "stage_pre");           // 1
        this.addInput("Stage Post",         "stage_post");          // 2
        this.addInput("Problem Data",       "problem_data");        // 3
        this.addInput("Solver Settings",    "solver_settings");     // 4
        this.addInput("Processes",          "process_list");        // 5
        this.addInput("Output Processes",   "output_process_list"); // 6
        this.addInput("Modelers",           "modeler_list");        // 7
        this.addInput("Additional Settings","additional_settings"); // 8
    }

    SetUpOutputs(){
        this.addOutput("Stage",             "stage_flow");          // 0
        this.addOutput("Name",              "string");              // 1
    }

    onDrawTitle(ctx) {
        if(this.error_list.length) {
            ErrorHandler.drawErrorMark(ctx, this);
        }
    }

    onMouseMove(e, pos, graph_canvas) {
        if (pos[0] > this.size[0]-24 &&
            pos[0] < this.size[0]-10 &&
            pos[1] > LiteGraph.NODE_TITLE_TEXT_Y - LiteGraph.NODE_TITLE_HEIGHT - 13 &&
            pos[1] < LiteGraph.NODE_TITLE_TEXT_Y - LiteGraph.NODE_TITLE_HEIGHT + 2) {

            this.hover_tooltip = true;
        } else {
            this.hover_tooltip = false;
        }
    }

    onDrawForeground(ctx, area) {
        if(this.hover_tooltip && this.error_list.length) {
            ErrorHandler.drawErrorTooltip(ctx, this);
        }
    }

    setUpOrchestrtor(){

    }

    buildStageSettings() {
        const problemData = this.getInputData(3);
        const solverSettings = this.getInputData(4);
        const processes = normalizeProcesses(this.getInputData(5));
        const outputProcesses = normalizeOutputProcesses(this.getInputData(6));
        const modelers = this.getInputData(7);
        const additionalSettings = this.getInputData(8);

        let settings = {
            "problem_data": problemData || {
                "problem_name": "KratosProblem",
                "parallel_type": "OpenMP",
                "echo_level": 0,
                "start_time": 0.0,
                "end_time": 1.0
            },
            "solver_settings": solverSettings || {},
            "processes": processes,
            "output_processes": outputProcesses
        };

        if (Array.isArray(modelers) && modelers.length > 0) {
            settings["modelers"] = modelers;
        }

        if (additionalSettings && typeof additionalSettings === "object") {
            settings = applyMergePatch(settings, additionalSettings);
        }

        return settings;
    }

    onExecute() {
        this.error_list = [];

        const upstream = this.getInputData(0);
        const stagePre = this.getInputData(1);
        const stagePost = this.getInputData(2);

        this.stage_name = "auto_" + this.id + "_stage";
        if (this._name.value != undefined && this._name.value != "") {
            this.stage_name = toSnakeCase(this._name.value);
        }

        const stageSettings = this.buildStageSettings();
        const isMultiStage = (upstream !== undefined) || (this._output_mode && this._output_mode.value === "multi_stage") || stagePre !== undefined || stagePost !== undefined;

        if (!isMultiStage) {
            this._value = stageSettings;
            // Attach non-enumerable metadata so Orchestrator and ExportCase know the analysis_stage module
            Object.defineProperty(this._value, "_kratos_stage_meta", {
                value: {
                    stage_name: this.stage_name,
                    analysis_stage: this._type
                },
                enumerable: false,
                configurable: true
            });
        } else {
            if (upstream === undefined) {
                this._value = {
                    "orchestrator": {
                        "name": "Orchestrators.KratosMultiphysics.SequentialOrchestrator",
                        "settings": {
                            "echo_level": 0,
                            "execution_list": [],
                            "load_from_checkpoint": null,
                            "stage_checkpoints": false
                        }
                    },
                    "stages": {}
                };
            } else if (upstream.orchestrator && upstream.stages) {
                this._value = upstream;
            } else {
                // Upgrade an upstream single-stage payload into multi-stage format
                const prevMeta = upstream._kratos_stage_meta || {
                    stage_name: "stage_1",
                    analysis_stage: "KratosMultiphysics.analysis_stage"
                };
                const prevStageSettings = Object.assign({ "analysis_stage": prevMeta.analysis_stage }, upstream);
                this._value = {
                    "orchestrator": {
                        "name": "Orchestrators.KratosMultiphysics.SequentialOrchestrator",
                        "settings": {
                            "echo_level": 0,
                            "execution_list": [prevMeta.stage_name],
                            "load_from_checkpoint": null,
                            "stage_checkpoints": false
                        }
                    },
                    "stages": {
                        [prevMeta.stage_name]: {
                            "stage_settings": prevStageSettings
                        }
                    }
                };
            }

            if (!this._value["orchestrator"]["settings"]["execution_list"].includes(this.stage_name)) {
                this._value["orchestrator"]["settings"]["execution_list"].push(this.stage_name);

                const stageEntry = {
                    "stage_settings": Object.assign({ "analysis_stage": this._type }, stageSettings)
                };
                if (stagePre !== undefined) stageEntry["stage_preprocess"] = stagePre;
                if (stagePost !== undefined) stageEntry["stage_postprocess"] = stagePost;

                this._value["stages"][this.stage_name] = stageEntry;
            } else {
                this.error_list.push("Stage '" + this.stage_name + "' already exists");
            }
        }

        // Set the output data
        this.setOutputData(0, this._value);
        this.setOutputData(1, this.stage_name);
    }
}

// Set the node name and the description
AnalysisStage.title = "Analysis stage";
AnalysisStage.doc_ref = "https://kratosmultiphysics.github.io/Kratos/pages/Kratos/Sequence_Diagrams/General/AnalysisStage.html";
AnalysisStage.desc = "Base Analysis stage (emits single-stage ProjectParameters.json or multi-stage Orchestrator JSON)";
AnalysisStage.doc = `<span class='glyph-solid'>&#xf02d</span> <a href="${AnalysisStage.doc_ref}">Analysis Stage</a>`;

// Set the colors of selected connection to better reflect the flow
LGraphCanvas.link_type_colors["stage_flow"] = "#90bdd1";
LGraphCanvas.slot_type_colors["stage_flow"] = "#90bdd1";
LGraphCanvas.slot_type_colorsOff["stage_flow"] = "#90bdd1";

// Register default i/o
register_default_in_type("problem_data", "Analysis stages/Components/ProblemData");
register_default_in_type("stage_flow", "Analysis stages/Base/AnalysisStage");
register_default_out_type("stage_flow", "Analysis stages/Base/AnalysisStage");

// Register in the system
LiteGraph.registerNodeType("Analysis stages/Base/AnalysisStage", AnalysisStage);
