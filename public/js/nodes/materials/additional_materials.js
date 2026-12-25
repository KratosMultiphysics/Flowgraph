import { Material } from "/js/nodes/materials/material.js";

const STRUCTURAL_PRESETS = {
    "Steel S235": { DENSITY: 7850.0, YOUNG_MODULUS: 210.0e9, POISSON_RATIO: 0.30 },
    "Aluminum 6061": { DENSITY: 2700.0, YOUNG_MODULUS: 68.9e9, POISSON_RATIO: 0.33 },
    "Concrete C30": { DENSITY: 2400.0, YOUNG_MODULUS: 33.0e9, POISSON_RATIO: 0.20 },
    "Titanium Ti-6Al-4V": { DENSITY: 4430.0, YOUNG_MODULUS: 113.8e9, POISSON_RATIO: 0.342 },
    "Rubber": { DENSITY: 1100.0, YOUNG_MODULUS: 1.0e7, POISSON_RATIO: 0.48 },
    "Custom": null
};

function registerMaterialNode(opts) {
    class KratosMaterialNode extends Material {
        constructor() {
            super();
            this.addOutput("Material", "material");
            this.properties = Object.assign({
                "model_part_name": opts.defaultPart || "MainModelPart",
                "properties_id": 1
            }, opts.properties);

            this.addWidget("string", "ModelPart", this.properties["model_part_name"], { property: "model_part_name" });
            this.addWidget("number", "Properties ID", this.properties["properties_id"], { property: "properties_id", min: 1, step: 1, precision: 0 });

            if (opts.useStructuralPresets) {
                const that = this;
                this.properties["preset"] = "Steel S235";
                this.addWidget("combo", "Preset", "Steel S235", function (v) {
                    that.properties["preset"] = v;
                    const p = STRUCTURAL_PRESETS[v];
                    if (p) {
                        for (const [k, val] of Object.entries(p)) {
                            if (k in that.properties) that.properties[k] = val;
                            if (that[k + "_w"]) that[k + "_w"].value = val;
                        }
                    }
                }, { values: Object.keys(STRUCTURAL_PRESETS) });
            }

            for (const w of (opts.widgets || [])) {
                this[w.key + "_w"] = this.addWidget(w.type, w.label, this.properties[w.key], Object.assign({ property: w.key }, w.options || {}));
            }
            this.properties["tables_json"] = "{}";
            this.tables_w = this.addWidget("text", "Tables (JSON)", "{}", { property: "tables_json" });
            this.serialize_widgets = true;
            this.size = this.computeSize();
        }

        onExecute() {
            const built = opts.build(this.properties);
            let tables = built.Tables || {};
            const rawTables = (this.properties["tables_json"] || "").trim();
            if (rawTables && rawTables !== "{}") {
                try {
                    const parsed = JSON.parse(rawTables);
                    if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
                        tables = parsed;
                    }
                } catch (e) { /* keep default */ }
            }
            this.setOutputData(0, {
                "model_part_name": this.properties["model_part_name"],
                "properties_id": Math.round(this.properties["properties_id"]),
                "Material": {
                    "constitutive_law": built.constitutive_law,
                    "Variables": built.Variables,
                    "Tables": tables
                }
            });
        }
    }

    KratosMaterialNode.title = opts.title;
    KratosMaterialNode.desc = opts.desc;
    LiteGraph.registerNodeType(opts.path, KratosMaterialNode);
}

