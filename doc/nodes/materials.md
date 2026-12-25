# Materials & Constitutive Laws

Material nodes emit Kratos material definitions — a `constitutive_law` name plus a `Variables` block
of material constants. They connect (via the `material` slot type) into lists and combiners that
ultimately feed the solver's material import.

Directory: `public/js/nodes/materials/`

## Fluids & helpers

| Node | Type | Purpose |
| --- | --- | --- |
| Newtonian | `Materials/Newtonian` | Newtonian fluid (2D/3D, presets, optional weak compressibility). |
| Herschel-Bulkley | `Materials/Fluid/HerschelBulkley` | Non-Newtonian fluid (2D/3D). |
| Material Writer | `Materials/Material Writer` | Serialises the connected materials into the Kratos materials JSON. |

## Structural-mechanics constitutive laws

Directory: `public/js/nodes/materials/structural_mechanics/` & `materials/additional_materials.js`

| Node | Type | Family |
| --- | --- | --- |
| Elastic Isotropic 3D | `Materials/StructuralMechanics/ElasticIsotropic3D` | Elastic |
| Linear Plane Strain / Stress | `Materials/StructuralMechanics/LinearPlaneStrain`, `LinearPlaneStress` | Elastic (2D) |
| HyperElastic (Neo-Hookean) | `Materials/StructuralMechanics/HyperElastic` | Finite strain |
| Kirchhoff Saint-Venant 3D | `Materials/StructuralMechanics/KirchhoffSaintVenant3D` | Finite strain |
| Orthotropic Elastic | `Materials/StructuralMechanics/OrthotropicElastic` | Anisotropic |
| Truss Material | `Materials/StructuralMechanics/TrussMaterial` | 1D Truss |
| Timoshenko Beam | `Materials/StructuralMechanics/TimoshenkoBeam` | 2D/3D Beam with section calculator |
| Shell Material | `Materials/StructuralMechanics/ShellMaterial` | Shell (`THICKNESS`) |
| Small / Finite Strain Isotropic Plasticity 3D | `Materials/StructuralMechanics/SmallStrainIsotropicPlasticity3D`, `FiniteStrainIsotropicPlasticity3D` | Plasticity |
| Small Strain Isotropic Damage (3D / 2D) | `Materials/StructuralMechanics/SmallStrainIsotropicDamage3D`, `…PlaneStrain`, `…PlaneStress` | Damage |

## Thermal, GeoMechanics, DEM & MPM

| Node | Type | Application |
| --- | --- | --- |
| Thermal Material | `Materials/ConvectionDiffusion/ThermalMaterial` | ConvectionDiffusionApplication |
| GeoMechanics Mohr-Coulomb | `Materials/GeoMechanics/MohrCoulombSoil` | GeoMechanicsApplication |
| DEM Particle Material | `Materials/DEM/DEMMaterial` | DEMApplication |
| MPM Elastic Material | `Materials/MPM/MPMElasticMaterial` | MPMApplication |

### Dynamic yield-surface properties

The plasticity and damage laws expose a **YieldSurface** combo, and the set of material-constant
widgets updates dynamically to match the chosen surface. For the damage/plasticity laws the
supported surfaces are `VonMises`, `Tresca`, `Rankine`, `MohrCoulomb`, `ModifiedMohrCoulomb`,
`DruckerPrager` and `SimoJu`. Selecting a surface shows exactly the constants it requires — for
example `DENSITY`, `YOUNG_MODULUS`, `POISSON_RATIO`, `YIELD_STRESS`, `FRACTURE_ENERGY`,
`SOFTENING_TYPE`, and (for the Coulomb/Drucker-Prager surfaces) additional
`YIELD_STRESS_COMPRESSION`, `FRICTION_ANGLE`, `COHESION`, `DILATANCY_ANGLE`.

![A Small strain isotropic damage 3D node with dynamic widgets](/screenshots/material-node.png)

On execute, the node emits:

```json
{
  "model_part_name": "…",
  "properties_id": 0,
  "Material": {
    "constitutive_law": { "name": "SmallStrainIsotropicDamage3D<YieldSurface>" },
    "Variables": { "DENSITY": 0, "YOUNG_MODULUS": 0, "…": 0 },
    "Tables": {}
  }
}
```

The `constitutive_law.name` is composed from the base law and the selected yield surface, matching
the Kratos constitutive-law naming convention.

## Wiring materials

Materials flow into a **[List of Materials](/nodes/io-and-utilities)** and are combined with model
parts via **Assign Material To ModelPart** / **Combine Materials & Modelparts** IO nodes before
reaching the solver's material import settings.
