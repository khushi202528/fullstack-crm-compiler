const mongoose = require("mongoose");

const customerSchema = new mongoose.Schema(
    {
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },
        name: {
            type: String,
            required: true,
            trim: true
        },
        email: {
            type: String,
            required: true,
            lowercase: true,
            trim: true
        },
        phone: {
            type: String,
            required: true,
            trim: true,
            match: [/^\d{10}$/, "Phone number must contain exactly 10 digits."]
        },
        company: {
            type: String,
            trim: true,
            default: ""
        },
        status: {
            type: String,
            enum: ["lead", "customer", "vip"],
            default: "lead"
        },
        value: {
            type: Number,
            min: 0,
            default: 0
        },
        notes: {
            type: String,
            trim: true,
            default: ""
        }
    },
    {
        timestamps: true
    }
);

customerSchema.index({ user: 1, email: 1 }, { unique: true });
customerSchema.index({ user: 1, phone: 1 }, { unique: true });

module.exports = mongoose.model("Customer", customerSchema);