// --- Fluid ---
registerMaterialNode({
    path: "Materials/Fluid/HerschelBulkley",
    title: "Herschel-Bulkley fluid",
    desc: "Non-Newtonian Herschel-Bulkley fluid constitutive law (2D/3D).",
    defaultPart: "FluidModelPart.FluidParts_Fluid",
    properties: { "dimension": "3D", "DENSITY": 1000.0, "DYNAMIC_VISCOSITY": 1.0e-3, "YIELD_STRESS": 0.0, "POWER_LAW_K": 1.0, "POWER_LAW_N": 1.0 },
    widgets: [
        { key: "dimension", type: "combo", label: "Dimension", options: { values: ["2D", "3D"] } },
        { key: "DENSITY", type: "number", label: "Density" },
        { key: "DYNAMIC_VISCOSITY", type: "number", label: "Viscosity", options: { precision: 6 } },
        { key: "YIELD_STRESS", type: "number", label: "Yield Stress" },
        { key: "POWER_LAW_K", type: "number", label: "Consistency K" },
        { key: "POWER_LAW_N", type: "number", label: "Flow Index n" }
    ],
    build: (p) => ({
        constitutive_law: { name: p.dimension === "2D" ? "HerschelBulkley2DLaw" : "HerschelBulkley3DLaw" },
        Variables: {
            DENSITY: p.DENSITY,
            DYNAMIC_VISCOSITY: p.DYNAMIC_VISCOSITY,
            YIELD_STRESS: p.YIELD_STRESS,
            POWER_LAW_K: p.POWER_LAW_K,
            POWER_LAW_N: p.POWER_LAW_N
        }
    })
});

// --- Structural Mechanics ---
registerMaterialNode({
    path: "Materials/StructuralMechanics/HyperElastic",
    title: "HyperElastic (Neo-Hookean)",
    desc: "Finite-strain HyperElastic constitutive law (3D or Plane Strain 2D).",
    defaultPart: "Structure.Parts_Solid",
    useStructuralPresets: true,
    properties: { "dimension": "3D", "DENSITY": 1100.0, "YOUNG_MODULUS": 1.0e7, "POISSON_RATIO": 0.45 },
    widgets: [
        { key: "dimension", type: "combo", label: "Dimension", options: { values: ["3D", "PlaneStrain2D"] } },
        { key: "DENSITY", type: "number", label: "Density" },
        { key: "YOUNG_MODULUS", type: "number", label: "Young Modulus" },
        { key: "POISSON_RATIO", type: "number", label: "Poisson Ratio", options: { min: 0, max: 0.499, step: 0.01 } }
    ],
    build: (p) => ({
        constitutive_law: { name: p.dimension === "3D" ? "HyperElastic3DLaw" : "HyperElasticPlaneStrain2DLaw" },
        Variables: { DENSITY: p.DENSITY, YOUNG_MODULUS: p.YOUNG_MODULUS, POISSON_RATIO: p.POISSON_RATIO }
    })
});

registerMaterialNode({
    path: "Materials/StructuralMechanics/KirchhoffSaintVenant3D",
    title: "Kirchhoff Saint-Venant 3D",
    desc: "Large-strain Kirchhoff Saint-Venant elastic 3D constitutive law.",
    defaultPart: "Structure.Parts_Solid",
    useStructuralPresets: true,
    properties: { "DENSITY": 7850.0, "YOUNG_MODULUS": 210.0e9, "POISSON_RATIO": 0.3 },
    widgets: [
        { key: "DENSITY", type: "number", label: "Density" },
        { key: "YOUNG_MODULUS", type: "number", label: "Young Modulus" },
        { key: "POISSON_RATIO", type: "number", label: "Poisson Ratio", options: { min: 0, max: 0.499, step: 0.01 } }
    ],
    build: (p) => ({
        constitutive_law: { name: "KirchhoffSaintVenant3DLaw" },
        Variables: { DENSITY: p.DENSITY, YOUNG_MODULUS: p.YOUNG_MODULUS, POISSON_RATIO: p.POISSON_RATIO }
    })
});

