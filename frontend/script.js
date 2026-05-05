const API_BASE_URL = window.location.origin === "http://localhost:5000"
    ? "/api"
    : "http://localhost:5000/api";

const authSection = document.getElementById("authSection");
const crmSection = document.getElementById("crmSection");
const authForm = document.getElementById("authForm");
const authTitle = document.getElementById("authTitle");
const nameGroup = document.getElementById("nameGroup");
const authNameInput = document.getElementById("authName");
const authEmailInput = document.getElementById("authEmail");
const authPasswordInput = document.getElementById("authPassword");
const authSubmitButton = document.getElementById("authSubmitButton");
const toggleAuthButton = document.getElementById("toggleAuthButton");
const userInfo = document.getElementById("userInfo");
const logoutButton = document.getElementById("logoutButton");

const customerForm = document.getElementById("customerForm");
const customerTableBody = document.getElementById("customerTableBody");
const formTitle = document.getElementById("formTitle");
const nameInput = document.getElementById("name");
const companyInput = document.getElementById("company");
const emailInput = document.getElementById("email");
const phoneInput = document.getElementById("phone");
const statusInput = document.getElementById("status");
const valueInput = document.getElementById("value");
const notesInput = document.getElementById("notes");
const submitButton = document.getElementById("submitButton");
const cancelEditButton = document.getElementById("cancelEditButton");
const searchInput = document.getElementById("searchInput");
const statusFilter = document.getElementById("statusFilter");
const customerCount = document.getElementById("customerCount");
const totalStat = document.getElementById("totalStat");
const vipStat = document.getElementById("vipStat");
const valueStat = document.getElementById("valueStat");

let customers = [];
let editCustomerId = null;
let isLoginMode = false;

function isStrongPassword(password) {
    return (
        password.length >= 12 &&
        /[A-Z]/.test(password) &&
        /[a-z]/.test(password) &&
        /[0-9]/.test(password) &&
        /[^A-Za-z0-9]/.test(password)
    );
}

phoneInput.addEventListener("input", function() {
    phoneInput.value = phoneInput.value.replace(/\D/g, "");
});

function getToken() {
    return localStorage.getItem("crmToken");
}

function getUser() {
    return JSON.parse(localStorage.getItem("crmUser"));
}

function saveSession(data) {
    localStorage.setItem("crmToken", data.token);
    localStorage.setItem("crmUser", JSON.stringify(data.user));
}

function clearSession() {
    localStorage.removeItem("crmToken");
    localStorage.removeItem("crmUser");
}

function formatCurrency(value) {
    return new Intl.NumberFormat("en-IN", {
        maximumFractionDigits: 0
    }).format(value || 0);
}

function showAuth() {
    authSection.classList.remove("hidden");
    crmSection.classList.add("hidden");
}

function showCrm() {
    const user = getUser();

    authSection.classList.add("hidden");
    crmSection.classList.remove("hidden");
    userInfo.textContent = user ? `Logged in as ${user.name} (${user.email})` : "";
}

function setAuthMode(loginMode) {
    isLoginMode = loginMode;
    nameGroup.classList.toggle("hidden", isLoginMode);
    authNameInput.required = !isLoginMode;
    authTitle.textContent = isLoginMode ? "Welcome back" : "Create account";
    authSubmitButton.textContent = isLoginMode ? "Login" : "Register";
    toggleAuthButton.textContent = isLoginMode ? "Create new account" : "Already have an account?";
    authForm.reset();
}

function resetForm() {
    customerForm.reset();
    editCustomerId = null;
    formTitle.textContent = "Add customer";
    submitButton.textContent = "Add Customer";
    cancelEditButton.classList.add("hidden");
}

async function apiRequest(path, options = {}) {
    const headers = {
        "Content-Type": "application/json",
        ...(options.headers || {})
    };
    const token = getToken();

    if (token) {
        headers.Authorization = `Bearer ${token}`;
    }

    const response = await fetch(`${API_BASE_URL}${path}`, {
        ...options,
        headers: headers
    });
    const data = await response.json();

    if (!response.ok) {
        throw new Error(data.message || "Something went wrong.");
    }

    return data;
}

