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

function checkLinearSolverMpi(stageTitle, parallelType, solverSettings, errors, node) {
    if (parallelType !== "MPI" || !solverSettings || typeof solverSettings !== "object") return;
    for (const key of ["linear_solver_settings", "velocity_linear_solver_settings", "pressure_linear_solver_settings"]) {
        const ls = solverSettings[key];
        if (ls && SERIAL_ONLY_LINEAR_SOLVERS.has(ls.solver_type)) {
            const msg = `${stageTitle}: ${key} "${ls.solver_type}" is serial-only and incompatible with parallel_type="MPI".`;
            errors.push(msg);
            if (Array.isArray(node.error_list)) node.error_list.push(msg);
        }
    }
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

    const solverDims = [];
    const materialLaws = [];

    for (const node of graph._nodes) {
        const val = node._value || node.value || (node.outputs && node.outputs[0] ? node.getOutputData(0) : undefined);
        if (val && typeof val === "object") {
            for (const app of scanRequiredKratosApps(val)) {
                requiredApps.add(app);
            }
        }

        // Collect solver domain_size & check empty model_part_name
        if (node.type && node.type.startsWith("Solvers/") && !node.type.includes("/Linear Solvers/") && !node.type.includes("/Components/") && !node.type.includes("/Formulations/") && node.type !== "Solvers/TimeStepping") {
            const s = node._value || (node.outputs && node.outputs[0] ? node.getOutputData(0) : undefined);
            if (s && typeof s === "object") {
                if (s.domain_size === 2 || s.domain_size === 3) {
                    solverDims.push({ title: node.title, dim: s.domain_size, node });
                }
                if (s.model_part_name !== undefined && String(s.model_part_name).trim() === "") {
                    const msg = `${node.title}: model_part_name is empty.`;
                    warnings.push(msg);
                }
            }
        }

        // Collect material constitutive laws for 2D/3D consistency check
        if (node.type && node.type.startsWith("Materials/") && node.type !== "Materials/Material Writer") {
            const m = node.outputs && node.outputs[0] ? node.getOutputData(0) : undefined;
            const lawName = m && m.Material && m.Material.constitutive_law && m.Material.constitutive_law.name;
            if (typeof lawName === "string") {
                materialLaws.push({ title: node.title, lawName, node });
            }
        }

        // Validate AnalysisStage nodes
        if (node.type && node.type.startsWith("Analysis stages/") && !node.type.includes("/Components/")) {
            const isFsi = node.type === "Analysis stages/FsiAnalysis";
            if (!node.isInputConnected(3)) {
                warnings.push(`${node.title}: Problem Data is not connected (using defaults).`);
            }
            if (!node.isInputConnected(4)) {
                const msg = `${node.title}: ${isFsi ? "Fluid Settings" : "Solver Settings"} input is not connected.`;
                errors.push(msg);
                if (Array.isArray(node.error_list)) node.error_list.push(msg);
            }
            if (isFsi && !node.isInputConnected(5)) {
                const msg = `${node.title}: Structure Settings input is not connected.`;
                errors.push(msg);
                if (Array.isArray(node.error_list)) node.error_list.push(msg);
            }

            if (val && val.problem_data && val.solver_settings) {
                const parallelType = val.problem_data.parallel_type;
                checkLinearSolverMpi(node.title, parallelType, val.solver_settings, errors, node);
                if (isFsi) {
                    checkLinearSolverMpi(node.title + " (Fluid)", parallelType, val.solver_settings.fluid_solver_settings, errors, node);
                    checkLinearSolverMpi(node.title + " (Structure)", parallelType, val.solver_settings.structure_solver_settings, errors, node);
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

    // Check 2D/3D constitutive law vs solver domain_size mismatch
    if (solverDims.length === 1) {
        const dim = solverDims[0].dim;
        for (const m of materialLaws) {
            const is2D = /(2D|PlaneStrain|PlaneStress)/.test(m.lawName);
            const is3D = /3D/.test(m.lawName);
            if (dim === 2 && is3D && !is2D) {
                const msg = `${m.title}: 3D constitutive law "${m.lawName}" does not match 2D solver "${solverDims[0].title}".`;
                errors.push(msg);
                if (Array.isArray(m.node.error_list)) m.node.error_list.push(msg);
            } else if (dim === 3 && is2D && !is3D && !m.lawName.includes("PlaneStress")) {
                const msg = `${m.title}: 2D constitutive law "${m.lawName}" does not match 3D solver "${solverDims[0].title}".`;
                warnings.push(msg);
            }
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
