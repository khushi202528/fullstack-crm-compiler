const compileRequirement = require("../compiler/requirementCompiler");
const evaluateCompiler = require("../compiler/evaluator");

function compile(req, res) {
    const requirement = req.body.requirement;

    if (!requirement) {
        return res.status(400).json({
            message: "Requirement is required."
        });
    }

    res.json(compileRequirement(requirement));
}

function evaluate(req, res) {
    res.json(evaluateCompiler());
}

module.exports = {
    compile,
    evaluate
};
