/**
 * Kratos ProjectParameters.json -> FlowGraph importer.
 * Supports both standard single-stage ProjectParameters.json
 * (`{ problem_data, solver_settings, processes, output_processes, modelers }`)
 * and multi-stage Orchestrator JSON (`{ orchestrator, stages }`),
 * including round-trip integration with VSCode-MDPA-Preview's vscode-bridge.js.
 */

const NODE_COLUMNS = {
    "linear_solver_settings": 0,
    "velocity_linear_solver_settings": 0,
    "pressure_linear_solver_settings": 0,
    "model_import_settings": 0,
    "material_import_settings": 0,
    "time_stepping": 0,
    "formulation": 0,
    "contact_settings": 0,
    "process": 0,
    "output_process": 0,
    "modeler": 0,
    "problem_data": 1,
    "solver_settings": 1,
    "process_list": 1,
    "output_process_list": 1,
    "modeler_list": 1,
    "stage": 2,
    "orchestrator": 3,
    "export": 4
};

const STAGE_MODULE_TO_NODE = {
    "convection_diffusion_analysis": "Analysis stages/ConvectionDiffusionAnalysis",
    "fluid_dynamics_analysis": "Analysis stages/FluidDynamicsAnalysis",
    "fsi_analysis": "Analysis stages/FsiAnalysis",
    "potential_flow_analysis": "Analysis stages/PotentialFlowAnalysis",
    "structural_mechanics_analysis": "Analysis stages/StructuralMechanicsAnalysis",
    "geomechanics_analysis": "Analysis stages/GeoMechanicsAnalysis",
    "shallow_water_analysis": "Analysis stages/ShallowWaterAnalysis",
    "DEM_analysis_stage": "Analysis stages/DEMAnalysisStage",
    "dem_analysis_stage": "Analysis stages/DEMAnalysisStage",
    "mpm_analysis": "Analysis stages/MPMAnalysis",
    "co_simulation_analysis": "Analysis stages/CoSimulationAnalysis",
    "rom_analysis": "Analysis stages/ROMAnalysis",
    "optimization_analysis": "Analysis stages/OptimizationAnalysis"
};

