const STRUCTURAL_CONDITIONS = [
    "PointLoadCondition2D1N", "PointLoadCondition3D1N",
    "PointMomentCondition3D1N",
    "LineLoadCondition2D2N", "LineLoadCondition2D3N", "LineLoadCondition3D2N", "LineLoadCondition3D3N",
    "SurfaceLoadCondition3D3N", "SurfaceLoadCondition3D4N", "SurfaceLoadCondition3D6N", "SurfaceLoadCondition3D8N", "SurfaceLoadCondition3D9N",
    "SmallDisplacementSurfaceLoadCondition3D3N", "SmallDisplacementSurfaceLoadCondition3D4N",
    "SmallDisplacementLineLoadCondition2D2N", "SmallDisplacementLineLoadCondition2D3N",
    "PointTorqueCondition3D1N",
    "PointContactCondition2D1N", "PointContactCondition3D1N"
];

const FLUID_CONDITIONS = [
    "WallCondition2D2N", "WallCondition3D3N", "WallCondition3D4N",
    "NavierStokesWallCondition2D2N", "NavierStokesWallCondition3D3N", "NavierStokesWallCondition3D4N",
    "FSWallCondition2D2N", "FSWallCondition3D3N",
    "MonolithicWallCondition2D2N", "MonolithicWallCondition3D3N",
    "PeriodicCondition2D2N", "PeriodicCondition3D3N"
];

const CONVECTION_DIFFUSION_CONDITIONS = [
    "ThermalFace2D2N", "ThermalFace3D3N", "ThermalFace3D4N"
];

const POTENTIAL_FLOW_CONDITIONS = [
    "PotentialWallCondition2D2N", "PotentialWallCondition3D3N"
];

const GEOMECHANICS_CONDITIONS = [
    "UPwFaceLoadCondition2D2N", "UPwFaceLoadCondition3D3N",
    "UPwNormalFluxCondition2D2N", "UPwNormalFluxCondition3D3N",
    "UPwLysmerAbsorbingCondition2D2N", "UPwLysmerAbsorbingCondition3D3N"
];

const SHALLOW_WATER_CONDITIONS = [
    "LineCondition2D2N", "BoussinesqCondition2D2N", "ConservativeCondition2D2N"
];

const list_of_conditions = {
    "Structural": STRUCTURAL_CONDITIONS,
    "Fluid": FLUID_CONDITIONS,
    "ConvectionDiffusion": CONVECTION_DIFFUSION_CONDITIONS,
    "PotentialFlow": POTENTIAL_FLOW_CONDITIONS,
    "GeoMechanics": GEOMECHANICS_CONDITIONS,
    "ShallowWater": SHALLOW_WATER_CONDITIONS,
    "All": [
        ...STRUCTURAL_CONDITIONS,
        ...FLUID_CONDITIONS,
        ...CONVECTION_DIFFUSION_CONDITIONS,
        ...POTENTIAL_FLOW_CONDITIONS,
        ...GEOMECHANICS_CONDITIONS,
        ...SHALLOW_WATER_CONDITIONS
    ]
};