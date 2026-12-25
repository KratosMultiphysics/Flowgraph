export class Process {
    constructor() {
        // Identifier Glyph
        this.glyph = { shape: '\uf12b', font: '900 14px "Font Awesome 5 Free"', width: 16, height: 9 };
        this._enabled_flag = true;
    }

    /**
     * Adds an "Enabled" toggle widget so users can switch a boundary condition /
     * process off without deleting or unwiring the node.
     */
    addEnabledWidget() {
        const that = this;
        this._enabled_widget = this.addWidget("toggle", "Enabled", true, function (v) {
            that._enabled_flag = Boolean(v);
        });
    }

    isEnabled() {
        if (this._enabled_widget) {
            return Boolean(this._enabled_widget.value);
        }
        return this._enabled_flag !== false;
    }
}

// Set the colors of selected connection to better reflect the flow
LGraphCanvas.link_type_colors["process"] = "#de6d47";
LGraphCanvas.slot_type_colors["process"] = "#de6d47";
LGraphCanvas.link_type_colors["process_list"] = "#de6d47";
LGraphCanvas.slot_type_colors["process_list"] = "#de6d47";