const PROCESS_MODULE_TO_NODE = {
    // Core
    "assign_flag_process": "Processes/AssignFlagProcess",
    "assign_scalar_variable_process": "Processes/AssignScalarVariableProcess",
    "assign_scalar_variable_to_conditions_process": "Processes/AssignScalarVariableToConditionsProcess",
    "assign_scalar_variable_to_elements_process": "Processes/AssignScalarVariableToElementsProcess",
    "assign_vector_by_direction_process": "Processes/AssignVectorByDirectionProcess",
    "assign_vector_by_direction_to_condition_process": "Processes/AssignVectorByDirectionToConditionProcess",
    "assign_vector_variable_process": "Processes/AssignVectorVariableProcess",
    "assign_vector_variable_to_conditions_process": "Processes/AssignVectorVariableToConditionsProcess",
    "assign_vector_variable_to_elements_process": "Processes/AssignVectorVariableToElementsProcess",
    "fix_scalar_variable_process": "Processes/FixScalarVariableProcess",
    "fix_vector_variable_process": "Processes/FixVectorVariableProcess",
    "set_initial_state_process": "Processes/SetInitialStateProcess",
    "save_restart_process": "Processes/SaveRestartProcess",
    "integration_values_extrapolation_to_nodes_process": "Processes/IntegrationValuesExtrapolationToNodesProcess",
    "skin_detection_process": "Processes/SkinDetectionProcess",
    "from_json_check_result_process": "Processes/FromJsonCheckResultProcess",
    "timer_process": "Processes/TimerProcess",
    // Convection-Diffusion
    "apply_thermal_face_process": "Processes/ApplyThermalFaceProcess",
    // Fluid
    "apply_inlet_process": "Processes/Fluid dynamics/ApplyInletProcess",
    "apply_noslip_process": "Processes/Fluid dynamics/ApplyNo-SlipProcess",
    "apply_outlet_process": "Processes/Fluid dynamics/ApplyOutletProcess",
    "apply_slip_process": "Processes/Fluid dynamics/ApplySlipProcess",
    "apply_wall_law_process": "Processes/Fluid dynamics/ApplyWallLawProcess",
    "apply_boussinesq_force_process": "Processes/Fluid dynamics/ApplyBoussinesqForceProcess",
    "apply_mass_flow_process": "Processes/Fluid dynamics/ApplyMassFlowProcess",
    "apply_compressible_navier_stokes_boundary_conditions_process": "Processes/Fluid dynamics/ApplyCompressibleNavierStokesBoundaryConditionsProcess",
    "apply_distance_modification_process": "Processes/Fluid dynamics/ApplyDistanceModificationProcess",
    // Potential Flow
    "apply_far_field_process": "Processes/Potential flow/ApplyFarFieldProcess",
    "apply_far_field_and_wake_process": "Processes/Potential flow/ApplyFarFieldProcess",
    "define_wake_process_2d": "Processes/Potential flow/DefineWakeProcess2D",
    // Structural Mechanics
    "impose_rigid_movement_process": "Processes/Structural mechanics/ImposeRigidMovementProcess",
    "impose_z_strain_process": "Processes/Structural mechanics/ImposeZStrainProcess",
    "RBE2_process": "Processes/Structural mechanics/RBE2Process",
    "RBE3_process": "Processes/Structural mechanics/RBE3Process",
    "link_constraint_process": "Processes/Structural mechanics/LinkConstraintProcess",
    "distribute_load_on_surface_process": "Processes/Structural mechanics/DistributeLoadOnSurfaceProcess",
    "project_vector_on_surface_process": "Processes/Structural mechanics/ProjectVectorOnSurfaceProcess",
    "set_cartesian_local_axes_process": "Processes/Structural mechanics/SetCartesianLocalAxesProcess",
    "set_cylindrical_local_axes_process": "Processes/Structural mechanics/SetCylindricalLocalAxesProcess",
    "set_spherical_local_axes_process": "Processes/Structural mechanics/SetSphericalLocalAxesProcess",
    "set_moving_load_process": "Processes/Structural mechanics/SetMovingLoadProcess",
    "automatic_rayleigh_parameters_computation_process": "Processes/Structural mechanics/AutomaticRayleighParametersComputationProcess",
    "displacement_control_with_direction_process": "Processes/Structural mechanics/DisplacementControlWithDirectionProcess",
    "postprocess_eigenvalues_process": "Processes/Structural mechanics/PostprocessEigenvaluesProcess",
    "check_eigenvalues_process": "Processes/Structural mechanics/CheckEigenvaluesProcess",
    "eigen_solution_output_process": "Processes/Structural mechanics/EigenSolutionOutputProcess",
    // Contact
    "alm_contact_process": "Processes/Contact/ALMContactProcess",
    "penalty_contact_process": "Processes/Contact/PenaltyContactProcess",
    "mesh_tying_process": "Processes/Contact/MeshTyingProcess"
};

const OUTPUT_MODULE_TO_NODE = {
    "gid_output_process": "Output processes/GiD",
    "vtk_output_process": "Output processes/VTK",
    "vtu_output_process": "Output processes/VTU",
    "json_output_process": "Output processes/JSON",
    "point_output_process": "Output processes/PointOutput",
    "multiple_points_output_process": "Output processes/MultiplePointsOutput",
    "line_output_process": "Output processes/LineOutput",
    "csv_points_output_process": "Output processes/CsvPointsOutput",
    "single_mesh_temporal_output_process": "Output processes/HDF5",
    "hdf5_output": "Output processes/HDF5",
    "ensight_output_process": "Output processes/EnSight",
    "compute_drag_process": "Output processes/Fluid dynamics/ComputeDrag",
    "compute_body_fitted_flow_forces_and_moments_process": "Output processes/Fluid dynamics/ComputeDrag",
    "compute_y_plus_process": "Output processes/Fluid dynamics/ComputeYPlus",
    "compute_cfl_process": "Output processes/Fluid dynamics/ComputeCFL",
    "compute_pressure_coefficient_process": "Output processes/Fluid dynamics/ComputePressureCoefficient",
    "compute_aerodynamic_coefficients_process": "Output processes/Fluid dynamics/ComputeAerodynamicCoefficients"
};

