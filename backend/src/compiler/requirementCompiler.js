const extractIntent = require("./intentExtractor");
const designSystem = require("./systemDesigner");
const generateSchemas = require("./schemaGenerator");
const validateAndRepair = require("./validatorRepair");
const simulateExecution = require("./executionSimulator");

function compileRequirement(requirement) {
    const intent = extractIntent(requirement);
    const systemDesign = designSystem(intent);
    const schemas = generateSchemas(systemDesign);

    const candidateConfig = {
        intent: intent,
        systemDesign: systemDesign,
        uiSchema: schemas.uiSchema,
        apiSchema: schemas.apiSchema,
        databaseSchema: schemas.databaseSchema,
        authSystem: schemas.authSystem,
        businessLogic: schemas.businessLogic,
        tradeOffAnalysis: {
            latencyVsQuality: "Staged deterministic generation is slower than one-shot output but easier to validate.",
            costVsReliability: "Repair only invalid sections to avoid regenerating valid schema parts.",
            strictnessVsFlexibility: "Fixed naming and schema conventions reduce hallucination risk.",
            runtimeAwareness: "Every UI field must exist in API request schema and database schema."
        }
    };

    const repairedConfig = validateAndRepair(candidateConfig);
    repairedConfig.executionSimulation = simulateExecution(repairedConfig);

    return repairedConfig;
}

module.exports = compileRequirement;
