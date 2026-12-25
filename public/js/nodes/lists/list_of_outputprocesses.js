import { InputList } from "/js/nodes/lists/input_list.js";

class OutputProcessesList extends InputList {
    constructor() {
        super();
        const that = this;
        this.group_toggle = this.addWidget("toggle", "Group", false, function(v) {
            that.output_list.disabled = !v;
        });
        this.output_list = this.addWidget("combo", "Output List", "gid_output", function(v) {}, {
            values: [
                "gid_output",
                "vtk_output",
                "vtu_output",
                "json_output",
                "point_output",
                "hdf5_output",
                "ensight_output",
                "output_process_list"
            ]
        });
        this.output_list.disabled = true;
        this.size = this.computeSize();
    }

    setIOType() {
        this.input_type = "output_process_list";
        this.output_type = "output_process_list";
    }

    onExecute() {
        this.group_value = this.group_toggle.value ? this.output_list.value : undefined;
        super.onExecute();
    }
}

OutputProcessesList.title = "List of output processes";
OutputProcessesList.desc = "Merges several output processes into a list or named output group.";

LiteGraph.registerNodeType("Lists/Output processes", OutputProcessesList);