const CSV_STRING_ARRAY_KEYS = new Set([
    "nodal_results",
    "gauss_point_results",
    "nodal_solution_step_data_variables",
    "nodal_data_value_variables",
    "element_data_value_variables",
    "condition_data_value_variables",
    "gauss_point_variables_extrapolated_to_nodes",
    "output_variables",
    "nodal_variables",
    "list_of_variables",
    "check_variables"
]);

function safeCreateNode(type) {
    if (!type || !LiteGraph.registered_node_types[type]) {
        return null;
    }
    return LiteGraph.createNode(type);
}

class KratosProblemParametersBuilder {
    constructor(graph, data) {
        this.graph = graph;
        this.data = data;
        this.nodes = {};
        this.ppnodes = [
            "problem_data",
            "solver_settings",
            "linear_solver_settings",
            "velocity_linear_solver_settings",
            "pressure_linear_solver_settings",
            "model_import_settings",
            "material_import_settings",
            "time_stepping",
            "formulation",
            "contact_settings"
        ];
        this.node_y_stack = {};
    }

    /**
     * Restores the values of the node and its widgets from a Kratos JSON object.
     */
    loadFromProjectParameters(node, key, value) {
        if (!node || !value || typeof value !== "object") return;

        const widgetMap = {};
        for (const w of (node.widgets || [])) {
            if (w && w.options && w.options.property) {
                widgetMap[w.options.property] = w;
            }
        }

        // Flatten well-known nested solver/output settings into node properties
        const flat = Object.assign({}, value);
        if (value.solving_strategy_settings && value.solving_strategy_settings.type) {
            flat["solving_strategy_type"] = value.solving_strategy_settings.type;
        }
        if (value.builder_and_solver_settings && value.builder_and_solver_settings.type) {
            flat["builder_and_solver_type"] = value.builder_and_solver_settings.type;
        }
        if (value.output_file_settings && value.output_file_settings.file_name) {
            flat["file_name"] = value.output_file_settings.file_name;
        }
        if (value.file_settings && value.file_settings.file_name) {
            flat["file_name"] = value.file_settings.file_name;
        }
        if (value.nodal_solution_step_data_settings && value.nodal_solution_step_data_settings.list_of_variables) {
            flat["nodal_variables"] = value.nodal_solution_step_data_settings.list_of_variables;
        }
        if (value.output_time_settings && value.output_time_settings.step_frequency !== undefined) {
            flat["output_step"] = value.output_time_settings.step_frequency;
        }

        for (const [_key, _value] of Object.entries(flat)) {
            if (_value === undefined) continue;
            const isCsvArray = CSV_STRING_ARRAY_KEYS.has(_key) && Array.isArray(_value) && _value.every(x => typeof x === "string");
            const formattedForWidget = isCsvArray
                ? _value.join(", ")
                : (typeof _value === "object" && _value !== null ? JSON.stringify(_value) : _value);

            if (node.properties && (_key in node.properties || typeof _value !== "object")) {
                node.properties[_key] = isCsvArray && typeof node.properties[_key] === "string"
                    ? formattedForWidget
                    : (Array.isArray(_value) || (typeof _value === "object" && _value !== null)
                        ? JSON.parse(JSON.stringify(_value))
                        : _value);
            }
            if (_key in widgetMap) {
                widgetMap[_key].value = formattedForWidget;
            }
            if (node[_key] && typeof node[_key] === "object" && "value" in node[_key]) {
                node[_key].value = formattedForWidget;
            }
        }
    }

