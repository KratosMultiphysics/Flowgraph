#!/usr/bin/env python3
"""Generate modern ESM LiteGraph process nodes from a Kratos installation or source tree.

Usage:
    python3 parse-processes.py /path/to/Kratos [--output public/js/nodes/processes/generated]
"""

import argparse
import ast
import json
import re
from pathlib import Path


def extract_default_parameters_json(code: str):
    """Extract JSON string from GetDefaultParameters() or ValidateAndAssignDefaults()."""
    try:
        tree = ast.parse(code)
    except SyntaxError:
        return None

    for node in ast.walk(tree):
        if isinstance(node, ast.Call):
            func = node.func
            is_params = (
                isinstance(func, ast.Attribute) and func.attr == "Parameters"
            ) or (isinstance(func, ast.Name) and func.id == "Parameters")
            if is_params and node.args and isinstance(node.args[0], ast.Constant) and isinstance(node.args[0].value, str):
                raw = node.args[0].value.strip()
                if raw.startswith("{") and raw.endswith("}"):
                    try:
                        parsed = json.loads(raw)
                        if isinstance(parsed, dict) and parsed:
                            return parsed
                    except json.JSONDecodeError:
                        continue
    return None


def infer_kratos_module(path: Path) -> str:
    parts = path.parts
    for part in parts:
        if part.endswith("Application"):
            return f"KratosMultiphysics.{part}"
    return "KratosMultiphysics"


def to_pascal_case(stem: str) -> str:
    return "".join(w.capitalize() for w in re.split(r"[^a-zA-Z0-9]+", stem) if w)


def build_esm_node(path: Path, params: dict) -> str:
    stem = path.stem
    class_name = to_pascal_case(stem)
    title = " ".join(w.capitalize() for w in stem.split("_"))
    kratos_module = infer_kratos_module(path)
    app_folder = kratos_module.split(".")[-1] if "." in kratos_module else "Core"
    clean_params = {k: v for k, v in params.items() if k != "help"}
    props_json = json.dumps(clean_params, indent=12)

    widgets = []
    for k, v in clean_params.items():
        label = " ".join(k.split("_")).capitalize()
        if isinstance(v, bool):
            widgets.append(f'        this.addWidget("toggle", "{label}", this.properties["{k}"], {{ property: "{k}" }});')
        elif isinstance(v, (int, float)):
            widgets.append(f'        this.addWidget("number", "{label}", this.properties["{k}"], {{ property: "{k}" }});')
        elif isinstance(v, str):
            widgets.append(f'        this.addWidget("string", "{label}", this.properties["{k}"], {{ property: "{k}" }});')

    widget_block = "\n".join(widgets)
    return f"""import {{ Process }} from "/js/nodes/processes/base/process.js";

class {class_name} extends Process {{
    constructor() {{
        super();
        this.addInput("ModelPart", "string");
        this.addOutput("Process", "process_list");
        this.properties = {props_json};
        this.addEnabledWidget();
{widget_block}
        this.serialize_widgets = true;
        this.size = this.computeSize();
    }}

    onExecute() {{
        if (!this.isEnabled()) {{
            this.setOutputData(0, []);
            return;
        }}
        const params = Object.assign({{}}, this.properties);
        const mp = this.getInputData(0);
        if (mp !== undefined && "model_part_name" in params) {{
            params["model_part_name"] = mp;
        }}
        this.setOutputData(0, [{{
            "python_module": "{stem}",
            "kratos_module": "{kratos_module}",
            "process_name": "{class_name}",
            "Parameters": params
        }}]);
    }}
}}

{class_name}.title = "{title}";
{class_name}.desc = "Auto-generated from {kratos_module}.{stem}";

LiteGraph.registerNodeType("Processes/{app_folder}/{class_name}", {class_name});
"""


def main():
    parser = argparse.ArgumentParser(description="Generate ESM FlowGraph process nodes from Kratos python_scripts.")
    parser.add_argument("kratos_path", type=Path, help="Path to Kratos source or install directory")
    parser.add_argument("--output", type=Path, default=Path("public/js/nodes/processes/generated"))
    args = parser.parse_args()

    args.output.mkdir(parents=True, exist_ok=True)
    generated = 0
    for proc_file in sorted(args.kratos_path.glob("**/*_process.py")):
        if proc_file.name in ("python_process.py", "process.py"):
            continue
        code = proc_file.read_text(encoding="utf-8", errors="ignore")
        params = extract_default_parameters_json(code)
        if not params:
            continue
        out_file = args.output / f"{proc_file.stem}.js"
        out_file.write_text(build_esm_node(proc_file, params), encoding="utf-8")
        generated += 1

    print(f"Generated {generated} ESM process nodes in {args.output}")


if __name__ == "__main__":
    main()
