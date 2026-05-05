function simulateExecution(config) {
    const steps = [
        {
            name: "parse_input",
            expected: "intent.features is non-empty",
            passed: config.intent.features.length > 0
        },
        {
            name: "auth_runtime",
            expected: "auth routes and users collection exist",
            passed: config.apiSchema.endpoints.some(function(endpoint) {
                return endpoint.path === "/api/auth/register";
            }) && config.databaseSchema.collections.some(function(collection) {
                return collection.name === "users";
            })
        },
        {
            name: "customer_runtime",
            expected: "customer UI, API, and DB are aligned",
            passed: !config.uiSchema.forms.ContactForm || config.uiSchema.forms.ContactForm.fields.every(function(field) {
                const createEndpoint = config.apiSchema.endpoints.find(function(endpoint) {
                    return endpoint.method === "POST" && endpoint.path === "/api/customers";
                });
                const customerCollection = config.databaseSchema.collections.find(function(collection) {
                    return collection.name === "customers";
                });

                if (!createEndpoint || !customerCollection) {
                    return false;
                }

                return Object.prototype.hasOwnProperty.call(createEndpoint.request, field.name) &&
                    Object.prototype.hasOwnProperty.call(customerCollection.fields, field.name);
            })
        },
        {
            name: "security_runtime",
            expected: "password policy is strong and backend-owned",
            passed: config.authSystem.passwordPolicy.minLength >= 12 &&
                config.authSystem.passwordPolicy.storage === "bcrypt_hash"
        }
    ];

    return {
        executable: steps.every(function(step) {
            return step.passed;
        }) && config.finalStatus === "executable",
        steps: steps
    };
}

module.exports = simulateExecution;