    inferStageNodeType(stageSettings) {
        if (stageSettings && stageSettings.analysis_stage) {
            const mod = stageSettings.analysis_stage.split(".").slice(-1)[0];
            if (STAGE_MODULE_TO_NODE[mod] && LiteGraph.registered_node_types[STAGE_MODULE_TO_NODE[mod]]) {
                return STAGE_MODULE_TO_NODE[mod];
            }
            const camel = mod
                .split("_")
                .map(s => s ? s.charAt(0).toUpperCase() + s.slice(1) : "")
                .join("");
            const candidate = "Analysis stages/" + camel;
            if (LiteGraph.registered_node_types[candidate]) {
                return candidate;
            }
        }

        const solver = (stageSettings && stageSettings.solver_settings) || {};
        const st = String(solver.solver_type || "").toLowerCase();
        const mp = String(solver.model_part_name || "").toLowerCase();

        if (solver.fluid_solver_settings && solver.structure_solver_settings) {
            return "Analysis stages/FsiAnalysis";
        }
        if (st === "monolithic" || st === "fractional_step" || st === "stokes" || st === "embedded" || st === "two_fluids" || st === "compressible_explicit" || st === "low_mach" || st === "ale_fluid") {
            return "Analysis stages/FluidDynamicsAnalysis";
        }
        if (st === "potential_flow" || st === "compressible_potential_flow") {
            return "Analysis stages/PotentialFlowAnalysis";
        }
        if (st === "stationary" || st === "transient" || st === "conjugate_heat_transfer" || st === "thermallycoupled" || st === "thermomechanicallycoupled" || solver.convection_diffusion_variables) {
            return "Analysis stages/ConvectionDiffusionAnalysis";
        }
        if (st.includes("geo") || st === "u_pw" || st === "pw" || mp.includes("porous")) {
            return "Analysis stages/GeoMechanicsAnalysis";
        }
        if (st.includes("shallow") || st === "boussinesq" || mp.includes("shallow")) {
            return "Analysis stages/ShallowWaterAnalysis";
        }
        if (st.includes("dem") || mp.includes("spheres")) {
            return "Analysis stages/DEMAnalysisStage";
        }
        if (st.includes("mpm") || mp.includes("mpm")) {
            return "Analysis stages/MPMAnalysis";
        }
        if (st.startsWith("coupled_solvers.")) {
            return "Analysis stages/CoSimulationAnalysis";
        }
        if (st === "rom_solver") {
            return "Analysis stages/ROMAnalysis";
        }
        if (st.startsWith("algorithm_")) {
            return "Analysis stages/OptimizationAnalysis";
        }
        if (st === "static" || st === "dynamic" || st === "eigen_value" || st === "harmonic_analysis" || st === "prebuckling" || st === "formfinding" || mp.includes("structure")) {
            return "Analysis stages/StructuralMechanicsAnalysis";
        }

        return "Analysis stages/Base/AnalysisStage";
    }

