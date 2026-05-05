const FEATURE_KEYWORDS = {
    authentication: ["login", "register", "auth", "authentication", "signin"],
    contactManagement: ["contact", "customer", "lead", "client"],
    dashboard: ["dashboard", "analytics", "metrics", "report"],
    roleBasedAccess: ["role", "admin", "permission", "access"],
    premiumPlans: ["premium", "plan", "subscription", "billing", "paid"],
    payments: ["payment", "stripe", "checkout", "invoice"]
};

function includesAny(input, words) {
    return words.some(function(word) {
        return input.includes(word);
    });
}

function extractIntent(requirement) {
    const normalizedInput = String(requirement || "").trim().toLowerCase();
    const features = Object.keys(FEATURE_KEYWORDS).filter(function(feature) {
        return includesAny(normalizedInput, FEATURE_KEYWORDS[feature]);
    });

    const conflicts = [];
    const assumptions = [];

    if (normalizedInput.includes("no login") && includesAny(normalizedInput, FEATURE_KEYWORDS.roleBasedAccess)) {
        conflicts.push({
            code: "ROLE_ACCESS_WITHOUT_AUTH",
            message: "Role-based access requires an identity system."
        });
    }

    if (normalizedInput === "" || normalizedInput.split(/\s+/).length < 4) {
        assumptions.push("Input is vague, so default CRM modules are applied.");
    }

    if (features.length === 0 || normalizedInput.includes("crm")) {
        ["authentication", "contactManagement", "dashboard"].forEach(function(feature) {
            if (!features.includes(feature)) {
                features.push(feature);
            }
        });
    }

    if (features.includes("premiumPlans") && !features.includes("payments")) {
        assumptions.push("Premium plans require subscription storage; payment provider remains abstract.");
    }

    return {
        rawInput: requirement,
        productType: normalizedInput.includes("crm") ? "crm" : "business_app",
        features: features.sort(),
        constraints: {
            deterministic: true,
            schemaBound: true,
            executableOutput: true
        },
        assumptions: assumptions,
        conflicts: conflicts
    };
}

module.exports = extractIntent;
