import { Material } from "/js/nodes/materials/material.js";

const FLUID_PRESETS = {
    "Air (20 C)": { DENSITY: 1.225, DYNAMIC_VISCOSITY: 1.846e-5 },
    "Water (20 C)": { DENSITY: 998.2, DYNAMIC_VISCOSITY: 1.002e-3 },
    "Engine Oil": { DENSITY: 880.0, DYNAMIC_VISCOSITY: 0.25 },
    "Glycerin": { DENSITY: 1261.0, DYNAMIC_VISCOSITY: 1.412 },
    "Custom": null
};

class NewtonianMaterial extends Material {
    constructor() {
        super();

        this.addOutput("Material", "material");

        this.properties = {
            "model_part_name": "FluidModelPart.FluidParts_Fluid",
            "properties_id": 1,
            "preset": "Air (20 C)",
            "dimension": "3D",
            "weakly_compressible": false,
            "DENSITY": 1.225,
            "DYNAMIC_VISCOSITY": 1.846e-5,
            "SOUND_VELOCITY": 1.0e12
        };

        const that = this;
        this.addWidget("string", "ModelPart", this.properties["model_part_name"], { property: "model_part_name" });
        this.addWidget("number", "Properties ID", this.properties["properties_id"], { property: "properties_id", min: 1, step: 1, precision: 0 });
        this.addWidget("combo", "Preset", this.properties["preset"], function (v) {
            that.properties["preset"] = v;
            const p = FLUID_PRESETS[v];
            if (p) {
                that.properties["DENSITY"] = p.DENSITY;
                that.properties["DYNAMIC_VISCOSITY"] = p.DYNAMIC_VISCOSITY;
                if (that.density_w) that.density_w.value = p.DENSITY;
                if (that.visc_w) that.visc_w.value = p.DYNAMIC_VISCOSITY;
            }
        }, { values: Object.keys(FLUID_PRESETS) });
        this.addWidget("combo", "Dimension", this.properties["dimension"], { property: "dimension", values: ["2D", "3D"] });
        this.density_w = this.addWidget("number", "Density [kg/m3]", this.properties["DENSITY"], { property: "DENSITY", min: 0, precision: 4 });
        this.visc_w = this.addWidget("number", "Dyn. Viscosity [Pa*s]", this.properties["DYNAMIC_VISCOSITY"], { property: "DYNAMIC_VISCOSITY", min: 0, precision: 8 });
        this.addWidget("toggle", "Weakly Compressible", this.properties["weakly_compressible"], { property: "weakly_compressible" });
        this.addWidget("number", "Sound Velocity [m/s]", this.properties["SOUND_VELOCITY"], { property: "SOUND_VELOCITY", min: 0 });

        this.serialize_widgets = true;
        this.size = this.computeSize();
    }

    onExecute() {
        const lawName = this.properties["dimension"] === "2D" ? "Newtonian2DLaw" : "Newtonian3DLaw";
        const vars = {
            "DENSITY": this.properties["DENSITY"],
            "DYNAMIC_VISCOSITY": this.properties["DYNAMIC_VISCOSITY"]
        };
        if (this.properties["weakly_compressible"]) {
            vars["SOUND_VELOCITY"] = this.properties["SOUND_VELOCITY"];
        }
        const output = {
            "model_part_name": this.properties["model_part_name"],
            "properties_id": Math.round(this.properties["properties_id"]),
            "Material": {
                "constitutive_law": { "name": lawName },
                "Variables": vars,
                "Tables": {}
            }
        };
        this.setOutputData(0, output);
    }
}

NewtonianMaterial.title = "Newtonian fluid";
NewtonianMaterial.desc = "Newtonian fluid constitutive law (2D/3D, optional weak compressibility, presets).";

LiteGraph.registerNodeType("Materials/Newtonian", NewtonianMaterial);
