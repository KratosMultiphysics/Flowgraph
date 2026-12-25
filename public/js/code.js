
LiteGraph.node_images_path = "../nodes_data/";

var editor = new LiteGraph.Editor("main");

window.graphcanvas = editor.graphcanvas;
window.graph = editor.graph;
window.graphcanvas.title_text_font = '400 16px "Roboto"';

const FLOWGRAPH_BACKUP_KEY = "kratos-flowgraph-backup";

window.addEventListener("resize", function() { editor.graphcanvas.resize(); } );
window.onbeforeunload = function(){
	try {
		if (graph && graph._nodes && graph._nodes.length > 0) {
			localStorage.setItem(FLOWGRAPH_BACKUP_KEY, JSON.stringify(graph.serialize()));
		}
	} catch (e) { /* storage unavailable */ }
};

window.restoreFlowgraphDraft = function() {
	try {
		const raw = localStorage.getItem(FLOWGRAPH_BACKUP_KEY) || localStorage.getItem("litegraphg demo backup");
		if (!raw) return false;
		const parsed = JSON.parse(raw);
		if (is_litegraph_json(parsed)) {
			graph.configure(parsed);
			return true;
		}
	} catch (e) { /* ignore corrupt backup */ }
	return false;
};

document.querySelector("#play-graph").addEventListener("click", function() {
    graph.runStep();
});

document.querySelector("#load-graph").addEventListener('change', (event) => {
	const fileList = event.target.files;
	if (!fileList || !fileList.length) return;
	graph.load(fileList[0]);
	const nameEl = document.getElementById('download-name');
	if (nameEl) {
		nameEl.value = fileList[0].name;
	}
	event.target.value = "";
});

document.querySelector("#save-graph").addEventListener("click",function(){
	var data = JSON.stringify( graph.serialize() );
	var file = new Blob( [ data ] );
	var url = URL.createObjectURL( file );
	var element = document.createElement("a");
	element.setAttribute('href', url);

	var name = 'graph.json';

	element.setAttribute('download', name );
	element.style.display = 'none';
	document.body.appendChild(element);
	element.click();
	document.body.removeChild(element);
	setTimeout( function(){ URL.revokeObjectURL( url ); }, 1000*60 ); //wait one minute to revoke url	
});

document.querySelector('#expt-group').addEventListener("click", function() {
    var serialization_data = {"nodes":[], "links":[]};
    var nodes_id = [];

    for(var node in graphcanvas.selected_nodes) {
        serialization_data["nodes"].push(graphcanvas.selected_nodes[node].serialize());
        nodes_id.push(graphcanvas.selected_nodes[node].id);
    };

    for(var link in graph.links) {
        if (nodes_id.includes(graph.links[link].origin_id) && nodes_id.includes(graph.links[link].target_id)) {
            serialization_data["links"].push(graph.links[link].serialize());
        }
    };

    var data = JSON.stringify(serialization_data);
    var element = document.createElement("a");
    
    element.setAttribute('href', 'data:text/plain;charset=utf-8,' + encodeURIComponent(data));
	element.setAttribute('download', "selection.json" );
	element.style.display = 'none';

	document.body.appendChild(element);
	element.click();
	document.body.removeChild(element);
});

