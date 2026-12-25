class CombineMaterialsModelparts {

    constructor() {
        // Node settings
        this.glyph = {
            shape: '\uf6d1',
            font: '900 14px "Font Awesome 5 Free"',
            width: 16,
            height: 9
        };
        this.serialize_widgets = true;
        this.size = this.computeSize();

        this.addInput("Material 0", "material");
        this.addInput("Modelpart 0", "modelpart,string");
        this.addOutput("Materials", "materials_list");
        this.icount = 2;
    }

    onExecute() {
        const properties = [];
        const pairs = Math.floor(this.icount / 2);
        for (let i = 0; i < pairs; i++) {
            const mat = this.getInputData(i * 2);
            const mp = this.getInputData(i * 2 + 1);
            if (mat !== undefined) {
                const entry = JSON.parse(JSON.stringify(mat));
                if (mp !== undefined) {
                    entry["model_part_name"] = typeof mp === "string" ? mp : (mp.mp_name || mp.smp_name || "");
                }
                if (entry["properties_id"] === undefined) {
                    entry["properties_id"] = i + 1;
                }
                properties.push(entry);
            }
        }
        this.setOutputData(0, { "properties": properties });
    }

    onConnectionsChange() {
        if (this.isInputConnected(this.icount - 1) &&
            this.isInputConnected(this.icount - 2)) {

            const idx = Math.floor(this.icount / 2);
            this.addInput("Material " + idx, "material");
            this.addInput("Modelpart " + idx, "modelpart,string");
            this.icount += 2;
        }
    }
}

CombineMaterialsModelparts.title = "Combine materials and modelparts";
CombineMaterialsModelparts.desc = "Combine materials and modelparts, and create a valid materials file.";

LiteGraph.registerNodeType("IO/CombineMaterialsModelparts", CombineMaterialsModelparts);
