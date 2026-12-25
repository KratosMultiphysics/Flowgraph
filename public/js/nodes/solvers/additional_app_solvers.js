import { Solver } from "/js/nodes/solvers/base/solver.js";

function registerAppSolver(opts) {
    class AppSolverNode extends Solver {
        constructor() {
            super();
            this.addInput("Modelpart settings", "model_import_settings");    // 0
            this.addInput("Material settings", "material_import_settings");  // 1
            this.addInput("Modelpart name", "string");                       // 2
            this.addInput("Linear solver", "linear_solver_settings");        // 3
            this.addInput("Time stepping", "time");                          // 4

            this.addOutput("Solver", "solver_settings");

            this.properties = Object.assign({
                "solver_type": opts.solver_type,
                "model_part_name": opts.defaultPart || "MainModelPart",
                "domain_size": opts.defaultDim || 3,
                "echo_level": 0,
                "buffer_size": 2,
                "model_import_settings": { "input_type": "mdpa", "input_filename": opts.defaultPart || "MainModelPart" },
                "material_import_settings": { "materials_filename": "Materials.json" },
                "linear_solver_settings": {},
                "time_stepping": { "time_step": 0.1 }
            }, opts.defaults || {});

            this.domain_size = this.addWidget("combo", "Domain size", this.properties["domain_size"], { property: "domain_size", values: [2, 3] });
            this.echo_level = this.addWidget("combo", "Echo level", this.properties["echo_level"], { property: "echo_level", values: [0, 1, 2, 3] });

            for (const w of (opts.widgets || [])) {
                this[w.key] = this.addWidget(w.type, w.label, this.properties[w.key], Object.assign({ property: w.key }, w.options || {}));
            }
            this.serialize_widgets = true;
            this.size = this.computeSize();
        }

        onExecute() {
            const out = Object.assign({}, this.properties);
            out["domain_size"] = parseInt(this.domain_size.value, 10);
            out["echo_level"] = parseInt(this.echo_level.value, 10);

            if (this.getInputData(0) !== undefined) out["model_import_settings"] = this.getInputData(0);
            if (this.getInputData(1) !== undefined) out["material_import_settings"] = this.getInputData(1);
            if (this.getInputData(2) !== undefined) out["model_part_name"] = this.getInputData(2);
            if (this.getInputData(3) !== undefined) out["linear_solver_settings"] = this.getInputData(3);
            if (this.getInputData(4) !== undefined) out["time_stepping"] = this.getInputData(4);

            this.setOutputData(0, out);
        }
    }

    AppSolverNode.title = opts.title;
    AppSolverNode.desc = opts.desc;
    LiteGraph.registerNodeType(opts.path, AppSolverNode);
}

registerAppSolver({
    path: "Solvers/GeoMechanics/GeoMechanicsSolver",
    title: "GeoMechanics solver",
    desc: "Kratos 10.4 GeoMechanicsApplication solver (U-Pw, Pw, U static/dynamic).",
    solver_type: "U_Pw",
    defaultPart: "PorousDomain",
    defaultDim: 2,
    defaults: {
        "solution_type": "Quasi-Static",
        "strategy_type": "newton_raphson",
        "scheme_type": "Newmark",
        "convergence_criterion": "displacement_criterion",
        "displacement_relative_tolerance": 1.0e-4,
        "displacement_absolute_tolerance": 1.0e-9,
        "max_iterations": 15,
        "reset_displacements": false
    },
    widgets: [
        { key: "solver_type", type: "combo", label: "Formulation", options: { values: ["U_Pw", "Pw", "U"] } },
        { key: "solution_type", type: "combo", label: "Solution Type", options: { values: ["Quasi-Static", "Dynamic"] } },
        { key: "strategy_type", type: "combo", label: "Strategy", options: { values: ["newton_raphson", "line_search", "linear"] } },
        { key: "scheme_type", type: "combo", label: "Scheme", options: { values: ["Newmark", "Backward_Euler"] } },
        { key: "reset_displacements", type: "toggle", label: "Reset Displ." }
    ]
});

registerAppSolver({
    path: "Solvers/ShallowWater/ShallowWaterSolver",
    title: "Shallow water solver",
    desc: "Kratos 10.4 ShallowWaterApplication solver (stabilized / Boussinesq / conservative).",
    solver_type: "stabilized_shallow_water",
    defaultPart: "ShallowWaterModelPart",
    defaultDim: 2,
    defaults: {
        "gravity": 9.81,
        "stabilization_factor": 0.01,
        "time_integration_order": 2,
        "relative_tolerance": 1.0e-5,
        "absolute_tolerance": 1.0e-7,
        "maximum_iterations": 10
    },
    widgets: [
        { key: "solver_type", type: "combo", label: "Solver Type", options: { values: ["stabilized_shallow_water", "boussinesq", "set_of_equations_conservative"] } },
        { key: "gravity", type: "number", label: "Gravity [m/s2]" },
        { key: "stabilization_factor", type: "number", label: "Stab. Factor", options: { precision: 4 } }
    ]
});

