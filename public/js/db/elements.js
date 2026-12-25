const STRUCTURAL_ELEMENTS = [
    "SmallDisplacementElement2D3N", "SmallDisplacementElement2D4N", "SmallDisplacementElement2D6N", "SmallDisplacementElement2D8N", "SmallDisplacementElement2D9N",
    "SmallDisplacementElement3D4N", "SmallDisplacementElement3D6N", "SmallDisplacementElement3D8N", "SmallDisplacementElement3D10N", "SmallDisplacementElement3D15N", "SmallDisplacementElement3D20N", "SmallDisplacementElement3D27N",
    "TotalLagrangianElement2D3N", "TotalLagrangianElement2D4N", "TotalLagrangianElement2D6N", "TotalLagrangianElement2D8N",
    "TotalLagrangianElement3D4N", "TotalLagrangianElement3D6N", "TotalLagrangianElement3D8N", "TotalLagrangianElement3D10N", "TotalLagrangianElement3D20N",
    "UpdatedLagrangianElement2D3N", "UpdatedLagrangianElement2D4N", "UpdatedLagrangianElement3D4N", "UpdatedLagrangianElement3D8N", "UpdatedLagrangianElement3D10N",
    "SmallDisplacementBbarElement2D4N", "SmallDisplacementBbarElement3D8N",
    "SmallDisplacementMixedVolumetricStrainElement2D3N", "SmallDisplacementMixedVolumetricStrainElement3D4N",
    "ShellThinElement3D3N", "ShellThinElement3D4N", "ShellThickElement3D3N", "ShellThickElement3D4N",
    "ShellThinElementCorotational3D3N", "ShellThinElementCorotational3D4N", "ShellThickElementCorotational3D3N", "ShellThickElementCorotational3D4N",
    "CrBeamElement2D2N", "CrBeamElementLinear2D2N", "CrBeamElement3D2N", "CrBeamElementLinear3D2N",
    "TrussElement3D2N", "TrussLinearElement3D2N", "CableElement3D2N", "SpringDamperElement3D2N", "NodalConcentratedElement2D1N", "NodalConcentratedElement3D1N",
    "PreStressMembraneElement3D3N", "PreStressMembraneElement3D4N", "SolidShellElementSprism3D6N"
];

const FLUID_ELEMENTS = [
    "QSVMS2D3N", "QSVMS2D4N", "QSVMS3D4N", "QSVMS3D8N",
    "TimeIntegratedQSVMS2D3N", "TimeIntegratedQSVMS3D4N",
    "DVMS2D3N", "DVMS3D4N",
    "FIC2D3N", "FIC2D4N", "FIC3D4N", "FIC3D8N",
    "VMS2D3N", "VMS3D4N",
    "WeaklyCompressibleNavierStokes2D3N", "WeaklyCompressibleNavierStokes3D4N",
    "AxisymmetricNavierStokes2D3N",
    "IncompressibleNavierStokesP2P1Continuous2D6N", "IncompressibleNavierStokesP2P1Continuous3D10N",
    "FractionalStep2D3N", "FractionalStep2D4N", "FractionalStep3D4N", "FractionalStep3D8N",
    "Stokes2D3N", "Stokes3D4N",
    "EmbeddedNavierStokes2D3N", "EmbeddedNavierStokes3D4N",
    "EmbeddedAusasNavierStokes2D3N", "EmbeddedAusasNavierStokes3D4N",
    "TwoFluidNavierStokes2D3N", "TwoFluidNavierStokes3D4N",
    "CompressibleNavierStokesExplicit2D3N", "CompressibleNavierStokesExplicit3D4N"
];

const CONVECTION_DIFFUSION_ELEMENTS = [
    "EulerianConvDiff2D", "EulerianConvDiff3D",
    "QSConvDiff2D3N", "QSConvDiff2D4N", "QSConvDiff3D4N", "QSConvDiff3D8N",
    "StationaryConvDiff2D3N", "StationaryConvDiff3D4N"
];

const POTENTIAL_FLOW_ELEMENTS = [
    "CompressiblePotentialFlowElement2D3N", "CompressiblePotentialFlowElement3D4N",
    "IncompressiblePotentialFlowElement2D3N", "IncompressiblePotentialFlowElement3D4N"
];

const GEOMECHANICS_ELEMENTS = [
    "UPwSmallStrainElement2D3N", "UPwSmallStrainElement2D4N", "UPwSmallStrainElement2D6N", "UPwSmallStrainElement2D8N",
    "UPwSmallStrainElement3D4N", "UPwSmallStrainElement3D8N", "UPwSmallStrainElement3D10N", "UPwSmallStrainElement3D20N",
    "TransientPwElement2D3N", "TransientPwElement3D4N",
    "UPwSmallStrainInterfaceElement2D4N", "UPwSmallStrainInterfaceElement3D8N"
];

const SHALLOW_WATER_ELEMENTS = [
    "WaveElement2D3N", "BoussinesqElement2D3N", "ConservativeElement2D3N", "ConservativeElementRV2D3N"
];

const DEM_ELEMENTS = [
    "SphericParticle3D", "SphericContinuumParticle3D", "ThermalSphericParticle3D", "Cluster3D"
];

const MPM_ELEMENTS = [
    "UPwUpdatedLagrangianElement2D3N", "UpdatedLagrangian2D3N", "UpdatedLagrangian3D4N", "TotalLagrangian2D3N", "TotalLagrangian3D4N"
];

const list_of_elements = {
    "Structural": STRUCTURAL_ELEMENTS,
    "Fluid": FLUID_ELEMENTS,
    "ConvectionDiffusion": CONVECTION_DIFFUSION_ELEMENTS,
    "PotentialFlow": POTENTIAL_FLOW_ELEMENTS,
    "GeoMechanics": GEOMECHANICS_ELEMENTS,
    "ShallowWater": SHALLOW_WATER_ELEMENTS,
    "DEM": DEM_ELEMENTS,
    "MPM": MPM_ELEMENTS,
    "All": [
        ...STRUCTURAL_ELEMENTS,
        ...FLUID_ELEMENTS,
        ...CONVECTION_DIFFUSION_ELEMENTS,
        ...POTENTIAL_FLOW_ELEMENTS,
        ...GEOMECHANICS_ELEMENTS,
        ...SHALLOW_WATER_ELEMENTS,
        ...DEM_ELEMENTS,
        ...MPM_ELEMENTS
    ]
};