registerMaterialNode({
    path: "Materials/StructuralMechanics/OrthotropicElastic",
    title: "Orthotropic Elastic",
    desc: "Linear elastic orthotropic material (3D or Plane Stress 2D).",
    defaultPart: "Structure.Parts_Solid",
    properties: { "dimension": "3D", "DENSITY": 1600.0, "YOUNG_MODULUS_X": 140.0e9, "YOUNG_MODULUS_Y": 10.0e9, "YOUNG_MODULUS_Z": 10.0e9, "POISSON_RATIO_XY": 0.3, "SHEAR_MODULUS_XY": 5.0e9 },
    widgets: [
        { key: "dimension", type: "combo", label: "Dimension", options: { values: ["3D", "PlaneStress2D"] } },
        { key: "DENSITY", type: "number", label: "Density" },
        { key: "YOUNG_MODULUS_X", type: "number", label: "Ex [Pa]" },
        { key: "YOUNG_MODULUS_Y", type: "number", label: "Ey [Pa]" },
        { key: "YOUNG_MODULUS_Z", type: "number", label: "Ez [Pa]" },
        { key: "POISSON_RATIO_XY", type: "number", label: "nu_xy" },
        { key: "SHEAR_MODULUS_XY", type: "number", label: "G_xy [Pa]" }
    ],
    build: (p) => ({
        constitutive_law: { name: p.dimension === "3D" ? "LinearElasticOrthotropic3DLaw" : "LinearElasticOrthotropic2DLaw" },
        Variables: {
            DENSITY: p.DENSITY,
            YOUNG_MODULUS_X: p.YOUNG_MODULUS_X,
            YOUNG_MODULUS_Y: p.YOUNG_MODULUS_Y,
            YOUNG_MODULUS_Z: p.YOUNG_MODULUS_Z,
            POISSON_RATIO_XY: p.POISSON_RATIO_XY,
            SHEAR_MODULUS_XY: p.SHEAR_MODULUS_XY
        }
    })
});

registerMaterialNode({
    path: "Materials/StructuralMechanics/TrussMaterial",
    title: "Truss elastic material",
    desc: "Linear elastic truss constitutive law with cross-section area and optional prestress.",
    defaultPart: "Structure.Parts_Truss",
    useStructuralPresets: true,
    properties: { "DENSITY": 7850.0, "YOUNG_MODULUS": 210.0e9, "CROSS_AREA": 0.01, "TRUSS_PRESTRESS_PK2": 0.0 },
    widgets: [
        { key: "DENSITY", type: "number", label: "Density" },
        { key: "YOUNG_MODULUS", type: "number", label: "Young Modulus" },
        { key: "CROSS_AREA", type: "number", label: "Cross Area [m2]", options: { min: 1e-9, precision: 6 } },
        { key: "TRUSS_PRESTRESS_PK2", type: "number", label: "Prestress [Pa]" }
    ],
    build: (p) => ({
        constitutive_law: { name: "TrussConstitutiveLaw" },
        Variables: { DENSITY: p.DENSITY, YOUNG_MODULUS: p.YOUNG_MODULUS, CROSS_AREA: p.CROSS_AREA, TRUSS_PRESTRESS_PK2: p.TRUSS_PRESTRESS_PK2 }
    })
});

// Beam material with section dimension calculator (from VSCode-MDPA-Preview beamSection.ts)
class TimoshenkoBeamMaterial extends Material {
    constructor() {
        super();
        this.addOutput("Material", "material");
        this.properties = {
            "model_part_name": "Structure.Parts_Beam",
            "properties_id": 1,
            "dimension": "3D",
            "section_shape": "rectangle",
            "width": 0.1,
            "height": 0.2,
            "wall_thickness": 0.01,
            "DENSITY": 7850.0,
            "YOUNG_MODULUS": 210.0e9,
            "POISSON_RATIO": 0.30
        };
        this.addWidget("string", "ModelPart", this.properties["model_part_name"], { property: "model_part_name" });
        this.addWidget("number", "Properties ID", this.properties["properties_id"], { property: "properties_id", min: 1, step: 1, precision: 0 });
        this.addWidget("combo", "Dimension", this.properties["dimension"], { property: "dimension", values: ["2D", "3D"] });
        this.addWidget("combo", "Section", this.properties["section_shape"], { property: "section_shape", values: ["rectangle", "circle", "pipe", "ellipse", "box"] });
        this.addWidget("number", "Width / Dia [m]", this.properties["width"], { property: "width", min: 1e-5, step: 0.01, precision: 4 });
        this.addWidget("number", "Height [m]", this.properties["height"], { property: "height", min: 1e-5, step: 0.01, precision: 4 });
        this.addWidget("number", "Wall Thick. [m]", this.properties["wall_thickness"], { property: "wall_thickness", min: 1e-5, step: 0.002, precision: 4 });
        this.addWidget("number", "Density", this.properties["DENSITY"], { property: "DENSITY" });
        this.addWidget("number", "Young Modulus", this.properties["YOUNG_MODULUS"], { property: "YOUNG_MODULUS" });
        this.addWidget("number", "Poisson Ratio", this.properties["POISSON_RATIO"], { property: "POISSON_RATIO", min: 0, max: 0.499, step: 0.01 });
        this.serialize_widgets = true;
        this.size = this.computeSize();
    }

