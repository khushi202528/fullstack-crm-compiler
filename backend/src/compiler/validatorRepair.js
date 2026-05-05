const REQUIRED_TOP_LEVEL_KEYS = [
    "intent",
    "systemDesign",
    "uiSchema",
    "apiSchema",
    "databaseSchema",
    "authSystem",
    "businessLogic"
];

function hasCollection(databaseSchema, name) {
    return databaseSchema.collections.some(function(collection) {
        return collection.name === name;
    });
}

function hasEndpoint(apiSchema, method, path) {
    return apiSchema.endpoints.some(function(endpoint) {
        return endpoint.method === method && endpoint.path === path;
    });
}

function validateAndRepair(config) {
    const report = {
        validJson: true,
        missingFields: [],
        schemaMismatches: [],
        logicalInconsistencies: [],
        repairsApplied: [],
        retryCount: 0
    };

    REQUIRED_TOP_LEVEL_KEYS.forEach(function(key) {
        if (!Object.prototype.hasOwnProperty.call(config, key)) {
            report.missingFields.push(key);
        }
    });

    if (!config.databaseSchema.collections) {
        config.databaseSchema.collections = [];
        report.repairsApplied.push("databaseSchema.collections was missing and was initialized.");
    }

    if (!hasCollection(config.databaseSchema, "users")) {
        config.databaseSchema.collections.unshift({
            name: "users",
            fields: {
                _id: "ObjectId",
                name: "string",
                email: "string:unique",
                password: "bcrypt_hash",
                role: "user|admin|premium"
            }
        });
        report.schemaMismatches.push("Auth requires users collection.");
        report.repairsApplied.push("Added users collection for auth consistency.");
    }

    if (hasEndpoint(config.apiSchema, "POST", "/api/customers") && !hasCollection(config.databaseSchema, "customers")) {
        report.schemaMismatches.push("Customer API exists but customers collection was missing.");
        config.databaseSchema.collections.push({
            name: "customers",
            fields: {
                _id: "ObjectId",
                user: "ObjectId",
                name: "string",
                email: "email",
                phone: "phone",
                company: "string",
                status: "lead|customer|vip",
                value: "number",
                notes: "string"
            }
        });
        report.repairsApplied.push("Added customers collection because customer API endpoints exist.");
    }

    if (config.intent.conflicts.length > 0) {
        report.logicalInconsistencies = config.intent.conflicts;
        config.finalStatus = "requires_clarification";
    } else {
        config.finalStatus = "executable";
    }

    config.validationReport = report;
    return config;
}

module.exports = validateAndRepair;
