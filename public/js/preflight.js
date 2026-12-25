/**
 * Preflight validation & required Kratos application discovery for FlowGraph.
 * Inspired by VSCode-MDPA-Preview's preflight.ts and applications.ts.
 */

const SERIAL_ONLY_LINEAR_SOLVERS = new Set([
    "skyline_lu_factorization",
    "LinearSolversApplication.sparse_lu",
    "sparse_lu",
    "LinearSolversApplication.pardiso_lu",
    "LinearSolversApplication.super_lu",
    "LinearSolversApplication.cholesky"
]);

function scanRequiredKratosApps(doc) {
    const apps = new Set();
    const modRe = /^KratosMultiphysics\.([A-Z][A-Za-z0-9]*Application)(?:\.|$)/;
    const facRe = /^([A-Z][A-Za-z0-9]*Application)\.[a-z][a-z0-9_]*$/;

    function walk(v) {
        if (typeof v === "string") {
            const m1 = modRe.exec(v);
            if (m1) apps.add(m1[1]);
            const m2 = facRe.exec(v);
            if (m2) apps.add(m2[1]);
        } else if (Array.isArray(v)) {
            for (const x of v) walk(x);
        } else if (v && typeof v === "object") {
            for (const x of Object.values(v)) walk(x);
        }
    }
    walk(doc);
    if (doc && doc._kratos_stage_meta && doc._kratos_stage_meta.analysis_stage) {
        walk(doc._kratos_stage_meta.analysis_stage);
    }
    return Array.from(apps).sort();
}

function validateFlowgraph(graph) {
    const errors = [];
    const warnings = [];
    const requiredApps = new Set();

    if (!graph || !graph._nodes) {
        return { ok: true, errors, warnings, requiredApps: [] };
    }

    graph.runStep();

    for (const node of graph._nodes) {
        if (Array.isArray(node.error_list)) {
            node.error_list = [];
        }
    }

    for (const node of graph._nodes) {
        const val = node._value || node.value;
        if (val && typeof val === "object") {
            for (const app of scanRequiredKratosApps(val)) {
                requiredApps.add(app);
            }
        }

        // Validate AnalysisStage nodes
        if (node.type && node.type.startsWith("Analysis stages/") && !node.type.includes("/Components/")) {
            if (!node.isInputConnected(3)) {
                const msg = `${node.title}: Problem Data is not connected (using defaults).`;
                warnings.push(msg);
            }
            if (!node.isInputConnected(4)) {
                const msg = `${node.title}: Solver Settings input is not connected.`;
                errors.push(msg);
                if (Array.isArray(node.error_list)) node.error_list.push(msg);
            }

            if (val && val.problem_data && val.solver_settings) {
                const parallelType = val.problem_data.parallel_type;
                const ls = val.solver_settings.linear_solver_settings;
                if (parallelType === "MPI" && ls && SERIAL_ONLY_LINEAR_SOLVERS.has(ls.solver_type)) {
                    const msg = `${node.title}: Linear solver "${ls.solver_type}" is serial-only and incompatible with parallel_type="MPI".`;
                    errors.push(msg);
                    if (Array.isArray(node.error_list)) node.error_list.push(msg);
                }
                if (val.problem_data.end_time < val.problem_data.start_time) {
                    const msg = `${node.title}: end_time (${val.problem_data.end_time}) is earlier than start_time (${val.problem_data.start_time}).`;
                    errors.push(msg);
                    if (Array.isArray(node.error_list)) node.error_list.push(msg);
                }
            }
        }

        // Validate AdditionalSettings JSON syntax errors
        if (node.type === "Utilities/AdditionalSettings" && Array.isArray(node.error_list) && node.error_list.length > 0) {
            errors.push(...node.error_list);
        }
    }

    if (window.graphcanvas) {
        window.graphcanvas.setDirty(true, true);
    }

    return {
        ok: errors.length === 0,
        errors,
        warnings,
        requiredApps: Array.from(requiredApps).sort()
    };
}

window.validateFlowgraph = validateFlowgraph;
window.scanRequiredKratosApps = scanRequiredKratosApps;
