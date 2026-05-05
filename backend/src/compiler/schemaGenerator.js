function generateUiSchema(systemDesign) {
    const pages = [
        {
            id: "authPage",
            route: "/auth",
            requiresAuth: false,
            components: ["RegisterForm", "LoginForm"]
        }
    ];
    const forms = {
        RegisterForm: {
            fields: [
                { name: "name", type: "string", required: true },
                { name: "email", type: "email", required: true },
                { name: "password", type: "password", required: true }
            ]
        }
    };

    if (systemDesign.entities.includes("Contact")) {
        pages.push(
            {
                id: "dashboardPage",
                route: "/dashboard",
                requiresAuth: true,
                components: ["MetricCards", "RecentContactsTable"]
            },
            {
                id: "contactsPage",
                route: "/contacts",
                requiresAuth: true,
                components: ["ContactForm", "ContactTable", "SearchFilter"]
            }
        );
        forms.ContactForm = {
            fields: [
                { name: "name", type: "string", required: true },
                { name: "email", type: "email", required: true },
                { name: "phone", type: "phone", required: true },
                { name: "company", type: "string", required: false },
                { name: "status", type: "enum", values: ["lead", "customer", "vip"], required: true },
                { name: "value", type: "number", required: false },
                { name: "notes", type: "string", required: false }
            ]
        };
    }

    if (systemDesign.entities.includes("Plan")) {
        pages.push({
            id: "plansPage",
            route: "/plans",
            requiresAuth: true,
            components: ["PlanCards", "UpgradeButton"]
        });
    }

    return {
        pages: pages,
        forms: forms
    };
}

function generateApiSchema(systemDesign) {
    const endpoints = [
        {
            method: "POST",
            path: "/api/auth/register",
            auth: false,
            request: { name: "string", email: "email", password: "password" },
            response: { token: "string", user: "User" }
        },
        {
            method: "POST",
            path: "/api/auth/login",
            auth: false,
            request: { email: "email", password: "password" },
            response: { token: "string", user: "User" }
        }
    ];

    if (systemDesign.entities.includes("Contact")) {
        endpoints.push(
            {
                method: "GET",
                path: "/api/customers",
                auth: true,
                request: {},
                response: { customers: "Contact[]" }
            },
            {
                method: "POST",
                path: "/api/customers",
                auth: true,
                request: {
                    name: "string",
                    email: "email",
                    phone: "phone",
                    company: "string",
                    status: "lead|customer|vip",
                    value: "number",
                    notes: "string"
                },
                response: { customer: "Contact" }
            },
            {
                method: "PUT",
                path: "/api/customers/:id",
                auth: true,
                request: {
                    name: "string",
                    email: "email",
                    phone: "phone",
                    company: "string",
                    status: "lead|customer|vip",
                    value: "number",
                    notes: "string"
                },
                response: { customer: "Contact" }
            },
            {
                method: "DELETE",
                path: "/api/customers/:id",
                auth: true,
                request: {},
                response: { message: "string" }
            }
        );
    }

    return {
        baseUrl: "/api",
        endpoints: endpoints
    };
}

function generateDatabaseSchema(systemDesign) {
    const collections = [
        {
            name: "users",
            fields: {
                _id: "ObjectId",
                name: "string",
                email: "string:unique",
                password: "bcrypt_hash",
                role: "user|admin|premium",
                createdAt: "Date",
                updatedAt: "Date"
            }
        }
    ];

    if (systemDesign.entities.includes("Contact")) {
        collections.push({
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
                notes: "string",
                createdAt: "Date",
                updatedAt: "Date"
            },
            indexes: [
                { fields: ["user", "email"], unique: true },
                { fields: ["user", "phone"], unique: true }
            ]
        });
    }

    if (systemDesign.entities.includes("Subscription")) {
        collections.push(
            {
                name: "plans",
                fields: {
                    _id: "ObjectId",
                    name: "free|premium",
                    contactLimit: "number",
                    advancedDashboard: "boolean"
                }
            },
            {
                name: "subscriptions",
                fields: {
                    _id: "ObjectId",
                    user: "ObjectId",
                    plan: "ObjectId",
                    status: "active|inactive|cancelled",
                    startedAt: "Date",
                    expiresAt: "Date"
                }
            }
        );
    }

    return {
        database: "mongodb",
        collections: collections
    };
}

function generateSchemas(systemDesign) {
    return {
        uiSchema: generateUiSchema(systemDesign),
        apiSchema: generateApiSchema(systemDesign),
        databaseSchema: generateDatabaseSchema(systemDesign),
        authSystem: {
            strategy: "jwt",
            passwordPolicy: {
                minLength: 12,
                requiresUppercase: true,
                requiresLowercase: true,
                requiresNumber: true,
                requiresSpecialCharacter: true,
                storage: "bcrypt_hash"
            },
            roles: systemDesign.roles
        },
        businessLogic: {
            ownershipRule: "customers.user must equal authenticated user id",
            duplicateRules: ["unique customer email per user", "unique customer phone per user"],
            premiumGating: systemDesign.entities.includes("Subscription")
                ? "premium dashboard requires premium or admin role"
                : "not_applicable"
        }
    };
}

module.exports = generateSchemas;
