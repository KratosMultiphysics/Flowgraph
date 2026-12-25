/**
 * Starter templates for Kratos FlowGraph.
 * Each template is a valid Kratos 10.4 ProjectParameters.json that loads directly
 * through `graph.configure_project_parameters(...)`, guaranteeing 100% parity
 * between starter templates and the ProjectParameters importer.
 */

const FLOWGRAPH_TEMPLATES = {
    "structural_static": {
        label: "Structural Static (Non-Linear)",
        params: {
            "problem_data": {
                "problem_name": "StructuralStatic",
                "parallel_type": "OpenMP",
                "echo_level": 0,
                "start_time": 0.0,
                "end_time": 1.0
            },
            "solver_settings": {
                "solver_type": "static",
                "model_part_name": "Structure",
                "domain_size": 3,
                "echo_level": 0,
                "buffer_size": 2,
                "analysis_type": "non_linear",
                "model_import_settings": { "input_type": "mdpa", "input_filename": "Structure" },
                "material_import_settings": { "materials_filename": "StructuralMaterials.json" },
                "time_stepping": { "time_step": 0.25 },
                "convergence_criterion": "residual_criterion",
                "max_iteration": 15,
                "linear_solver_settings": { "solver_type": "LinearSolversApplication.sparse_lu" }
            },
            "processes": {
                "constraints_process_list": [
                    {
                        "python_module": "assign_vector_variable_process",
                        "kratos_module": "KratosMultiphysics",
                        "process_name": "AssignVectorVariableProcess",
                        "Parameters": {
                            "model_part_name": "Structure.DISPLACEMENT_Support",
                            "variable_name": "DISPLACEMENT",
                            "constrained": [true, true, true],
                            "value": [0.0, 0.0, 0.0],
                            "interval": [0.0, "End"]
                        }
                    }
                ],
                "loads_process_list": [
                    {
                        "python_module": "assign_vector_by_direction_to_condition_process",
                        "kratos_module": "KratosMultiphysics",
                        "process_name": "AssignVectorByDirectionToConditionProcess",
                        "Parameters": {
                            "model_part_name": "Structure.SurfaceLoad3D_Load",
                            "variable_name": "SURFACE_LOAD",
                            "modulus": 1000.0,
                            "direction": [0.0, -1.0, 0.0],
                            "interval": [0.0, "End"]
                        }
                    }
                ]
            },
            "output_processes": {
                "vtk_output": [
                    {
                        "python_module": "vtk_output_process",
                        "kratos_module": "KratosMultiphysics",
                        "process_name": "VtkOutputProcess",
                        "Parameters": {
                            "model_part_name": "Structure",
                            "output_path": "vtk_output",
                            "file_format": "binary",
                            "output_control_type": "step",
                            "output_interval": 1,
                            "nodal_solution_step_data_variables": ["DISPLACEMENT", "REACTION"],
                            "gauss_point_variables_extrapolated_to_nodes": ["VON_MISES_STRESS"]
                        }
                    }
                ]
            }
        }
    },
    "fluid_monolithic": {
        label: "Fluid Monolithic (QSVMS)",
        params: {
            "problem_data": {
                "problem_name": "FluidMonolithic",
                "parallel_type": "OpenMP",
                "echo_level": 0,
                "start_time": 0.0,
                "end_time": 5.0
            },
            "solver_settings": {
                "solver_type": "monolithic",
                "model_part_name": "FluidModelPart",
                "domain_size": 2,
                "echo_level": 0,
                "buffer_size": 3,
                "volume_model_part_name": "FluidParts_Fluid",
                "skin_parts": ["Inlet2D", "Outlet2D", "NoSlip2D"],
                "no_skin_parts": [],
                "model_import_settings": { "input_type": "mdpa", "input_filename": "FluidModelPart" },
                "material_import_settings": { "materials_filename": "FluidMaterials.json" },
                "time_stepping": { "automatic_time_step": false, "time_step": 0.05 },
                "formulation": { "element_type": "qsvms", "use_orthogonal_subscales": false, "dynamic_tau": 1.0 },
                "linear_solver_settings": { "solver_type": "amgcl", "tolerance": 1e-6, "max_iteration": 200 }
            },
            "processes": {
                "boundary_conditions_process_list": [
                    {
                        "python_module": "apply_inlet_process",
                        "kratos_module": "KratosMultiphysics.FluidDynamicsApplication",
                        "process_name": "ApplyInletProcess",
                        "Parameters": {
                            "model_part_name": "FluidModelPart.Inlet2D",
                            "variable_name": "VELOCITY",
                            "modulus": 1.0,
                            "direction": "automatic_inwards_normal",
                            "interval": [0.0, "End"]
                        }
                    },
                    {
                        "python_module": "apply_outlet_process",
                        "kratos_module": "KratosMultiphysics.FluidDynamicsApplication",
                        "process_name": "ApplyOutletProcess",
                        "Parameters": {
                            "model_part_name": "FluidModelPart.Outlet2D",
                            "variable_name": "PRESSURE",
                            "value": 0.0,
                            "interval": [0.0, "End"]
                        }
                    },
                    {
                        "python_module": "apply_noslip_process",
                        "kratos_module": "KratosMultiphysics.FluidDynamicsApplication",
                        "process_name": "ApplyNoSlipProcess",
                        "Parameters": {
                            "model_part_name": "FluidModelPart.NoSlip2D"
                        }
                    }
                ]
            },
            "output_processes": {
                "vtk_output": [
                    {
                        "python_module": "vtk_output_process",
                        "kratos_module": "KratosMultiphysics",
                        "process_name": "VtkOutputProcess",
                        "Parameters": {
                            "model_part_name": "FluidModelPart",
                            "output_path": "vtk_output",
                            "file_format": "binary",
                            "output_control_type": "step",
                            "output_interval": 1,
                            "nodal_solution_step_data_variables": ["VELOCITY", "PRESSURE"]
                        }
                    }
                ]
            }
        }
    },
    "convection_diffusion": {
        label: "Convection-Diffusion (Thermal)",
        params: {
            "problem_data": {
                "problem_name": "ThermalCase",
                "parallel_type": "OpenMP",
                "echo_level": 0,
                "start_time": 0.0,
                "end_time": 10.0
            },
            "solver_settings": {
                "solver_type": "transient",
                "analysis_type": "linear",
                "model_part_name": "ThermalModelPart",
                "domain_size": 2,
                "echo_level": 0,
                "model_import_settings": { "input_type": "mdpa", "input_filename": "ThermalModelPart" },
                "material_import_settings": { "materials_filename": "ThermalMaterials.json" },
                "time_stepping": { "time_step": 0.5 },
                "linear_solver_settings": { "solver_type": "amgcl" }
            },
            "processes": {
                "constraints_process_list": [
                    {
                        "python_module": "assign_scalar_variable_process",
                        "kratos_module": "KratosMultiphysics",
                        "process_name": "AssignScalarVariableProcess",
                        "Parameters": {
                            "model_part_name": "ThermalModelPart.HotWall",
                            "variable_name": "TEMPERATURE",
                            "value": 350.0,
                            "constrained": true,
                            "interval": [0.0, "End"]
                        }
                    }
                ]
            },
            "output_processes": {
                "vtk_output": [
                    {
                        "python_module": "vtk_output_process",
                        "kratos_module": "KratosMultiphysics",
                        "process_name": "VtkOutputProcess",
                        "Parameters": {
                            "model_part_name": "ThermalModelPart",
                            "output_path": "vtk_output",
                            "nodal_solution_step_data_variables": ["TEMPERATURE"]
                        }
                    }
                ]
            }
        }
    },
    "geomechanics_upw": {
        label: "GeoMechanics (U-Pw Quasi-Static)",
        params: {
            "problem_data": {
                "problem_name": "GeoMechanicsCase",
                "parallel_type": "OpenMP",
                "echo_level": 0,
                "start_time": 0.0,
                "end_time": 1.0
            },
            "solver_settings": {
                "solver_type": "U_Pw",
                "solution_type": "Quasi-Static",
                "model_part_name": "PorousDomain",
                "domain_size": 2,
                "model_import_settings": { "input_type": "mdpa", "input_filename": "PorousDomain" },
                "material_import_settings": { "materials_filename": "MaterialParameters.json" },
                "time_stepping": { "time_step": 0.1 },
                "linear_solver_settings": { "solver_type": "LinearSolversApplication.sparse_lu" }
            },
            "processes": {},
            "output_processes": {
                "gid_output": [
                    {
                        "python_module": "gid_output_process",
                        "kratos_module": "KratosMultiphysics",
                        "process_name": "GiDOutputProcess",
                        "Parameters": {
                            "model_part_name": "PorousDomain",
                            "output_name": "geomechanics",
                            "postprocess_parameters": {
                                "result_file_configuration": {
                                    "output_control_type": "step",
                                    "output_interval": 1,
                                    "nodal_results": ["DISPLACEMENT", "WATER_PRESSURE"],
                                    "gauss_point_results": ["CAUCHY_STRESS_TENSOR"]
                                }
                            }
                        }
                    }
                ]
            }
        }
    }
};

window.FLOWGRAPH_TEMPLATES = FLOWGRAPH_TEMPLATES;
