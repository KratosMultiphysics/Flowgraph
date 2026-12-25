import { FluidSolver } from "/js/nodes/solvers/fluid_dynamics/fluid_solver.js";

function createFluidVariantSolver(opts) {
    class VariantFluidSolver extends FluidSolver {
        constructor() {
            super();
            this.addInput("Modelpart settings", "model_import_settings");    // 0
            this.addInput("Materials settings", "material_import_settings"); // 1
            this.addInput("Modelpart name", "string");                       // 2
            this.addInput("Volume submodelpart", "string");                  // 3
            this.addInput("Skin submodelparts", "array");                    // 4
            this.addInput("NonSkin submodelparts", "array");                 // 5
            this.addInput("Linear solver", "linear_solver_settings");        // 6
            this.addInput("Time stepping", "time");                          // 7

            this.addOutput("Solver", "solver_settings,fluid_solver_settings");

            this.properties = Object.assign({
                "solver_type": opts.solver_type,
                "domain_size": 2,
                "echo_level": 0,
                "buffer_size": 3,
                "compute_reactions": false,
                "maximum_iterations": 10,
                "model_part_name": "FluidModelPart",
                "volume_model_part_name": "FluidParts_Fluid",
                "skin_parts": [],
                "no_skin_parts": [],
                "model_import_settings": { "input_type": "mdpa", "input_filename": "FluidModelPart" },
                "material_import_settings": { "materials_filename": "FluidMaterials.json" },
                "linear_solver_settings": {},
                "time_stepping": { "automatic_time_step": false, "time_step": 0.1 }
            }, opts.defaults || {});

            this.domain_size = this.addWidget("combo", "Domain size", this.properties["domain_size"], { property: "domain_size", values: [2, 3] });
            this.echo_level = this.addWidget("combo", "Echo level", this.properties["echo_level"], { property: "echo_level", values: [0, 1, 2, 3] });
            this.compute_reactions = this.addWidget("toggle", "Compute reactions", this.properties["compute_reactions"], { property: "compute_reactions" });
            this.maximum_iterations = this.addWidget("number", "Max iterations", this.properties["maximum_iterations"], { property: "maximum_iterations", min: 1, max: 200, step: 1, precision: 0 });

            for (const w of (opts.extraWidgets || [])) {
                this[w.key] = this.addWidget(w.type, w.label, this.properties[w.key], Object.assign({ property: w.key }, w.options || {}));
            }

            this.serialize_widgets = true;
            this.size = this.computeSize();
        }

        onExecute() {
            this._value = Object.assign({}, this.properties);
            this._value["domain_size"] = parseInt(this.domain_size.value, 10);
            this._value["echo_level"] = parseInt(this.echo_level.value, 10);
            this._value["maximum_iterations"] = Math.round(this.maximum_iterations.value);

            if (this.getInputData(0) !== undefined) this._value["model_import_settings"] = this.getInputData(0);
            if (this.getInputData(1) !== undefined) this._value["material_import_settings"] = this.getInputData(1);
            if (this.getInputData(2) !== undefined) this._value["model_part_name"] = this.getInputData(2);
            if (this.getInputData(3) !== undefined) this._value["volume_model_part_name"] = this.getInputData(3);
            if (this.getInputData(4) !== undefined) this._value["skin_parts"] = this.getInputData(4);
            if (this.getInputData(5) !== undefined) this._value["no_skin_parts"] = this.getInputData(5);
            if (this.getInputData(6) !== undefined) this._value["linear_solver_settings"] = this.getInputData(6);
            if (this.getInputData(7) !== undefined) this._value["time_stepping"] = this.getInputData(7);

            this.setOutputData(0, this._value);
        }
    }

    VariantFluidSolver.title = opts.title;
    VariantFluidSolver.desc = opts.desc;
    LiteGraph.registerNodeType(opts.path, VariantFluidSolver);
    return VariantFluidSolver;
}

createFluidVariantSolver({
    path: "Solvers/Fluid dynamics/StokesSolverMonolithic",
    title: "Stokes monolithic solver",
    desc: "Linear Stokes monolithic fluid solver.",
    solver_type: "stokes",
    defaults: { "force_steady_state": false },
    extraWidgets: [{ key: "force_steady_state", type: "toggle", label: "Force steady state" }]
});

createFluidVariantSolver({
    path: "Solvers/Fluid dynamics/NavierStokesEmbeddedSolver",
    title: "Navier-Stokes embedded solver",
    desc: "Embedded (cut-cell / level-set) Navier-Stokes fluid solver.",
    solver_type: "embedded",
    defaults: {
        "formulation": { "element_type": "embedded_navier_stokes", "is_slip": false, "penalty_coefficient": 10.0 }
    }
});

createFluidVariantSolver({
    path: "Solvers/Fluid dynamics/NavierStokesTwoFluidsSolver",
    title: "Navier-Stokes two-fluids solver",
    desc: "Two-phase level-set Navier-Stokes fluid solver.",
    solver_type: "two_fluids",
    defaults: {
        "formulation": { "element_type": "two_fluids", "dynamic_tau": 1.0 }
    }
});

createFluidVariantSolver({
    path: "Solvers/Fluid dynamics/NavierStokesCompressibleExplicitSolver",
    title: "Compressible explicit fluid solver",
    desc: "Explicit compressible Navier-Stokes fluid solver.",
    solver_type: "compressible_explicit",
    defaults: {
        "formulation": { "element_type": "compressible_navier_stokes_explicit" }
    }
});

createFluidVariantSolver({
    path: "Solvers/Fluid dynamics/NavierStokesLowMachSolver",
    title: "Low-Mach fluid solver",
    desc: "Low-Mach number thermally coupled Navier-Stokes fluid solver.",
    solver_type: "low_mach",
    defaults: {
        "formulation": { "element_type": "low_mach" }
    }
});

createFluidVariantSolver({
    path: "Solvers/Fluid dynamics/NavierStokesALESolver",
    title: "Navier-Stokes ALE solver",
    desc: "Arbitrary Lagrangian-Eulerian (moving mesh) Navier-Stokes solver.",
    solver_type: "ale_fluid",
    defaults: {
        "mesh_motion_solver_settings": { "solver_type": "structural_similarity" }
    }
});
