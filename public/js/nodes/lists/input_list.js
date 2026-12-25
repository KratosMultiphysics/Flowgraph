export class InputList {
    constructor() {
        // Identifier Glyph
        this.glyph = {shape: '\uf0cb', font:'900 14px "Font Awesome 5 Free"', width: 16, height: 9};
        
        // This is a dirty bit to prevent onConnectionChange from triggering while making a copy/paste of the node (as the connection will change during the paste and break the list of inputs)
        this.isAdded = false;
        // this.size = this.computeSize();
        this.setIOType();
        this.buildConnections();
    }

    onAdded() {
        this.isAdded = true;
        this.onConnectionsChange();
    }

    setIOType() {
        // Default types are generic arrays, derived lists can specialize this.
        this.input_type = "";
        this.output_type = "";
    }

    buildConnections() {
        this.addInput("In0", this.input_type, "");
        this.addOutput("array", this.output_type);
        this.addOutput("size", "number");
        this.size = this.computeSize();
        this.serialize_widgets = true;
        this.setOutputSize(1, 0);
    }

    setOutputSize(slot, amount) {
        this.setOutputData(slot, amount);
    }

    incOutputSize(slot, amount) {
        this.setOutputData(slot, this.getOutputData(slot) + amount);
    }

    onExecute() {
        const items = [];
        const grouped = {};
        let hasGrouped = false;

        for (let i = 0; i < this.inputs.length; i++) {
            const in_i = this.getInputData(i);
            if (in_i === undefined || in_i === null) continue;

            if (Array.isArray(in_i)) {
                for (let j = 0; j < in_i.length; j++) {
                    if (in_i[j] !== undefined && in_i[j] !== null) {
                        items.push(in_i[j]);
                    }
                }
            } else if (typeof in_i === "object" && !in_i.python_module && !in_i.name && !in_i.registry_path && !this.group_value) {
                // Merge grouped process/output maps when ungrouped
                hasGrouped = true;
                for (const [k, v] of Object.entries(in_i)) {
                    if (!grouped[k]) grouped[k] = [];
                    if (Array.isArray(v)) grouped[k].push(...v);
                    else if (v !== undefined && v !== null) grouped[k].push(v);
                }
            } else {
                items.push(in_i);
            }
        }

        if (this.group_value) {
            this._value = { [this.group_value]: items };
            this.setOutputData(0, this._value);
            this.setOutputData(1, items.length);
        } else if (hasGrouped) {
            if (items.length > 0) {
                if (!grouped["list_other_processes"]) grouped["list_other_processes"] = [];
                grouped["list_other_processes"].push(...items);
            }
            this._value = grouped;
            this.setOutputData(0, this._value);
            this.setOutputData(1, Object.values(grouped).reduce((acc, a) => acc + a.length, 0));
        } else {
            this._value = items;
            this.setOutputData(0, this._value);
            this.setOutputData(1, items.length);
        }
    }

    onConnectionsChange() {
        if(this.isAdded) {
            // Set the size in case is missing (copying the node from the graph?)
            this.setOutputSize(1, this.inputs.length);

            // Remove unconnected nodes
            for (let i = 0; i < this.inputs.length; i++) {
                if (!this.isInputConnected(i) && this.getOutputData(1) > 0) {
                    this.incOutputSize(1, -1);
                    this.removeInput(i);
                }
                if (i < this.inputs.length) {
                    this.inputs[i].name = "In" + (i);
                }
            }

            // If all nodes are connected, or there are no nodes, add one.
            if (this.inputs.length <= 0 || this.isInputConnected(this.inputs.length - 1)) {
                this.addInput("In" + (this.getOutputData(1)), this.input_type, "");
                this.incOutputSize(1, 1);
            }

            this.setOutputSize(1, this.inputs.length);
            this.size = this.computeSize();
        }
    }
}

InputList.title = "List";
InputList.desc = "Merges several elements into an array";

LiteGraph.registerNodeType("Lists/Generic List", InputList);

console.log("InputList node created"); //helps to debug
