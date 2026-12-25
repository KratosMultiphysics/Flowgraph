import { AnalysisStage } from "/js/nodes/analysis_stages/base/analysis_stage.js";

class FsiAnalysis extends AnalysisStage {
    constructor() {
        super();
        this._type = "KratosMultiphysics.FSIApplication.fsi_analysis";
        this.size = this.computeSize();
    }

    SetUpInputs() {
        this.addInput("Stage", "stage_flow");                               // 0
        this.addInput("Stage Pre", "stage_pre");                            // 1
        this.addInput("Stage Post", "stage_post");                          // 2
        this.addInput("Problem Data", "problem_data");                      // 3
        this.addInput("Fluid Settings", "fluid_solver_settings");           // 4
        this.addInput("Structure Settings", "structure_solver_settings");   // 5
        this.addInput("Coupling Settings", "fsi_coupling_settings");        // 6
        this.addInput("Processes", "process_list");                         // 7
        this.addInput("Output Processes", "output_process_list");           // 8
    }

    combineSolvers() {
        const coupling = this.getInputData(6) || {};
        return Object.assign({
            "solver_type": "Partitioned",
            "fluid_solver_settings": this.getInputData(4) || {},
            "structure_solver_settings": this.getInputData(5) || {}
        }, coupling);
    }

    buildStageSettings() {
        const problemData = this.getInputData(3);
        const processes = this.getInputData(7) || {};
        const outputProcesses = this.getInputData(8) || {};

        return {
            "problem_data": problemData || {
                "problem_name": "FSIProblem",
                "parallel_type": "OpenMP",
                "echo_level": 0,
                "start_time": 0.0,
                "end_time": 1.0
            },
            "solver_settings": this.combineSolvers(),
            "processes": processes,
            "output_processes": outputProcesses
        };
    }
}

FsiAnalysis.title = "Fluid-structure interaction";
FsiAnalysis.desc = "Kratos 10.4 FSIApplication partitioned Fluid-Structure Interaction stage.";

LiteGraph.registerNodeType("Analysis stages/FsiAnalysis", FsiAnalysis);
