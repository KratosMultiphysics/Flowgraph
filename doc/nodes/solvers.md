# Solvers

Solver nodes emit the `solver_settings` block of a stage. A solver typically consumes model-import
settings, material-import settings, a linear solver, a time-stepping scheme and (for fluids) a
formulation.

Directory: `public/js/nodes/solvers/`

## Physics solvers

| Node | Type |
| --- | --- |
| Structural Mechanics Solver | `Solvers/Structural mechanics/Structural Mechanics Solver` |
| Navier-Stokes Monolithic | `Solvers/Fluid dynamics/NavierStokesSolverMonolithic` |
| Navier-Stokes Fractional Step | `Solvers/Fluid dynamics/NavierStokesSolverFractionalStep` |
| Stokes Monolithic | `Solvers/Fluid dynamics/StokesSolverMonolithic` |
| Navier-Stokes Embedded | `Solvers/Fluid dynamics/NavierStokesEmbeddedSolver` |
| Navier-Stokes Two-Fluids | `Solvers/Fluid dynamics/NavierStokesTwoFluidsSolver` |
| Compressible Explicit Fluid | `Solvers/Fluid dynamics/NavierStokesCompressibleExplicitSolver` |
| Low-Mach Fluid | `Solvers/Fluid dynamics/NavierStokesLowMachSolver` |
| Navier-Stokes ALE | `Solvers/Fluid dynamics/NavierStokesALESolver` |
| Convection-Diffusion Solver | `Solvers/Convection-diffusion/ConvectionDiffusionSolver` |
| Potential Flow Solver | `Solvers/Potential flow/PotentialFlowSolver` |
| GeoMechanics Solver | `Solvers/GeoMechanics/GeoMechanicsSolver` |
| Shallow Water Solver | `Solvers/ShallowWater/ShallowWaterSolver` |
| DEM Solver | `Solvers/DEM/DEMSolver` |
| MPM Solver | `Solvers/MPM/MPMSolver` |
| Co-Simulation Solver | `Solvers/CoSimulation/CoSimulationSolver` |
| ROM Settings | `Solvers/ROM/ROMSolver` |
| Optimization Settings | `Solvers/Optimization/OptimizationSettings` |

![A structural solver in a graph](/screenshots/connected-graph.png)

## Linear solvers

Directory: `public/js/nodes/solvers/linear_solvers/`

Connect a linear solver into a physics solver's `linear_solver_settings` input.

**Serial** (`Solvers/Linear Solvers/Serial/…`):

| Node | Type |
| --- | --- |
| Automatic (default) | `Solvers/Linear Solvers/Serial/Automatic` |
| AMGCL | `Solvers/Linear Solvers/Serial/AMGCL` |
| BICGSTAB | `Solvers/Linear Solvers/Serial/BICGSTAB` |
| CG | `Solvers/Linear Solvers/Serial/CG` |
| GMRES | `Solvers/Linear Solvers/Serial/GMRES` |
| Deflated CG | `Solvers/Linear Solvers/Serial/DeflatedCG` |
| SparseLU | `Solvers/Linear Solvers/Serial/SparseLU` |
| Skyline LU | `Solvers/Linear Solvers/Serial/SkylineLUFactorization` |
| Pardiso LU | `Solvers/Linear Solvers/Serial/PardisoLU` |
| SuperLU | `Solvers/Linear Solvers/Serial/SuperLU` |
| Cholesky | `Solvers/Linear Solvers/Serial/Cholesky` |

**MPI** (`Solvers/Linear Solvers/MPI/…`):

| Node | Type |
| --- | --- |
| AMGCL (MPI) | `Solvers/Linear Solvers/MPI/AMGCL` |
| Amesos | `Solvers/Linear Solvers/MPI/Amesos` |
| Aztec | `Solvers/Linear Solvers/MPI/Aztec` |
| Multi-Level (ML) | `Solvers/Linear Solvers/MPI/Multi-Level` |

## Time stepping, formulations & components

| Node | Type | Purpose |
| --- | --- | --- |
| Time Stepping | `Solvers/TimeStepping` | Fixed step, adaptive CFL (`CFL_number`, min/max delta time), or JSON `time_step_table`. |
| Monolithic formulation | `Solvers/Formulations/Monolithic` | `qsvms`, `dvms`, `fic`, `vms`, `weakly_compressible`, `axisymmetric`, `p2p1` options. |
| Fractional Step formulation | `Solvers/Formulations/FractionalStep` | Fluid fractional-step stabilization options. |
| Model Import Settings | `Solvers/Components/ModelImportSettings` | `model_import_settings` (`mdpa`, `use_input_model_part`, `rest`). |
| Material Import Settings | `Solvers/Components/MaterialImportSettings` | `material_import_settings` (materials file). |
| Contact Settings | `Solvers/Components/ContactSettings` | ContactStructuralMechanics `contact_settings` (`mortar_type`). |
| FSI Coupling Settings | `Solvers/Components/FSICouplingSettings` | Partitioned FSI coupling scheme, accelerator, and mapper. |
| Load Steps | `Solvers/Components/LoadSteps` | Ramp static non-linear loads and prescribed displacements across N steps. |
