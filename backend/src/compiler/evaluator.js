const compileRequirement = require("./requirementCompiler");

const REAL_PROMPTS = [
    "Build a CRM with login, contacts, dashboard, role-based access, and premium plans",
    "Build a SaaS task manager with teams, billing, dashboard, and admin roles",
    "Build an inventory app with suppliers, products, low-stock alerts, and staff roles"
];

const EDGE_CASES = [
    {
        type: "vague",
        prompt: "Build a CRM"
    },
    {
        type: "conflicting",
        prompt: "Build a CRM with no login but role-based access"
    },
    {
        type: "incomplete",
        prompt: "Build a CRM with premium plans"
    }
];

function evaluateCompiler() {
    const cases = REAL_PROMPTS.map(function(prompt) {
        return {
            type: "real",
            prompt: prompt
        };
    }).concat(EDGE_CASES);

    const results = cases.map(function(testCase) {
        const output = compileRequirement(testCase.prompt);

        return {
            type: testCase.type,
            prompt: testCase.prompt,
            finalStatus: output.finalStatus,
            executable: output.executionSimulation.executable,
            retryCount: output.validationReport.retryCount,
            failureTypes: output.validationReport.logicalInconsistencies.map(function(issue) {
                return issue.code;
            })
        };
    });

    const successes = results.filter(function(result) {
        return result.executable || result.finalStatus === "requires_clarification";
    }).length;

    return {
        results: results,
        metrics: {
            successRate: `${Math.round((successes / results.length) * 100)}%`,
            totalCases: results.length,
            totalRetries: results.reduce(function(total, result) {
                return total + result.retryCount;
            }, 0),
            failureTypes: Array.from(new Set(results.flatMap(function(result) {
                return result.failureTypes;
            })))
        }
    };
}

module.exports = evaluateCompiler;