    deduceNode(key, value, parentStageType, parentValue) {
        const isMPI = this._currentParallelType === "MPI";
        switch (key) {
            case "problem_data":
                return "Analysis stages/Components/ProblemData";
            case "solver_settings": {
                const st = String((value && value.solver_type) || "").toLowerCase();
                if (st === "fractional_step") return "Solvers/Fluid dynamics/NavierStokesSolverFractionalStep";
                if (st === "monolithic" || st === "vms_monolithic") return "Solvers/Fluid dynamics/NavierStokesSolverMonolithic";
                if (st === "stokes") return "Solvers/Fluid dynamics/StokesSolverMonolithic";
                if (st === "embedded") return "Solvers/Fluid dynamics/NavierStokesEmbeddedSolver";
                if (st === "two_fluids") return "Solvers/Fluid dynamics/NavierStokesTwoFluidsSolver";
                if (st === "compressible_explicit") return "Solvers/Fluid dynamics/NavierStokesCompressibleExplicitSolver";
                if (st === "low_mach") return "Solvers/Fluid dynamics/NavierStokesLowMachSolver";
                if (st === "ale_fluid") return "Solvers/Fluid dynamics/NavierStokesALESolver";
                if (st === "potential_flow" || st === "compressible_potential_flow") return "Solvers/Potential flow/PotentialFlowSolver";
                if (st === "stationary" || st === "transient" || (value && value.convection_diffusion_variables)) return "Solvers/Convection-diffusion/ConvectionDiffusionSolver";
                if (st.startsWith("coupled_solvers.")) return "Solvers/CoSimulation/CoSimulationSolver";
                if (st === "rom_solver") return "Solvers/ROM/ROMSolver";
                if (st.startsWith("algorithm_")) return "Solvers/Optimization/OptimizationSettings";
                if (st === "u_pw" || st === "pw" || parentStageType === "Analysis stages/GeoMechanicsAnalysis") return "Solvers/GeoMechanics/GeoMechanicsSolver";
                if (st.includes("shallow") || st === "boussinesq" || parentStageType === "Analysis stages/ShallowWaterAnalysis") return "Solvers/ShallowWater/ShallowWaterSolver";
                if (st.includes("dem") || parentStageType === "Analysis stages/DEMAnalysisStage") return "Solvers/DEM/DEMSolver";
                if (parentStageType === "Analysis stages/MPMAnalysis") return "Solvers/MPM/MPMSolver";
                if (st === "static" || st === "dynamic" || st === "eigen_value" || st === "harmonic_analysis" || st === "prebuckling" || st === "formfinding") {
                    return "Solvers/Structural mechanics/Structural Mechanics Solver";
                }
                if (typeof warn === "function") {
                    warn(`Unregistered solver_type "${value && value.solver_type}"`);
                }
                return undefined;
            }
            case "linear_solver_settings":
            case "velocity_linear_solver_settings":
            case "pressure_linear_solver_settings": {
                const st = String((value && value.solver_type) || "");
                if (!st) return "Solvers/Linear Solvers/Serial/Automatic";
                if (st === "amgcl") return isMPI ? "Solvers/Linear Solvers/MPI/AMGCL" : "Solvers/Linear Solvers/Serial/AMGCL";
                if (st === "bicgstab") return "Solvers/Linear Solvers/Serial/BICGSTAB";
                if (st === "cg") return "Solvers/Linear Solvers/Serial/CG";
                if (st === "LinearSolversApplication.sparse_lu" || st === "sparse_lu") return "Solvers/Linear Solvers/Serial/SparseLU";
                if (st === "skyline_lu_factorization") return "Solvers/Linear Solvers/Serial/SkylineLUFactorization";
                if (st === "LinearSolversApplication.pardiso_lu" || st === "pardiso_lu") return "Solvers/Linear Solvers/Serial/PardisoLU";
                if (st === "LinearSolversApplication.super_lu" || st === "super_lu") return "Solvers/Linear Solvers/Serial/SuperLU";
                if (st === "LinearSolversApplication.cholesky" || st === "cholesky") return "Solvers/Linear Solvers/Serial/Cholesky";
                if (st === "gmres") return "Solvers/Linear Solvers/Serial/GMRES";
                if (st === "deflated_cg") return "Solvers/Linear Solvers/Serial/DeflatedCG";
                if (st === "amesos" || st === "klu" || st === "super_lu_dist" || st === "mumps") return "Solvers/Linear Solvers/MPI/Amesos";
                if (st === "aztec") return "Solvers/Linear Solvers/MPI/Aztec";
                if (st === "multi_level") return "Solvers/Linear Solvers/MPI/Multi-Level";
                return undefined;
            }
            case "model_import_settings":
                return "Solvers/Components/ModelImportSettings";
            case "material_import_settings":
                return "Solvers/Components/MaterialImportSettings";
            case "contact_settings":
                return "Solvers/Components/ContactSettings";
            case "time_stepping":
                return "Solvers/TimeStepping";
            case "formulation":
                if (parentValue && String(parentValue.solver_type || "").toLowerCase() === "fractional_step") {
                    return "Solvers/Formulations/FractionalStep";
                }
                if (value && value.element_type) {
                    return "Solvers/Formulations/Monolithic";
                }
                return undefined;
            default:
                return undefined;
        }
    }

    calculateNodePosition(key, node) {
        const xCoord = NODE_COLUMNS[key] !== undefined ? NODE_COLUMNS[key] : 0;
        const width = (LiteGraph.NODE_WIDTH || 180) + (LiteGraph.NODE_WIDTH_MARGIN || 60) + 80;
        const margin = 40;

        node.pos[0] = 60 + xCoord * width;
        node.pos[1] = this.node_y_stack[xCoord] || 80;

        const h = (node.size && node.size[1]) ? node.size[1] : 120;
        this.node_y_stack[xCoord] = node.pos[1] + h + margin;
    }

    connectByTypeOrName(srcNode, dstNode, key) {
        if (!srcNode || !dstNode || !dstNode.inputs) return;
        let idx = dstNode.inputs.findIndex(slot => slot.type === key);
        if (idx === -1 && key === "time_stepping") {
            idx = dstNode.inputs.findIndex(slot => slot.type === "time");
        }
        if (idx === -1 && (key === "velocity_linear_solver_settings" || key === "pressure_linear_solver_settings")) {
            const needle = key.startsWith("velocity") ? "velocity" : "pressure";
            idx = dstNode.inputs.findIndex(slot =>
                slot.type === key ||
                (slot.type === "linear_solver_settings" && slot.name.toLowerCase().includes(needle))
            );
        }
        if (idx !== -1) {
            srcNode.connect(0, dstNode, idx);
        }
    }

