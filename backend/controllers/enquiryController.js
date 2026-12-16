const Enquiry = require("../models/Enquiry");

// Create New Enquiry
const createEnquiry = async (req, res) => {
    try {
        const {
            propertyId,
            propertyTitle,
            name,
            email,
            phone,
            message,
        } = req.body;

        const enquiry = await Enquiry.create({
            propertyId,
            propertyTitle,
            name,
            email,
            phone,
            message,
        });

        res.status(201).json({
            success: true,
            message: "Enquiry submitted successfully!",
            data: enquiry,
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};


// Get All Enquiries
const getEnquiries = async (req, res) => {
    try {
        const enquiries = await Enquiry.find().sort({
            createdAt: -1,
        });

        res.status(200).json({
            success: true,
            count: enquiries.length,
            data: enquiries,
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};


// Update Enquiry Status
const updateEnquiryStatus = async (req, res) => {
    try {
        const { status } = req.body;

        const allowedStatuses = ["New", "Contacted", "Closed"];

        if (!allowedStatuses.includes(status)) {
            return res.status(400).json({
                success: false,
                message: "Invalid enquiry status.",
            });
        }

        const enquiry = await Enquiry.findByIdAndUpdate(
            req.params.id,
            { status },
            {
                new: true,
                runValidators: true,
            }
        );

        if (!enquiry) {
            return res.status(404).json({
                success: false,
                message: "Enquiry not found.",
            });
        }

        res.status(200).json({
            success: true,
            message: "Enquiry status updated successfully!",
            data: enquiry,
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};


// Delete Enquiry
const deleteEnquiry = async (req, res) => {
    try {
        const enquiry = await Enquiry.findByIdAndDelete(req.params.id);

        if (!enquiry) {
            return res.status(404).json({
                success: false,
                message: "Enquiry not found.",
            });
        }

        res.status(200).json({
            success: true,
            message: "Enquiry deleted successfully!",
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};


module.exports = {
    createEnquiry,
    getEnquiries,
    updateEnquiryStatus,
    deleteEnquiry,
};