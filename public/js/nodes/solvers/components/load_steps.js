/**
 * Static non-linear load stepping helper (inspired by VSCode-MDPA-Preview loadSteps.ts).
 * Ramps numeric loads and prescribed displacements from 0 to full value in N equal steps.
 */

class LoadSteps {
    constructor() {
        this.glyph = { shape: '\uf201', font: '900 14px "Font Awesome 5 Free"', width: 16, height: 9 };
        this.addInput("Stage", "stage_flow");
        this.addOutput("Stage", "stage_flow");

        this.properties = {
            "load_steps": 4
        };

        this.load_steps = this.addWidget("number", "Load Steps", this.properties["load_steps"], {
            property: "load_steps", min: 1, max: 1000, step: 1, precision: 0
        });

        this.serialize_widgets = true;
        this.size = this.computeSize();
    }

    onExecute() {
        const upstream = this.getInputData(0);
        if (!upstream || typeof upstream !== "object") {
            this.setOutputData(0, upstream);
            return;
        }
        const steps = Math.round(this.load_steps.value);
        if (!Number.isInteger(steps) || steps <= 1 || !upstream.problem_data || !upstream.solver_settings) {
            this.setOutputData(0, upstream);
            return;
        }

        const out = JSON.parse(JSON.stringify(upstream));
        if (upstream._kratos_stage_meta) {
            Object.defineProperty(out, "_kratos_stage_meta", {
                value: upstream._kratos_stage_meta,
                enumerable: false,
                configurable: true
            });
        }

        const start = out.problem_data.start_time !== undefined ? out.problem_data.start_time : 0.0;
        const end = out.problem_data.end_time !== undefined ? out.problem_data.end_time : 1.0;
        const span = end - start;
        if (span <= 0) {
            this.setOutputData(0, out);
            return;
        }

        out.solver_settings.time_stepping = { "time_step": span / steps };
        // Half a step short so Kratos doesn't overshoot past full load due to floating-point accumulation
        out.problem_data.end_time = start + span * (1 - 0.5 / steps);

        const share = (start === 0 && span === 1) ? "t" : `(t-${start})/${span}`;
        const ramp = (v) => (typeof v === "number" ? (v === 0 ? 0 : `${v}*${share}`) : v);

        const processes = out.processes || {};
        for (const listName of ["loads_process_list", "constraints_process_list"]) {
            const entries = processes[listName];
            if (!Array.isArray(entries)) continue;
            for (const entry of entries) {
                const p = entry && entry.Parameters;
                if (!p) continue;
                if (p.modulus !== undefined) p.modulus = ramp(p.modulus);
                else if (Array.isArray(p.value)) p.value = p.value.map(ramp);
                else if (p.value !== undefined) p.value = ramp(p.value);
            }
        }

        this.setOutputData(0, out);
    }
}

LoadSteps.title = "Load Steps (Static Non-Linear)";
LoadSteps.desc = "Ramp static non-linear loads and constraints over N equal steps.";
LiteGraph.registerNodeType("Solvers/Components/LoadSteps", LoadSteps);