    processNodeJson(key, value, prevNode, parentStageType, parentValue) {
        if (!value || typeof value !== "object") return null;
        const nodeType = this.deduceNode(key, value, parentStageType, parentValue);
        if (!nodeType) return null;

        const node = safeCreateNode(nodeType);
        if (!node) return null;

        this.loadFromProjectParameters(node, key, value);
        node.size = node.computeSize();
        this.calculateNodePosition(key, node);
        this.nodes[key] = node;
        this.graph.add(node, true);

        if (prevNode) {
            this.connectByTypeOrName(node, prevNode, key);
        }

        for (const [_key, _value] of Object.entries(value)) {
            if (this.ppnodes.includes(_key) && _value && typeof _value === "object" && Object.keys(_value).length > 0) {
                this.processNodeJson(_key, _value, node, parentStageType, value);
            }
        }
        return node;
    }

    importProcesses(processesObj, stageNode) {
        if (!processesObj || typeof processesObj !== "object") return;
        const groupKeys = Object.keys(processesObj).filter(k => Array.isArray(processesObj[k]) && processesObj[k].length > 0);
        if (groupKeys.length === 0) return;

        const masterList = safeCreateNode("Lists/Processes");
        if (!masterList) return;
        if (masterList.scaling_type) masterList.scaling_type.value = false;
        if (masterList.process_list) masterList.process_list.disabled = true;
        this.calculateNodePosition("process_list", masterList);
        this.graph.add(masterList, true);

        let masterSlot = 0;
        for (const groupKey of groupKeys) {
            const entries = processesObj[groupKey];
            const groupNode = safeCreateNode("Lists/Processes");
            if (!groupNode) continue;
            if (groupNode.scaling_type) groupNode.scaling_type.value = true;
            if (groupNode.process_list) {
                groupNode.process_list.disabled = false;
                groupNode.process_list.value = groupKey;
            }
            this.calculateNodePosition("process_list", groupNode);
            this.graph.add(groupNode, true);

            let slotIdx = 0;
            for (const entry of entries) {
                const mod = entry.python_module || "";
                let nodeType = PROCESS_MODULE_TO_NODE[mod];
                if (!nodeType || !LiteGraph.registered_node_types[nodeType]) {
                    nodeType = LiteGraph.registered_node_types["Processes/GenericProcess"]
                        ? "Processes/GenericProcess"
                        : null;
                }
                if (!nodeType) continue;
                const procNode = safeCreateNode(nodeType);
                if (!procNode) continue;

                if (nodeType === "Processes/GenericProcess") {
                    this.loadFromProjectParameters(procNode, "process", {
                        python_module: entry.python_module || "",
                        kratos_module: entry.kratos_module || "KratosMultiphysics",
                        process_name: entry.process_name || "",
                        parameters_json: JSON.stringify(entry.Parameters || {}, null, 2)
                    });
                } else {
                    this.loadFromProjectParameters(procNode, "process", entry.Parameters || {});
                }
                procNode.size = procNode.computeSize();
                this.calculateNodePosition("process", procNode);
                this.graph.add(procNode, true);

                while (groupNode.inputs.length <= slotIdx) {
                    groupNode.addInput("In" + groupNode.inputs.length, "process_list");
                }
                procNode.connect(0, groupNode, slotIdx++);
            }

            while (masterList.inputs.length <= masterSlot) {
                masterList.addInput("In" + masterList.inputs.length, "process_list");
            }
            groupNode.connect(0, masterList, masterSlot++);
        }

        const stageProcSlot = stageNode.inputs.findIndex(s => s.type === "process_list");
        if (stageProcSlot !== -1) {
            masterList.connect(0, stageNode, stageProcSlot);
        }
    }

