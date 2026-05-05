const Customer = require("../models/Customer");

async function findDuplicateCustomer(userId, email, phone, ignoredCustomerId) {
    const duplicateCustomer = await Customer.findOne({
        user: userId,
        _id: {
            $ne: ignoredCustomerId
        },
        $or: [
            { email: email },
            { phone: phone }
        ]
    });

    if (!duplicateCustomer) {
        return null;
    }

    if (duplicateCustomer.email === email) {
        return "A customer with this email already exists.";
    }

    return "A customer with this phone number already exists.";
}

async function getCustomers(req, res) {
    try {
        const customers = await Customer.find({ user: req.user._id }).sort({ createdAt: -1 });

        res.json({
            customers: customers
        });
    } catch (error) {
        res.status(500).json({
            message: "Failed to fetch customers"
        });
    }
}

async function createCustomer(req, res) {
    try {
        const duplicateMessage = await findDuplicateCustomer(
            req.user._id,
            req.body.email,
            req.body.phone,
            null
        );

        if (duplicateMessage) {
            return res.status(400).json({
                message: duplicateMessage
            });
        }

        const customer = await Customer.create({
            name: req.body.name,
            email: req.body.email,
            phone: req.body.phone,
            company: req.body.company,
            status: req.body.status,
            value: req.body.value,
            notes: req.body.notes,
            user: req.user._id
        });

        res.status(201).json({
            customer: customer
        });
    } catch (error) {
        let message = "Failed to create customer";

        if (error.code === 11000) {
            message = error.keyPattern && error.keyPattern.phone
                ? "A customer with this phone number already exists."
                : "A customer with this email already exists.";
        }

        res.status(400).json({
            message: message
        });
    }
}

async function updateCustomer(req, res) {
    try {
        const duplicateMessage = await findDuplicateCustomer(
            req.user._id,
            req.body.email,
            req.body.phone,
            req.params.id
        );

        if (duplicateMessage) {
            return res.status(400).json({
                message: duplicateMessage
            });
        }

        const customer = await Customer.findOneAndUpdate(
            {
                _id: req.params.id,
                user: req.user._id
            },
            {
                name: req.body.name,
                email: req.body.email,
                phone: req.body.phone,
                company: req.body.company,
                status: req.body.status,
                value: req.body.value,
                notes: req.body.notes
            },
            {
                new: true,
                runValidators: true
            }
        );

        if (!customer) {
            return res.status(404).json({
                message: "Customer not found"
            });
        }

        res.json({
            customer: customer
        });
    } catch (error) {
        let message = "Failed to update customer";

        if (error.code === 11000) {
            message = error.keyPattern && error.keyPattern.phone
                ? "A customer with this phone number already exists."
                : "A customer with this email already exists.";
        }

        res.status(400).json({
            message: message
        });
    }
}

async function deleteCustomer(req, res) {
    try {
        const customer = await Customer.findOneAndDelete({
            _id: req.params.id,
            user: req.user._id
        });

        if (!customer) {
            return res.status(404).json({
                message: "Customer not found"
            });
        }

        res.json({
            message: "Customer deleted successfully"
        });
    } catch (error) {
        res.status(400).json({
            message: "Failed to delete customer"
        });
    }
}

module.exports = {
    getCustomers,
    createCustomer,
    updateCustomer,
    deleteCustomer
};