function updateStats() {
    const totalValue = customers.reduce(function(total, customer) {
        return total + Number(customer.value || 0);
    }, 0);
    const vipCount = customers.filter(function(customer) {
        return customer.status === "vip";
    }).length;

    totalStat.textContent = customers.length;
    vipStat.textContent = vipCount;
    valueStat.textContent = `INR ${formatCurrency(totalValue)}`;
    customerCount.textContent = `Showing ${getFilteredCustomers().length} of ${customers.length} customers`;
}

function getFilteredCustomers() {
    const searchText = searchInput.value.trim().toLowerCase();
    const selectedStatus = statusFilter.value;

    return customers.filter(function(customer) {
        const matchesSearch = (
            customer.name.toLowerCase().includes(searchText) ||
            customer.email.toLowerCase().includes(searchText) ||
            customer.phone.toLowerCase().includes(searchText) ||
            (customer.company || "").toLowerCase().includes(searchText)
        );
        const matchesStatus = selectedStatus === "all" || customer.status === selectedStatus;

        return matchesSearch && matchesStatus;
    });
}

function renderCustomers() {
    customerTableBody.innerHTML = "";
    const filteredCustomers = getFilteredCustomers();
    updateStats();

    if (customers.length === 0) {
        customerTableBody.innerHTML = `
            <tr>
                <td colspan="6" class="empty-state">No customers yet. Add your first lead and make the board come alive.</td>
            </tr>
        `;
        return;
    }

    if (filteredCustomers.length === 0) {
        customerTableBody.innerHTML = `
            <tr>
                <td colspan="6" class="empty-state">No matching customers found.</td>
            </tr>
        `;
        return;
    }

    filteredCustomers.forEach(function(customer) {
        const row = document.createElement("tr");
        const customerCell = document.createElement("td");
        const contactCell = document.createElement("td");
        const statusCell = document.createElement("td");
        const valueCell = document.createElement("td");
        const notesCell = document.createElement("td");
        const actionsCell = document.createElement("td");
        const avatar = document.createElement("span");
        const identity = document.createElement("div");
        const name = document.createElement("strong");
        const company = document.createElement("small");
        const email = document.createElement("span");
        const phone = document.createElement("small");
        const statusBadge = document.createElement("span");
        const editButton = document.createElement("button");
        const deleteButton = document.createElement("button");

        avatar.classList.add("avatar");
        avatar.textContent = customer.name.charAt(0).toUpperCase();

        identity.classList.add("identity");
        name.textContent = customer.name;
        company.textContent = customer.company || "No company";
        identity.appendChild(name);
        identity.appendChild(company);
        customerCell.classList.add("customer-cell");
        customerCell.appendChild(avatar);
        customerCell.appendChild(identity);

        email.textContent = customer.email;
        phone.textContent = customer.phone;
        contactCell.classList.add("stacked-cell");
        contactCell.appendChild(email);
        contactCell.appendChild(phone);

        statusBadge.textContent = customer.status || "lead";
        statusBadge.classList.add("status-badge", `status-${customer.status || "lead"}`);
        statusCell.appendChild(statusBadge);

        valueCell.textContent = `INR ${formatCurrency(customer.value)}`;
        notesCell.textContent = customer.notes || "-";
        notesCell.classList.add("notes-cell");

        editButton.textContent = "Edit";
        editButton.classList.add("small-button", "edit-button");
        editButton.addEventListener("click", function() {
            startEditCustomer(customer);
        });

        deleteButton.textContent = "Delete";
        deleteButton.classList.add("small-button", "delete-button");
        deleteButton.addEventListener("click", function() {
            deleteCustomer(customer._id);
        });

        actionsCell.classList.add("action-buttons");
        actionsCell.appendChild(editButton);
        actionsCell.appendChild(deleteButton);

        row.appendChild(customerCell);
        row.appendChild(contactCell);
        row.appendChild(statusCell);
        row.appendChild(valueCell);
        row.appendChild(notesCell);
        row.appendChild(actionsCell);
        customerTableBody.appendChild(row);
    });
}