    importOutputProcesses(outputObj, stageNode) {
        if (!outputObj || typeof outputObj !== "object") return;
        const groupKeys = Object.keys(outputObj).filter(k => Array.isArray(outputObj[k]) && outputObj[k].length > 0);
        if (groupKeys.length === 0) return;

        const outList = safeCreateNode("Lists/Output processes");
        if (!outList) return;
        this.calculateNodePosition("output_process_list", outList);
        this.graph.add(outList, true);

        let slotIdx = 0;
        for (const groupKey of groupKeys) {
            for (const entry of outputObj[groupKey]) {
                const mod = entry.python_module || "";
                let nodeType = OUTPUT_MODULE_TO_NODE[mod];
                if (!nodeType || !LiteGraph.registered_node_types[nodeType]) {
                    nodeType = LiteGraph.registered_node_types["Output processes/GenericOutputProcess"]
                        ? "Output processes/GenericOutputProcess"
                        : null;
                }
                if (!nodeType) continue;
                const outNode = safeCreateNode(nodeType);
                if (!outNode) continue;

                if (nodeType === "Output processes/GenericOutputProcess") {
                    this.loadFromProjectParameters(outNode, "output_process", {
                        python_module: entry.python_module || "",
                        kratos_module: entry.kratos_module || "KratosMultiphysics",
                        process_name: entry.process_name || "",
                        parameters_json: JSON.stringify(entry.Parameters || {}, null, 2)
                    });
                } else {
                    const params = entry.Parameters || {};
                    this.loadFromProjectParameters(outNode, "output_process", params);
                    if (params.postprocess_parameters && params.postprocess_parameters.result_file_configuration) {
                        const rfc = params.postprocess_parameters.result_file_configuration;
                        this.loadFromProjectParameters(outNode, "output_process", rfc);
                        if (rfc.gidpost_flags) {
                            this.loadFromProjectParameters(outNode, "output_process", rfc.gidpost_flags);
                        }
                    }
                }
                outNode.size = outNode.computeSize();
                this.calculateNodePosition("output_process", outNode);
                this.graph.add(outNode, true);

                while (outList.inputs.length <= slotIdx) {
                    outList.addInput("In" + outList.inputs.length, "output_process_list");
                }
                outNode.connect(0, outList, slotIdx++);
            }
        }

        const stageOutSlot = stageNode.inputs.findIndex(s => s.type === "output_process_list");
        if (stageOutSlot !== -1) {
            outList.connect(0, stageNode, stageOutSlot);
        }
    }

    importModelers(modelersArr, stageNode) {
        if (!Array.isArray(modelersArr) || modelersArr.length === 0) return;
        const modList = safeCreateNode("Modelers/ModelersList");
        if (!modList) return;
        this.calculateNodePosition("modeler_list", modList);
        this.graph.add(modList, true);

        let slotIdx = 0;
        for (const entry of modelersArr) {
            const name = String(entry.name || entry.modeler_name || entry.python_module || "");
            let nodeType = null;
            if (name.includes("ImportMDPAModeler") || name.includes("import_mdpa")) nodeType = "Modelers/Import MDPA";
            else if (name.includes("ImportObjModeler") || name.includes("import_obj")) nodeType = "Modelers/Import OBJ";
            else if (name.includes("MmgModeler") || name.includes("mmg_modeler")) nodeType = "Modelers/MMG Remeshing";
            else if (name.includes("DeleteModelPartsModeler") || name.includes("delete_model_parts")) nodeType = "Modelers/Delete model part";
            else if (name.includes("CreateEntitiesFromGeometriesModeler") || name.includes("create_entities_from_geometries")) nodeType = "Modelers/Create entities from geometries";

            const modNode = safeCreateNode(nodeType);
            if (!modNode) continue;
            this.loadFromProjectParameters(modNode, "modeler", entry.parameters || entry.settings || {});
            modNode.size = modNode.computeSize();
            this.calculateNodePosition("modeler", modNode);
            this.graph.add(modNode, true);

            while (modList.inputs.length <= slotIdx) {
                modList.addInput("In" + modList.inputs.length, "modeler_list");
            }
            modNode.connect(0, modList, slotIdx++);
        }

        const stageModSlot = stageNode.inputs.findIndex(s => s.type === "modeler_list");
        if (stageModSlot !== -1) {
            modList.connect(0, stageNode, stageModSlot);
        }
    }