    onExecute() {
        const b = this.properties["width"];
        const h = this.properties["height"];
        const t = Math.min(this.properties["wall_thickness"], Math.min(b, h) * 0.49);
        const shape = this.properties["section_shape"];
        let area, i22, i33, j;
        if (shape === "circle" || shape === "pipe") {
            const inner = shape === "pipe" ? Math.max(0, b - 2 * t) : 0;
            area = (Math.PI * (b * b - inner * inner)) / 4.0;
            i22 = (Math.PI * (Math.pow(b, 4) - Math.pow(inner, 4))) / 64.0;
            i33 = i22;
            j = 2.0 * i22;
        } else if (shape === "ellipse") {
            area = (Math.PI * b * h) / 4.0;
            i22 = (Math.PI * h * Math.pow(b, 3)) / 64.0;
            i33 = (Math.PI * b * Math.pow(h, 3)) / 64.0;
            const rx = b / 2.0, ry = h / 2.0;
            j = (Math.PI * Math.pow(rx, 3) * Math.pow(ry, 3)) / (rx * rx + ry * ry);
        } else if (shape === "box") {
            const bi = Math.max(0, b - 2 * t), hi = Math.max(0, h - 2 * t);
            const bm = b - t, hm = h - t;
            area = b * h - bi * hi;
            i22 = (h * Math.pow(b, 3) - hi * Math.pow(bi, 3)) / 12.0;
            i33 = (b * Math.pow(h, 3) - bi * Math.pow(hi, 3)) / 12.0;
            j = (4.0 * Math.pow(bm * hm, 2) * t) / (2.0 * (bm + hm));
        } else {
            area = b * h;
            i33 = (b * Math.pow(h, 3)) / 12.0;
            i22 = (h * Math.pow(b, 3)) / 12.0;
            const a = Math.max(b, h), c = Math.min(b, h);
            j = a * Math.pow(c, 3) * (1 / 3 - 0.21 * (c / a) * (1 - Math.pow(c, 4) / (12 * Math.pow(a, 4))));
        }

        const is3D = this.properties["dimension"] === "3D";
        const vars = {
            "DENSITY": this.properties["DENSITY"],
            "YOUNG_MODULUS": this.properties["YOUNG_MODULUS"],
            "POISSON_RATIO": this.properties["POISSON_RATIO"],
            "CROSS_AREA": area,
            "I33": i33,
            "AREA_EFFECTIVE_Y": area * (5.0 / 6.0)
        };
        if (is3D) {
            vars["I22"] = i22;
            vars["TORSIONAL_INERTIA"] = j;
            vars["AREA_EFFECTIVE_Z"] = area * (5.0 / 6.0);
        }

        this.setOutputData(0, {
            "model_part_name": this.properties["model_part_name"],
            "properties_id": Math.round(this.properties["properties_id"]),
            "Material": {
                "constitutive_law": { "name": is3D ? "TimoshenkoBeamElasticConstitutiveLaw3D" : "TimoshenkoBeamElasticConstitutiveLaw" },
                "Variables": vars,
                "Tables": {}
            }
        });
    }
}
TimoshenkoBeamMaterial.title = "Timoshenko beam material";
TimoshenkoBeamMaterial.desc = "Beam constitutive law with automatic section inertia calculator (rectangle, circle, pipe, ellipse, box).";
LiteGraph.registerNodeType("Materials/StructuralMechanics/TimoshenkoBeam", TimoshenkoBeamMaterial);

