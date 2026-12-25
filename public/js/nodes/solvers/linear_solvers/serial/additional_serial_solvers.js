function registerLinearSolver(opts) {
    class GenericLinearSolver {
        constructor() {
            this.glyph = { shape: '\uf013', font: '900 14px "Font Awesome 5 Free"', width: 16, height: 9 };
            this.properties = Object.assign({}, opts.properties);

            for (const w of (opts.widgets || [])) {
                this[w.key] = this.addWidget(w.type, w.label, this.properties[w.key], Object.assign({ property: w.key }, w.options || {}));
            }

            this.addOutput("Settings", "linear_solver_settings");
            this.serialize_widgets = true;
            this.size = this.computeSize();
        }

        onExecute() {
            const out = Object.assign({}, this.properties);
            if (out.max_iteration !== undefined) out.max_iteration = Math.round(out.max_iteration);
            if (out.verbosity !== undefined) out.verbosity = Math.round(out.verbosity);
            this.setOutputData(0, out);
        }
    }

    GenericLinearSolver.title = opts.title;
    GenericLinearSolver.desc = opts.desc;
    LiteGraph.registerNodeType(opts.path, GenericLinearSolver);
}

registerLinearSolver({
    path: "Solvers/Linear Solvers/Serial/Automatic",
    title: "Automatic (default)",
    desc: "Let Kratos pick the default linear solver for the active strategy.",
    properties: {},
    widgets: []
});

registerLinearSolver({
    path: "Solvers/Linear Solvers/Serial/SkylineLUFactorization",
    title: "Skyline LU",
    desc: "Kratos Core direct Skyline LU factorization linear solver.",
    properties: { "solver_type": "skyline_lu_factorization" },
    widgets: []
});

registerLinearSolver({
    path: "Solvers/Linear Solvers/Serial/PardisoLU",
    title: "Pardiso LU",
    desc: "Intel MKL Pardiso direct LU solver (LinearSolversApplication).",
    properties: { "solver_type": "LinearSolversApplication.pardiso_lu", "verbosity": 0 },
    widgets: [{ key: "verbosity", type: "number", label: "Verbosity", options: { min: 0, max: 3, step: 1, precision: 0 } }]
});

registerLinearSolver({
    path: "Solvers/Linear Solvers/Serial/SuperLU",
    title: "SuperLU",
    desc: "SuperLU direct sparse solver (LinearSolversApplication).",
    properties: { "solver_type": "LinearSolversApplication.super_lu", "verbosity": 0 },
    widgets: [{ key: "verbosity", type: "number", label: "Verbosity", options: { min: 0, max: 3, step: 1, precision: 0 } }]
});

registerLinearSolver({
    path: "Solvers/Linear Solvers/Serial/Cholesky",
    title: "Cholesky",
    desc: "Direct Cholesky solver for SPD matrices (LinearSolversApplication).",
    properties: { "solver_type": "LinearSolversApplication.cholesky", "verbosity": 0 },
    widgets: [{ key: "verbosity", type: "number", label: "Verbosity", options: { min: 0, max: 3, step: 1, precision: 0 } }]
});

registerLinearSolver({
    path: "Solvers/Linear Solvers/Serial/GMRES",
    title: "GMRES",
    desc: "Generalized Minimal Residual iterative solver.",
    properties: {
        "solver_type": "gmres",
        "tolerance": 1.0e-7,
        "max_iteration": 200,
        "preconditioner_type": "ilu0",
        "scaling": false,
        "verbosity": 0
    },
    widgets: [
        { key: "max_iteration", type: "number", label: "Max iterations", options: { min: 1, max: 10000, step: 10, precision: 0 } },
        { key: "tolerance", type: "number", label: "Tolerance", options: { precision: 8 } },
        { key: "preconditioner_type", type: "combo", label: "Preconditioner", options: { values: ["none", "diagonal", "ilu0", "ilu"] } },
        { key: "scaling", type: "toggle", label: "Scaling" },
        { key: "verbosity", type: "number", label: "Verbosity", options: { min: 0, max: 3, step: 1, precision: 0 } }
    ]
});

registerLinearSolver({
    path: "Solvers/Linear Solvers/Serial/DeflatedCG",
    title: "Deflated CG",
    desc: "Deflated Conjugate Gradient iterative solver.",
    properties: {
        "solver_type": "deflated_cg",
        "tolerance": 1.0e-7,
        "max_iteration": 200,
        "assume_constant_structure": false,
        "max_reduced_size": 1000,
        "verbosity": 0
    },
    widgets: [
        { key: "max_iteration", type: "number", label: "Max iterations", options: { min: 1, max: 10000, step: 10, precision: 0 } },
        { key: "tolerance", type: "number", label: "Tolerance", options: { precision: 8 } },
        { key: "max_reduced_size", type: "number", label: "Max reduced size", options: { min: 10, max: 10000, step: 10, precision: 0 } },
        { key: "assume_constant_structure", type: "toggle", label: "Constant structure" }
    ]
});