    attachExportAndViewer(tailNode) {
        if (!tailNode) return;
        const exportNode = safeCreateNode("IO/DownloadProblem");
        if (exportNode) {
            this.calculateNodePosition("export", exportNode);
            this.graph.add(exportNode, true);
            tailNode.connect(0, exportNode, 0);
        }
        const viewNode = safeCreateNode("IO/JSONView");
        if (viewNode) {
            this.calculateNodePosition("export", viewNode);
            this.graph.add(viewNode, true);
            tailNode.connect(0, viewNode, 0);
        }
    }

    processOrchestrator() {
        const rawName = (this.data.orchestrator && this.data.orchestrator.name) || "SequentialOrchestrator";
        const shortName = rawName.split(".").slice(-1)[0];
        const orchestratorType = LiteGraph.registered_node_types["Orchestrators/" + shortName]
            ? "Orchestrators/" + shortName
            : "Orchestrators/SequentialOrchestrator";

        const orchestratorNode = safeCreateNode(orchestratorType);
        if (!orchestratorNode) return null;

        if (this.data.orchestrator && this.data.orchestrator.settings) {
            this.loadFromProjectParameters(orchestratorNode, "orchestrator", this.data.orchestrator.settings);
        }
        this.calculateNodePosition("orchestrator", orchestratorNode);
        this.nodes["orchestrator"] = orchestratorNode;
        this.graph.add(orchestratorNode, true);
        return orchestratorNode;
    }

    processStages() {
        let prevStageNode = null;
        for (const [name, value] of Object.entries(this.data.stages || {})) {
            const stageNode = this.processStage(name, value.stage_settings || value, true);
            if (stageNode) {
                if (prevStageNode) {
                    prevStageNode.connect(0, stageNode, 0);
                }
                prevStageNode = stageNode;
            }
        }
        if (prevStageNode && this.nodes["orchestrator"]) {
            prevStageNode.connect(0, this.nodes["orchestrator"], 0);
            this.attachExportAndViewer(this.nodes["orchestrator"]);
        } else if (prevStageNode) {
            this.attachExportAndViewer(prevStageNode);
        }
    }

    processSingleStage() {
        const stageNode = this.processStage("", this.data, false);
        if (stageNode) {
            this.attachExportAndViewer(stageNode);
        }
    }

    processStage(name, stageSettings, isMultiStage) {
        this._currentParallelType = (stageSettings.problem_data && stageSettings.problem_data.parallel_type) || "OpenMP";
        const stageType = this.inferStageNodeType(stageSettings);
        const stageNode = safeCreateNode(stageType);
        if (!stageNode) return null;

        if (stageNode._name && name) {
            stageNode._name.value = name;
        }
        if (stageNode._output_mode) {
            stageNode._output_mode.value = isMultiStage ? "multi_stage" : "single_stage";
            if (stageNode.properties) {
                stageNode.properties.output_mode = stageNode._output_mode.value;
            }
        }

        this.calculateNodePosition("stage", stageNode);
        this.nodes["stageSettings"] = stageNode;
        this.graph.add(stageNode, true);

        for (const [_key, _value] of Object.entries(stageSettings)) {
            if (this.ppnodes.includes(_key) && _value && typeof _value === "object") {
                this.processNodeJson(_key, _value, stageNode, stageType, stageSettings);
            }
        }

        if (stageSettings.processes) {
            this.importProcesses(stageSettings.processes, stageNode);
        }
        if (stageSettings.output_processes) {
            this.importOutputProcesses(stageSettings.output_processes, stageNode);
        }
        if (stageSettings.modelers) {
            this.importModelers(stageSettings.modelers, stageNode);
        }

        return stageNode;
    }
}

/**
 * Configure a graph from a Kratos ProjectParameters.json object (single-stage or multi-stage).
 */
LGraph.prototype.configure_project_parameters = function(data) {
    if (!data || typeof data !== "object") return false;
    this.clear();
    const builder = new KratosProblemParametersBuilder(this, data);

    if (data.orchestrator && data.stages) {
        builder.processOrchestrator();
        builder.processStages();
    } else if (data.problem_data || data.solver_settings) {
        builder.processSingleStage();
    } else {
        return false;
    }

    this.runStep();
    return true;
};