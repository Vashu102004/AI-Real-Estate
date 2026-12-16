const mongoose = require("mongoose");

const enquirySchema = new mongoose.Schema(
    {
        propertyId: {
            type: String,
            required: true,
        },

        propertyTitle: {
            type: String,
            required: true,
        },

        name: {
            type: String,
            required: true,
            trim: true,
        },

        email: {
            type: String,
            required: true,
            trim: true,
        },

        phone: {
            type: String,
            required: true,
        },

        message: {
            type: String,
            required: true,
        },

        status: {
            type: String,
            enum: ["New", "Contacted", "Closed"],
            default: "New",
        },
    },
    {
        timestamps: true,
    }
);

module.exports = mongoose.model("Enquiry", enquirySchema);