registerMaterialNode({
    path: "Materials/StructuralMechanics/ShellMaterial",
    title: "Shell elastic material",
    desc: "Linear elastic shell material (LinearElasticPlaneStress2DLaw + THICKNESS).",
    defaultPart: "Structure.Parts_Shell",
    useStructuralPresets: true,
    properties: { "DENSITY": 7850.0, "YOUNG_MODULUS": 210.0e9, "POISSON_RATIO": 0.30, "THICKNESS": 0.01 },
    widgets: [
        { key: "DENSITY", type: "number", label: "Density" },
        { key: "YOUNG_MODULUS", type: "number", label: "Young Modulus" },
        { key: "POISSON_RATIO", type: "number", label: "Poisson Ratio", options: { min: 0, max: 0.499, step: 0.01 } },
        { key: "THICKNESS", type: "number", label: "Thickness [m]", options: { min: 1e-6, step: 0.001, precision: 5 } }
    ],
    build: (p) => ({
        constitutive_law: { name: "LinearElasticPlaneStress2DLaw" },
        Variables: { DENSITY: p.DENSITY, YOUNG_MODULUS: p.YOUNG_MODULUS, POISSON_RATIO: p.POISSON_RATIO, THICKNESS: p.THICKNESS }
    })
});

registerMaterialNode({
    path: "Materials/StructuralMechanics/SmallStrainIsotropicPlasticityPlaneStrain",
    title: "Small strain plasticity (Plane Strain 2D)",
    desc: "Small strain isotropic plasticity plane strain 2D constitutive law.",
    defaultPart: "Structure.Parts_Solid",
    useStructuralPresets: true,
    properties: { "yield_surface": "VonMises", "DENSITY": 7850.0, "YOUNG_MODULUS": 210.0e9, "POISSON_RATIO": 0.30, "YIELD_STRESS": 235.0e6, "ISOTROPIC_HARDENING_MODULUS": 0.0 },
    widgets: [
        { key: "yield_surface", type: "combo", label: "Yield Surface", options: { values: ["VonMises", "Tresca", "MohrCoulomb", "DruckerPrager"] } },
        { key: "DENSITY", type: "number", label: "Density" },
        { key: "YOUNG_MODULUS", type: "number", label: "Young Modulus" },
        { key: "POISSON_RATIO", type: "number", label: "Poisson Ratio", options: { min: 0, max: 0.499, step: 0.01 } },
        { key: "YIELD_STRESS", type: "number", label: "Yield Stress [Pa]" },
        { key: "ISOTROPIC_HARDENING_MODULUS", type: "number", label: "Hardening Mod." }
    ],
    build: (p) => ({
        constitutive_law: { name: `SmallStrainIsotropicPlasticityPlaneStrain${p.yield_surface}${p.yield_surface}` },
        Variables: { DENSITY: p.DENSITY, YOUNG_MODULUS: p.YOUNG_MODULUS, POISSON_RATIO: p.POISSON_RATIO, YIELD_STRESS: p.YIELD_STRESS, ISOTROPIC_HARDENING_MODULUS: p.ISOTROPIC_HARDENING_MODULUS }
    })
});

