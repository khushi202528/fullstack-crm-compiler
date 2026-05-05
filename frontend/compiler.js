const compilerForm = document.getElementById("compilerForm");
const requirementInput = document.getElementById("requirementInput");
const compileButton = document.getElementById("compileButton");
const exampleButton = document.getElementById("exampleButton");
const evaluateButton = document.getElementById("evaluateButton");
const copyButton = document.getElementById("copyButton");
const jsonOutput = document.getElementById("jsonOutput");
const outputHint = document.getElementById("outputHint");
const metricsPanel = document.getElementById("metricsPanel");
const statusMetric = document.getElementById("statusMetric");
const executableMetric = document.getElementById("executableMetric");
const successMetric = document.getElementById("successMetric");

const API_BASE_URL = window.location.origin === "http://localhost:5000"
    ? "/api"
    : "http://localhost:5000/api";
const examplePrompt = "Build a CRM with login, contacts, dashboard, role-based access, and premium plans";

function showJson(data) {
    jsonOutput.textContent = JSON.stringify(data, null, 2);
}

function setLoading(isLoading, label) {
    compileButton.disabled = isLoading;
    evaluateButton.disabled = isLoading;

    if (label) {
        outputHint.textContent = label;
    }
}

async function requestJson(url, options) {
    const response = await fetch(`${API_BASE_URL}${url}`, options);
    const contentType = response.headers.get("content-type") || "";

    if (!contentType.includes("application/json")) {
        throw new Error("Backend did not return JSON. Open http://localhost:5000/compiler.html and make sure npm.cmd start is running.");
    }

    const data = await response.json();

    if (!response.ok) {
        throw new Error(data.message || "Request failed.");
    }

    return data;
}

function updateCompileMetrics(data) {
    metricsPanel.classList.remove("hidden");
    statusMetric.textContent = data.finalStatus || "-";
    executableMetric.textContent = data.executionSimulation && data.executionSimulation.executable ? "Yes" : "No";
    successMetric.textContent = "-";
}

function updateEvaluationMetrics(data) {
    metricsPanel.classList.remove("hidden");
    statusMetric.textContent = "evaluated";
    executableMetric.textContent = `${data.metrics.totalCases} cases`;
    successMetric.textContent = data.metrics.successRate;
}

compilerForm.addEventListener("submit", async function(event) {
    event.preventDefault();

    const requirement = requirementInput.value.trim();

    if (requirement === "") {
        alert("Please enter a product requirement.");
        return;
    }

    try {
        setLoading(true, "Compiling requirement...");
        const data = await requestJson("/compiler/compile", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                requirement: requirement
            })
        });

        showJson(data);
        updateCompileMetrics(data);
        outputHint.textContent = "Compilation complete.";
    } catch (error) {
        outputHint.textContent = error.message;
        showJson({
            error: error.message
        });
    } finally {
        setLoading(false);
    }
});

exampleButton.addEventListener("click", function() {
    requirementInput.value = examplePrompt;
    requirementInput.focus();
});

evaluateButton.addEventListener("click", async function() {
    try {
        setLoading(true, "Running evaluation suite...");
        const data = await requestJson("/compiler/evaluate");

        showJson(data);
        updateEvaluationMetrics(data);
        outputHint.textContent = "Evaluation complete.";
    } catch (error) {
        outputHint.textContent = error.message;
        showJson({
            error: error.message
        });
    } finally {
        setLoading(false);
    }
});

copyButton.addEventListener("click", async function() {
    try {
        await navigator.clipboard.writeText(jsonOutput.textContent);
        outputHint.textContent = "JSON copied.";
    } catch (error) {
        outputHint.textContent = "Copy failed. Select the JSON manually.";
    }
});
