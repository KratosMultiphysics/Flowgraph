import { InputList } from "/js/nodes/lists/input_list.js";

class SubmodelpartsList extends InputList {
    constructor() {
        super();
    }

    setIOType() {
        this.input_type = "string";
        this.output_type = "array";
    }
}

SubmodelpartsList.title = "List of submodelparts";
SubmodelpartsList.desc = "Merges several submodelpart names into an array.";

LiteGraph.registerNodeType("Lists/Submodelparts", SubmodelpartsList);