registerMaterialNode({
    path: "Materials/StructuralMechanics/SmallStrainIsotropicPlasticityPlaneStress",
    title: "Small strain plasticity (Plane Stress 2D)",
    desc: "Small strain isotropic plasticity plane stress 2D constitutive law.",
    defaultPart: "Structure.Parts_Solid",
    useStructuralPresets: true,
    properties: { "yield_surface": "VonMises", "DENSITY": 7850.0, "YOUNG_MODULUS": 210.0e9, "POISSON_RATIO": 0.30, "THICKNESS": 0.01, "YIELD_STRESS": 235.0e6, "ISOTROPIC_HARDENING_MODULUS": 0.0 },
    widgets: [
        { key: "yield_surface", type: "combo", label: "Yield Surface", options: { values: ["VonMises", "Tresca", "MohrCoulomb", "DruckerPrager"] } },
        { key: "DENSITY", type: "number", label: "Density" },
        { key: "YOUNG_MODULUS", type: "number", label: "Young Modulus" },
        { key: "POISSON_RATIO", type: "number", label: "Poisson Ratio", options: { min: 0, max: 0.499, step: 0.01 } },
        { key: "THICKNESS", type: "number", label: "Thickness [m]" },
        { key: "YIELD_STRESS", type: "number", label: "Yield Stress [Pa]" },
        { key: "ISOTROPIC_HARDENING_MODULUS", type: "number", label: "Hardening Mod." }
    ],
    build: (p) => ({
        constitutive_law: { name: `SmallStrainIsotropicPlasticityPlaneStress${p.yield_surface}${p.yield_surface}` },
        Variables: { DENSITY: p.DENSITY, YOUNG_MODULUS: p.YOUNG_MODULUS, POISSON_RATIO: p.POISSON_RATIO, THICKNESS: p.THICKNESS, YIELD_STRESS: p.YIELD_STRESS, ISOTROPIC_HARDENING_MODULUS: p.ISOTROPIC_HARDENING_MODULUS }
    })
});

// --- Thermal / Convection-Diffusion ---
registerMaterialNode({
    path: "Materials/ConvectionDiffusion/ThermalMaterial",
    title: "Thermal material",
    desc: "Thermal conductivity, specific heat, and density for ConvectionDiffusionApplication.",
    defaultPart: "ThermalModelPart.Parts_Thermal",
    properties: { "DENSITY": 7850.0, "CONDUCTIVITY": 50.0, "SPECIFIC_HEAT": 460.0 },
    widgets: [
        { key: "DENSITY", type: "number", label: "Density [kg/m3]" },
        { key: "CONDUCTIVITY", type: "number", label: "Conductivity [W/mK]" },
        { key: "SPECIFIC_HEAT", type: "number", label: "Specific Heat [J/kgK]" }
    ],
    build: (p) => ({
        constitutive_law: { name: "LinearElastic3DLaw" },
        Variables: { DENSITY: p.DENSITY, CONDUCTIVITY: p.CONDUCTIVITY, SPECIFIC_HEAT: p.SPECIFIC_HEAT }
    })
});

// --- GeoMechanics ---
registerMaterialNode({
    path: "Materials/GeoMechanics/MohrCoulombSoil",
    title: "GeoMechanics Mohr-Coulomb",
    desc: "Mohr-Coulomb soil constitutive law with porosity and permeability for GeoMechanicsApplication.",
    defaultPart: "PorousDomain.Soil",
    properties: {
        "DENSITY_SOLID": 2650.0,
        "DENSITY_WATER": 1000.0,
        "YOUNG_MODULUS": 50.0e6,
        "POISSON_RATIO": 0.3,
        "GEO_COHESION": 10.0e3,
        "GEO_FRICTION_ANGLE": 30.0,
        "GEO_DILATANCY_ANGLE": 0.0,
        "POROSITY": 0.3,
        "PERMEABILITY_XX": 1.0e-12
    },
    widgets: [
        { key: "YOUNG_MODULUS", type: "number", label: "Young Modulus [Pa]" },
        { key: "POISSON_RATIO", type: "number", label: "Poisson Ratio" },
        { key: "GEO_COHESION", type: "number", label: "Cohesion [Pa]" },
        { key: "GEO_FRICTION_ANGLE", type: "number", label: "Friction Angle [deg]" },
        { key: "POROSITY", type: "number", label: "Porosity", options: { min: 0, max: 1, step: 0.05 } },
        { key: "PERMEABILITY_XX", type: "number", label: "Permeability [m2]" }
    ],
    build: (p) => ({
        constitutive_law: { name: "MohrCoulombWithTensionCutOff3D" },
        Variables: {
            DENSITY_SOLID: p.DENSITY_SOLID,
            DENSITY_WATER: p.DENSITY_WATER,
            YOUNG_MODULUS: p.YOUNG_MODULUS,
            POISSON_RATIO: p.POISSON_RATIO,
            GEO_COHESION: p.GEO_COHESION,
            GEO_FRICTION_ANGLE: p.GEO_FRICTION_ANGLE,
            GEO_DILATANCY_ANGLE: p.GEO_DILATANCY_ANGLE,
            POROSITY: p.POROSITY,
            PERMEABILITY_XX: p.PERMEABILITY_XX,
            PERMEABILITY_YY: p.PERMEABILITY_XX,
            PERMEABILITY_ZZ: p.PERMEABILITY_XX
        }
    })
});

