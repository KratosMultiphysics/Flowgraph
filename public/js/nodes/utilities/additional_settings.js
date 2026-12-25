class AdditionalSettings {
    constructor() {
        this.glyph = { shape: '\uf121', font: '900 14px "Font Awesome 5 Free"', width: 16, height: 9 };
        this.addOutput("Patch", "additional_settings");

        this.properties = {
            "json_patch": "{}"
        };

        this.patch_widget = this.addWidget("text", "JSON Patch", this.properties["json_patch"], {
            property: "json_patch"
        });

        this.error_list = [];
        this.serialize_widgets = true;
        this.size = this.computeSize();
    }

    onDrawTitle(ctx) {
        if (this.error_list.length && typeof ErrorHandler !== "undefined") {
            ErrorHandler.drawErrorMark(ctx, this);
        }
    }

    onExecute() {
        this.error_list = [];
        const raw = (this.patch_widget.value || "").trim();
        if (!raw || raw === "{}") {
            this.setOutputData(0, undefined);
            return;
        }
        try {
            const parsed = JSON.parse(raw);
            if (typeof parsed !== "object" || parsed === null || Array.isArray(parsed)) {
                this.error_list.push("Additional settings must be a JSON object.");
                this.setOutputData(0, undefined);
                return;
            }
            this.setOutputData(0, parsed);
        } catch (err) {
            this.error_list.push("Invalid JSON: " + err.message);
            this.setOutputData(0, undefined);
        }
    }
}

AdditionalSettings.title = "Additional settings (JSON Patch)";
AdditionalSettings.desc = "RFC 7386 JSON Merge Patch applied on top of generated stage ProjectParameters.";

LiteGraph.registerNodeType("Utilities/AdditionalSettings", AdditionalSettings);
