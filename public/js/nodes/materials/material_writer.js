class MaterialWriter {
    constructor()
    {
        this.material_file_name = this.addWidget("string", "Materials Filename", "Materials");
        this.addInput("Material List", "materials_list");
        this.addOutput("Material", "string");
        this.size = this.computeSize();
    }

    onExecute()
    {
        this.setOutputData(0, this.material_file_name.value);
        const key = this.id != null ? String(this.id) : this.material_file_name.value;
        problem_files["materials"][key] = { "name": this.material_file_name.value, "data": this.getInputData(0) };
    }
}

MaterialWriter.title = "Material writer";
MaterialWriter.desc = "Node to write materials file.";

LiteGraph.registerNodeType("Materials/Material Writer", MaterialWriter);

console.log("Material Writer node created"); //helps to debug