// --- DEM ---
registerMaterialNode({
    path: "Materials/DEM/DEMMaterial",
    title: "DEM particle material",
    desc: "Discrete Element Method particle properties (DEMApplication).",
    defaultPart: "SpheresPart",
    properties: {
        "PARTICLE_DENSITY": 2500.0,
        "YOUNG_MODULUS": 1.0e7,
        "POISSON_RATIO": 0.25,
        "STATIC_FRICTION": 0.5,
        "DYNAMIC_FRICTION": 0.4,
        "COEFFICIENT_OF_RESTITUTION": 0.5,
        "ROLLING_FRICTION": 0.01
    },
    widgets: [
        { key: "PARTICLE_DENSITY", type: "number", label: "Density" },
        { key: "YOUNG_MODULUS", type: "number", label: "Young Modulus" },
        { key: "POISSON_RATIO", type: "number", label: "Poisson Ratio" },
        { key: "STATIC_FRICTION", type: "number", label: "Static Friction" },
        { key: "COEFFICIENT_OF_RESTITUTION", type: "number", label: "Restitution", options: { min: 0, max: 1, step: 0.05 } }
    ],
    build: (p) => ({
        constitutive_law: { name: "DEM_D_Hertz_viscous_Coulomb" },
        Variables: {
            PARTICLE_DENSITY: p.PARTICLE_DENSITY,
            YOUNG_MODULUS: p.YOUNG_MODULUS,
            POISSON_RATIO: p.POISSON_RATIO,
            STATIC_FRICTION: p.STATIC_FRICTION,
            DYNAMIC_FRICTION: p.DYNAMIC_FRICTION,
            COEFFICIENT_OF_RESTITUTION: p.COEFFICIENT_OF_RESTITUTION,
            ROLLING_FRICTION: p.ROLLING_FRICTION
        }
    })
});

// --- MPM ---
registerMaterialNode({
    path: "Materials/MPM/MPMElasticMaterial",
    title: "MPM elastic material",
    desc: "Material Point Method elastic constitutive law (MPMApplication).",
    defaultPart: "MPM_Material_Part",
    properties: { "DENSITY": 2000.0, "YOUNG_MODULUS": 1.0e7, "POISSON_RATIO": 0.3 },
    widgets: [
        { key: "DENSITY", type: "number", label: "Density" },
        { key: "YOUNG_MODULUS", type: "number", label: "Young Modulus" },
        { key: "POISSON_RATIO", type: "number", label: "Poisson Ratio" }
    ],
    build: (p) => ({
        constitutive_law: { name: "LinearElastic3DLaw" },
        Variables: { DENSITY: p.DENSITY, YOUNG_MODULUS: p.YOUNG_MODULUS, POISSON_RATIO: p.POISSON_RATIO }
    })
});
