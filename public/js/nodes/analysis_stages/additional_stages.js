import { AnalysisStage } from "/js/nodes/analysis_stages/base/analysis_stage.js";

function registerAnalysisStage(opts) {
    class SpecializedAnalysisStage extends AnalysisStage {
        constructor() {
            super();
            this._type = opts.kratosType;
            this.size = this.computeSize();
        }
    }

    SpecializedAnalysisStage.title = opts.title;
    SpecializedAnalysisStage.desc = opts.desc;
    LiteGraph.registerNodeType(opts.path, SpecializedAnalysisStage);
    register_default_out_type("problem_data", opts.path);
}

registerAnalysisStage({
    path: "Analysis stages/GeoMechanicsAnalysis",
    title: "GeoMechanics analysis",
    desc: "GeoMechanicsApplication analysis stage (U-Pw, Pw, U geomechanical simulations).",
    kratosType: "KratosMultiphysics.GeoMechanicsApplication.geomechanics_analysis"
});

registerAnalysisStage({
    path: "Analysis stages/ShallowWaterAnalysis",
    title: "Shallow water analysis",
    desc: "ShallowWaterApplication analysis stage (free-surface / hydraulic flows).",
    kratosType: "KratosMultiphysics.ShallowWaterApplication.shallow_water_analysis"
});

registerAnalysisStage({
    path: "Analysis stages/DEMAnalysisStage",
    title: "DEM analysis",
    desc: "DEMApplication analysis stage (Discrete Element Method granular flows).",
    kratosType: "KratosMultiphysics.DEMApplication.DEM_analysis_stage"
});

registerAnalysisStage({
    path: "Analysis stages/MPMAnalysis",
    title: "MPM analysis",
    desc: "MPMApplication analysis stage (Material Point Method large deformation).",
    kratosType: "KratosMultiphysics.MPMApplication.mpm_analysis"
});

registerAnalysisStage({
    path: "Analysis stages/ConjugateHeatTransferAnalysis",
    title: "Conjugate heat transfer",
    desc: "Coupled fluid-solid thermal Conjugate Heat Transfer analysis stage.",
    kratosType: "KratosMultiphysics.ConvectionDiffusionApplication.convection_diffusion_analysis"
});

registerAnalysisStage({
    path: "Analysis stages/BuoyancyAnalysis",
    title: "Buoyancy analysis",
    desc: "Thermally driven buoyant flow analysis stage (Boussinesq / Low-Mach).",
    kratosType: "KratosMultiphysics.ConvectionDiffusionApplication.convection_diffusion_analysis"
});

registerAnalysisStage({
    path: "Analysis stages/ThermoMechanicalAnalysis",
    title: "Thermo-mechanical analysis",
    desc: "Coupled thermal-structural analysis stage.",
    kratosType: "KratosMultiphysics.ConvectionDiffusionApplication.convection_diffusion_analysis"
});

registerAnalysisStage({
    path: "Analysis stages/CoSimulationAnalysis",
    title: "Co-Simulation analysis",
    desc: "CoSimulationApplication partitioned multiphysics analysis stage.",
    kratosType: "KratosMultiphysics.CoSimulationApplication.co_simulation_analysis"
});

registerAnalysisStage({
    path: "Analysis stages/ROMAnalysis",
    title: "ROM analysis",
    desc: "RomApplication Reduced Order Model (POD/HROM) analysis stage.",
    kratosType: "KratosMultiphysics.RomApplication.rom_analysis"
});

registerAnalysisStage({
    path: "Analysis stages/OptimizationAnalysis",
    title: "Optimization analysis",
    desc: "OptimizationApplication shape/topology optimization analysis stage.",
    kratosType: "KratosMultiphysics.OptimizationApplication.optimization_analysis"
});
