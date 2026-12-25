# Processes

Process nodes describe Kratos processes — the operations that assign boundary conditions, initial
values and flags to model parts during a simulation. They are collected into a
**[List of Processes](/nodes/io-and-utilities)** which feeds an analysis stage's `Processes` input,
ending up under `processes.boundary_conditions_process_list`.

Directory: `public/js/nodes/processes/`

## Core & generic processes

All Kratos 10.4 process nodes support an **Enabled** toggle so a boundary condition can be switched
off without deleting or unwiring it.

| Node | Type |
| --- | --- |
| Assign Scalar / Vector / Flag | `Processes/Assign*Process` |
| Assign Scalar / Vector to Elements | `Processes/AssignScalarVariableToElementsProcess`, `Processes/AssignVectorVariableToElementsProcess` |
| Fix Scalar / Vector Variable | `Processes/FixScalarVariableProcess`, `Processes/FixVectorVariableProcess` |
| Set Initial State | `Processes/SetInitialStateProcess` |
| Save Restart | `Processes/SaveRestartProcess` |
| Extrapolate Gauss to Nodes | `Processes/IntegrationValuesExtrapolationToNodesProcess` |
| Skin Detection | `Processes/SkinDetectionProcess` |
| Check Results from JSON | `Processes/FromJsonCheckResultProcess` |
| Timer Process | `Processes/TimerProcess` |
| Generic Process (custom JSON) | `Processes/GenericProcess` |

## Structural mechanics & Contact

- **Structural mechanics** (`Processes/Structural mechanics/…`): `ImposeRigidMovementProcess`,
  `ImposeZStrainProcess`, `RBE2Process`, `RBE3Process`, `LinkConstraintProcess`,
  `DistributeLoadOnSurfaceProcess`, `ProjectVectorOnSurfaceProcess`, `SetCartesianLocalAxesProcess`,
  `SetCylindricalLocalAxesProcess`, `SetSphericalLocalAxesProcess`, `SetMovingLoadProcess`,
  `AutomaticRayleighParametersComputationProcess`, `DisplacementControlWithDirectionProcess`,
  `PostprocessEigenvaluesProcess`, `CheckEigenvaluesProcess`, `EigenSolutionOutputProcess`.
- **Contact** (`Processes/Contact/…`): `ALMContactProcess`, `PenaltyContactProcess`,
  `MeshTyingProcess`.

## Fluid dynamics, Potential flow & Convection–diffusion

- **Fluid dynamics** (`Processes/Fluid dynamics/…`): `ApplyInletProcess`, `ApplyOutletProcess`,
  `ApplyNo-SlipProcess`, `ApplySlipProcess`, `ApplyWallLawProcess`, `ApplyBoussinesqForceProcess`,
  `ApplyMassFlowProcess`, `ApplyCompressibleNavierStokesBoundaryConditionsProcess`,
  `ApplyDistanceModificationProcess`.
- **Potential flow** (`Processes/Potential flow/…`): `ApplyFarFieldProcess`, `DefineWakeProcess2D`.
- **Convection–diffusion**: `Processes/ApplyThermalFaceProcess`.

## Output processes

Directory: `public/js/nodes/output_processes/`

| Node | Type |
| --- | --- |
| GiD Output | `Output processes/GiD` |
| VTK Output | `Output processes/VTK` |
| VTU Output | `Output processes/VTU` |
| JSON Output | `Output processes/JSON` |
| Point / Multiple Points / Line / CSV Output | `Output processes/PointOutput`, `MultiplePointsOutput`, `LineOutput`, `CsvPointsOutput` |
| HDF5 Output | `Output processes/HDF5` |
| EnSight Output | `Output processes/EnSight` |
| Fluid Drag / Y+ / CFL | `Output processes/Fluid dynamics/ComputeDrag`, `ComputeYPlus`, `ComputeCFL` |
| Generic Output Process | `Output processes/GenericOutputProcess` |

## Selectors & databases

Element and condition selectors (`Elem & Cond/Elements`, `Elem & Cond/Conditions`) are backed by
updated Kratos 10.4 databases in `public/js/db/elements.js` and `public/js/db/conditions.js`
covering Structural, Fluid, Convection-Diffusion, Potential Flow, GeoMechanics, Shallow Water, DEM,
and MPM.
