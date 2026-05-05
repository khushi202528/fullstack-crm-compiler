function designSystem(intent) {
    const entities = ["User"];
    const roles = ["user"];
    const flows = ["register", "login"];

    if (intent.features.includes("contactManagement")) {
        entities.push("Contact");
        flows.push("createContact", "readContacts", "updateContact", "deleteContact");
    }

    if (intent.features.includes("roleBasedAccess")) {
        roles.push("admin");
        flows.push("authorizeByRole");
    }

    if (intent.features.includes("premiumPlans")) {
        entities.push("Plan", "Subscription");
        roles.push("premium");
        flows.push("upgradePlan", "gatePremiumFeature");
    }

    return {
        architecture: "modular_rest_api",
        runtime: {
            frontend: "html_css_javascript",
            backend: "node_express",
            database: "mongodb",
            auth: "jwt_bcrypt"
        },
        entities: Array.from(new Set(entities)),
        roles: Array.from(new Set(roles)),
        coreFlows: flows,
        constraints: intent.constraints
    };
}

module.exports = designSystem;
