class TimeStepping {
    constructor() {
        this.properties = {
            "automatic_time_step": false,
            "time_step": 0.1,
            "CFL_number": 1.0,
            "minimum_delta_time": 1.0e-4,
            "maximum_delta_time": 0.1,
            "time_step_table": ""
        };

        this.automatic_time_step = this.addWidget("toggle", "Auto stepping (CFL)", this.properties["automatic_time_step"], {
            property: "automatic_time_step"
        });
        this.time_step = this.addWidget("number", "Time step", this.properties["time_step"], {
            property: "time_step", min: 0.0, step: 0.01, precision: 6
        });
        this.cfl_number = this.addWidget("number", "Target CFL", this.properties["CFL_number"], {
            property: "CFL_number", min: 0.01, step: 0.1, precision: 3
        });
        this.minimum_delta_time = this.addWidget("number", "Min delta time", this.properties["minimum_delta_time"], {
            property: "minimum_delta_time", min: 0.0, step: 0.0001, precision: 6
        });
        this.maximum_delta_time = this.addWidget("number", "Max delta time", this.properties["maximum_delta_time"], {
            property: "maximum_delta_time", min: 0.0, step: 0.01, precision: 6
        });
        this.time_step_table = this.addWidget("text", "Step table (JSON)", this.properties["time_step_table"], {
            property: "time_step_table"
        });

        this.addOutput("Time stepping", "time");
        this.serialize_widgets = true;
        this.size = this.computeSize();
    }

    onExecute() {
        const auto = Boolean(this.automatic_time_step.value);
        const out = {
            "automatic_time_step": auto
        };
        if (auto) {
            out["CFL_number"] = this.cfl_number.value;
            out["minimum_delta_time"] = this.minimum_delta_time.value;
            out["maximum_delta_time"] = this.maximum_delta_time.value;
        } else {
            out["time_step"] = this.time_step.value;
        }
        const rawTable = (this.time_step_table.value || "").trim();
        if (rawTable) {
            try {
                const parsed = JSON.parse(rawTable);
                if (Array.isArray(parsed)) {
                    out["time_step_table"] = parsed;
                }
            } catch (e) {
                /* ignore malformed table until valid JSON */
            }
        }
        this.setOutputData(0, out);
    }
}

TimeStepping.title = "Time Stepping";
TimeStepping.desc = "Configure fixed, adaptive CFL, or tabular Kratos time stepping.";
LiteGraph.registerNodeType("Solvers/TimeStepping", TimeStepping);