document.querySelector('#impt-group').addEventListener('change', (event) => {
    const LINK_OBJECT_ID = 0;
    const LINK_ORIGIN_ID = 1;
    const LINK_TARGET_ID = 3;

	const fileData = event.target.files;
    const reader = new FileReader();
    reader.onload = function(event) {
        import_group = JSON.parse(event.target.result);

        // Modify node and links id's as we cannot assume the same entities or other entities
        // with the same id are used in the grapgh
        var last_node_id = graph.last_node_id;
        var last_link_id = graph.last_link_id;
        var new_node_ids_map = {};
        var new_link_ids_map = {};

        // Nodes
        for(var node in import_group["nodes"]) {
            const old_id = import_group["nodes"][node]["id"]
            const new_id = ++last_node_id;
            new_node_ids_map[old_id] = new_id;
            import_group["nodes"][node]["id"] = new_id;
        }

        for(var link in import_group["links"]) {
            if (import_group["links"][link][LINK_ORIGIN_ID] in new_node_ids_map) {
                import_group["links"][link][LINK_ORIGIN_ID] = new_node_ids_map[import_group["links"][link][LINK_ORIGIN_ID]];
            }
            if (import_group["links"][link][LINK_TARGET_ID] in new_node_ids_map) {
                import_group["links"][link][LINK_TARGET_ID] = new_node_ids_map[import_group["links"][link][LINK_TARGET_ID]];
            }
        }

        graph.last_node_id = last_node_id;
        
        // Links
        for(var link in import_group["links"]) {
            const old_id = import_group["links"][link][LINK_OBJECT_ID]
            const new_id = ++last_link_id;
            new_link_ids_map[old_id] = new_id;
            import_group["links"][link][LINK_OBJECT_ID] = new_id;
        }

        for(var node in import_group["nodes"]) {
            for(var input in import_group["nodes"][node]["inputs"]) {
                if( import_group["nodes"][node]["inputs"][input]["link"] in new_link_ids_map) {
                    import_group["nodes"][node]["inputs"][input]["link"] = new_link_ids_map[import_group["nodes"][node]["inputs"][input]["link"]];
                }
            }

            for(var output in import_group["nodes"][node]["outputs"]) {
                for(var link in import_group["nodes"][node]["outputs"][output]["links"]) {
                    if( import_group["nodes"][node]["outputs"][output]["links"][link] in new_link_ids_map) {
                        import_group["nodes"][node]["outputs"][output]["links"][link] = new_link_ids_map[import_group["nodes"][node]["outputs"][output]["links"][link]];
                    }
                }
            }
        }

        graph.last_link_id = last_link_id;

        const data = {
            nodes: import_group["nodes"],
            links: import_group["links"],
            version: LiteGraph.VERSION
        };

        graph.configure_selection(data, true);
    };
    reader.readAsText(fileData[0]);
});

const templateSelect = document.querySelector('#template-select');
if (templateSelect) {
    templateSelect.addEventListener('change', (event) => {
        const key = event.target.value;
        if (!key || !window.FLOWGRAPH_TEMPLATES || !window.FLOWGRAPH_TEMPLATES[key]) return;
        const tpl = window.FLOWGRAPH_TEMPLATES[key];
        graph.configure_project_parameters(JSON.parse(JSON.stringify(tpl.params)));
        event.target.value = "";
    });
}

const importPpInput = document.querySelector('#import-pp');
if (importPpInput) {
    importPpInput.addEventListener('change', (event) => {
        const files = event.target.files;
        if (!files || !files.length) return;
        const reader = new FileReader();
        reader.onload = function (ev) {
            try {
                const parsed = JSON.parse(ev.target.result);
                if (typeof is_kratos_json === "function" && is_kratos_json(parsed)) {
                    graph.configure_project_parameters(parsed);
                } else {
                    alert("File does not look like a Kratos ProjectParameters.json.");
                }
            } catch (err) {
                alert("Invalid JSON file: " + err.message);
            }
        };
        reader.readAsText(files[0]);
        event.target.value = "";
    });
}

const validateBtn = document.querySelector('#validate-graph');
if (validateBtn) {
    validateBtn.addEventListener('click', () => {
        if (typeof window.validateFlowgraph !== "function") return;
        const report = window.validateFlowgraph(graph);
        const box = document.getElementById('preflight-summary');
        if (box) {
            const lines = [];
            lines.push(`<strong>Preflight:</strong> ${report.ok ? "OK" : report.errors.length + " error(s)"}` +
                (report.warnings.length ? `, ${report.warnings.length} warning(s)` : ""));
            if (report.requiredApps.length) {
                lines.push(`<div><strong>Required Kratos Apps:</strong> ${report.requiredApps.join(", ")}</div>`);
            }
            for (const e of report.errors) {
                lines.push(`<div style="color:#ff6b6b;">&#x2716; ${e}</div>`);
            }
            for (const w of report.warnings) {
                lines.push(`<div style="color:#ffd166;">&#x26A0; ${w}</div>`);
            }
            box.innerHTML = lines.join("");
            box.style.display = "block";
        }
        const side = document.getElementById('side-viewer');
        if (side && side.getAttribute('toggled') === 'collapsed' && typeof openNav === "function") {
            openNav();
        }
    });
}

const clearBtn = document.querySelector('#clear-graph');
if (clearBtn) {
    clearBtn.addEventListener('click', () => {
        graph.clear();
        const box = document.getElementById('preflight-summary');
        if (box) box.style.display = "none";
    });
}