async function fetchCustomers() {
    const data = await apiRequest("/customers");

    customers = data.customers;
    renderCustomers();
}

async function saveCustomer(customer) {
    const isEditing = editCustomerId !== null;
    const path = isEditing ? `/customers/${editCustomerId}` : "/customers";
    const method = isEditing ? "PUT" : "POST";

    await apiRequest(path, {
        method: method,
        body: JSON.stringify(customer)
    });
}

function startEditCustomer(customer) {
    nameInput.value = customer.name;
    companyInput.value = customer.company || "";
    emailInput.value = customer.email;
    phoneInput.value = customer.phone;
    statusInput.value = customer.status || "lead";
    valueInput.value = customer.value || "";
    notesInput.value = customer.notes || "";
    editCustomerId = customer._id;
    formTitle.textContent = "Edit customer";
    submitButton.textContent = "Update Customer";
    cancelEditButton.classList.remove("hidden");
    nameInput.focus();
}

async function deleteCustomer(id) {
    const shouldDelete = confirm("Are you sure you want to delete this customer?");

    if (!shouldDelete) {
        return;
    }

    try {
        await apiRequest(`/customers/${id}`, {
            method: "DELETE"
        });
        await fetchCustomers();
        resetForm();
    } catch (error) {
        alert(error.message);
    }
}

authForm.addEventListener("submit", async function(event) {
    event.preventDefault();

    const path = isLoginMode ? "/auth/login" : "/auth/register";
    const payload = {
        email: authEmailInput.value.trim(),
        password: authPasswordInput.value.trim()
    };

    if (!isLoginMode) {
        payload.name = authNameInput.value.trim();

        if (!isStrongPassword(payload.password)) {
            alert("Password must be at least 12 characters and include uppercase, lowercase, number, and special character.");
            return;
        }
    }

    try {
        const data = await apiRequest(path, {
            method: "POST",
            body: JSON.stringify(payload)
        });

        saveSession(data);
        showCrm();
        await fetchCustomers();
    } catch (error) {
        alert(error.message);
    }
});

toggleAuthButton.addEventListener("click", function() {
    setAuthMode(!isLoginMode);
});

logoutButton.addEventListener("click", function() {
    clearSession();
    customers = [];
    renderCustomers();
    resetForm();
    showAuth();
});

customerForm.addEventListener("submit", async function(event) {
    event.preventDefault();

    const customer = {
        name: nameInput.value.trim(),
        company: companyInput.value.trim(),
        email: emailInput.value.trim(),
        phone: phoneInput.value.trim(),
        status: statusInput.value,
        value: Number(valueInput.value || 0),
        notes: notesInput.value.trim()
    };

    if (customer.name === "" || customer.email === "" || customer.phone === "") {
        alert("Please fill name, email, and phone.");
        return;
    }

    if (!/^\d{10}$/.test(customer.phone)) {
        alert("Phone number must contain exactly 10 digits.");
        return;
    }

    const duplicateCustomer = customers.find(function(existingCustomer) {
        const isCurrentCustomer = existingCustomer._id === editCustomerId;

        return !isCurrentCustomer && (
            existingCustomer.email.toLowerCase() === customer.email.toLowerCase() ||
            existingCustomer.phone === customer.phone
        );
    });

    if (duplicateCustomer) {
        const message = duplicateCustomer.phone === customer.phone
            ? "A customer with this phone number already exists."
            : "A customer with this email already exists.";

        alert(message);
        return;
    }

    try {
        await saveCustomer(customer);
        await fetchCustomers();
        resetForm();
    } catch (error) {
        alert(error.message);
    }
});

cancelEditButton.addEventListener("click", function() {
    resetForm();
});

searchInput.addEventListener("input", function() {
    renderCustomers();
});

statusFilter.addEventListener("change", function() {
    renderCustomers();
});

setAuthMode(false);

if (getToken()) {
    showCrm();
    fetchCustomers().catch(function() {
        clearSession();
        showAuth();
    });
} else {
    showAuth();
}
