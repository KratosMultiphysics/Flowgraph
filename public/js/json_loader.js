function is_litegraph_json(data) {
    return data.last_node_id && data.last_link_id && data.nodes;
}

function is_kratos_json(data) {
    if (!data || typeof data !== "object") return false;
    const isMultiStage = Boolean(data.orchestrator && data.stages);
    const isSingleStage = Boolean(data.problem_data && data.solver_settings);
    return isMultiStage || isSingleStage;
}

function load_kratos_json(data) {
    if (window.graph && typeof window.graph.configure_project_parameters === "function") {
        window.graph.configure_project_parameters(data);
        return 1;
    }
    return 0;
}