registerAppSolver({
    path: "Solvers/DEM/DEMSolver",
    title: "DEM solver",
    desc: "Kratos 10.4 DEMApplication explicit particle solver.",
    solver_type: "dem_explicit",
    defaultPart: "SpheresPart",
    defaultDim: 3,
    defaults: {
        "TranslationalIntegrationScheme": "Symplectic_Euler",
        "RotationalIntegrationScheme": "Direct_Integration",
        "MaxTimeStep": 1.0e-5,
        "FinalTime": 1.0,
        "NeighbourSearchFrequency": 10,
        "GravityX": 0.0,
        "GravityY": -9.81,
        "GravityZ": 0.0
    },
    widgets: [
        { key: "TranslationalIntegrationScheme", type: "combo", label: "Trans. Scheme", options: { values: ["Symplectic_Euler", "Velocity_Verlet", "Forward_Euler", "Taylor_Scheme"] } },
        { key: "MaxTimeStep", type: "number", label: "Max Time Step", options: { precision: 7 } },
        { key: "NeighbourSearchFrequency", type: "number", label: "Search Freq.", options: { min: 1, step: 1, precision: 0 } }
    ]
});

registerAppSolver({
    path: "Solvers/MPM/MPMSolver",
    title: "MPM solver",
    desc: "Kratos 10.4 MPMApplication implicit/explicit Material Point Method solver.",
    solver_type: "Dynamic",
    defaultPart: "MPM_Material_Part",
    defaultDim: 2,
    defaults: {
        "time_integration_method": "implicit",
        "scheme_type": "bossak",
        "convergence_criterion": "residual_criterion",
        "max_iteration": 15,
        "is_explicit": false
    },
    widgets: [
        { key: "solver_type", type: "combo", label: "Solver Type", options: { values: ["Dynamic", "Static"] } },
        { key: "time_integration_method", type: "combo", label: "Time Integration", options: { values: ["implicit", "explicit"] } },
        { key: "scheme_type", type: "combo", label: "Scheme", options: { values: ["bossak", "newmark", "central_differences"] } }
    ]
});

registerAppSolver({
    path: "Solvers/CoSimulation/CoSimulationSolver",
    title: "Co-Simulation solver",
    desc: "CoSimulationApplication coupled solver wrapper.",
    solver_type: "coupled_solvers.gauss_seidel_strong",
    defaultPart: "CoupledModelPart",
    defaultDim: 3,
    defaults: {
        "num_coupling_iterations": 10,
        "convergence_accelerators": [{ "type": "aitken", "alpha": 0.125 }]
    },
    widgets: [
        { key: "solver_type", type: "combo", label: "Coupling Solver", options: { values: ["coupled_solvers.gauss_seidel_strong", "coupled_solvers.gauss_seidel_weak", "coupled_solvers.jacobi_strong", "coupled_solvers.jacobi_weak"] } },
        { key: "num_coupling_iterations", type: "number", label: "Max Coupling Iter.", options: { min: 1, step: 1, precision: 0 } }
    ]
});

registerAppSolver({
    path: "Solvers/ROM/ROMSolver",
    title: "ROM settings",
    desc: "RomApplication Reduced Order Model settings (POD / HROM).",
    solver_type: "rom_solver",
    defaultPart: "MainModelPart",
    defaultDim: 2,
    defaults: {
        "rom_type": "POD",
        "nodal_unknowns": ["DISPLACEMENT_X", "DISPLACEMENT_Y"],
        "number_of_rom_dofs": 10,
        "petrov_galerkin": false
    },
    widgets: [
        { key: "rom_type", type: "combo", label: "ROM Type", options: { values: ["POD", "HROM", "LSPG"] } },
        { key: "number_of_rom_dofs", type: "number", label: "ROM Modes", options: { min: 1, step: 1, precision: 0 } },
        { key: "petrov_galerkin", type: "toggle", label: "Petrov-Galerkin" }
    ]
});

registerAppSolver({
    path: "Solvers/Optimization/OptimizationSettings",
    title: "Optimization settings",
    desc: "OptimizationApplication algorithm and design control settings.",
    solver_type: "algorithm_steepest_descent",
    defaultPart: "MainModelPart",
    defaultDim: 3,
    defaults: {
        "max_iterations": 50,
        "step_size": 0.1,
        "objective_type": "strain_energy"
    },
    widgets: [
        { key: "solver_type", type: "combo", label: "Algorithm", options: { values: ["algorithm_steepest_descent", "algorithm_gradient_projection", "algorithm_trust_region", "algorithm_oc"] } },
        { key: "max_iterations", type: "number", label: "Max Iterations", options: { min: 1, step: 1, precision: 0 } },
        { key: "step_size", type: "number", label: "Step Size", options: { min: 1e-5, step: 0.05 } }
    ]
});
