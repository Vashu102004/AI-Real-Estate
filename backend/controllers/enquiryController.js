const Enquiry = require("../models/Enquiry");
const Property = require("../models/Property");

// Create New Enquiry
const createEnquiry = async (req, res) => {
    try {
        const {
            propertyId,
            name,
            email,
            phone,
            message
        } = req.body;

        const property = await Property.findById(propertyId);

        if (!property) {
            return res.status(404).json({
                success: false,
                message: "Property not found"
            });
        }

        const enquiry = await Enquiry.create({
            propertyId,
            propertyTitle: property.title,
            name,
            email,
            phone,
            message
        });

        res.status(201).json({
            success: true,
            message: "Enquiry submitted successfully!",
            data: enquiry
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// Get All Enquiries
const getEnquiries = async (req, res) => {
    try {
        console.log("Logged In User:", req.user);

        let enquiries;

        // Admin Can View All Enquiries
        if (req.user.role === "admin") {

            enquiries = await Enquiry.find()
                .populate("propertyId")
                .sort({ createdAt: -1 });

        }

        // Owner Can View Own Property Enquiries
        else if (req.user.role === "owner") {

            const properties = await Property.find({
                owner: req.user.id
            }).select("_id");

            const propertyIds = properties.map(
                property => property._id
            );

            enquiries = await Enquiry.find({
                propertyId: { $in: propertyIds }
            })
                .populate("propertyId")
                .sort({ createdAt: -1 });

        }

        else {
            return res.status(403).json({
                success: false,
                message: "You are not authorized to view enquiries"
            });
        }

        res.status(200).json({
            success: true,
            count: enquiries.length,
            data: enquiries
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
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
                message: "Invalid enquiry status"
            });
        }

        const enquiry = await Enquiry.findById(req.params.id);

        if (!enquiry) {
            return res.status(404).json({
                success: false,
                message: "Enquiry not found"
            });
        }

        const property = await Property.findById(enquiry.propertyId);

        if (!property) {
            return res.status(404).json({
                success: false,
                message: "Associated property not found"
            });
        }

        // Check Owner or Admin
        if (
            req.user.role !== "admin" &&
            property.owner.toString() !== req.user.id
        ) {
            return res.status(403).json({
                success: false,
                message: "You are not authorized to update this enquiry"
            });
        }

        enquiry.status = status;

        await enquiry.save();

        res.status(200).json({
            success: true,
            message: "Enquiry status updated successfully!",
            data: enquiry
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// Delete Enquiry
const deleteEnquiry = async (req, res) => {
    try {
        const enquiry = await Enquiry.findById(req.params.id);

        if (!enquiry) {
            return res.status(404).json({
                success: false,
                message: "Enquiry not found"
            });
        }

        const property = await Property.findById(enquiry.propertyId);

        if (!property) {
            return res.status(404).json({
                success: false,
                message: "Associated property not found"
            });
        }

        // Check Owner or Admin
        if (
            req.user.role !== "admin" &&
            property.owner.toString() !== req.user.id
        ) {
            return res.status(403).json({
                success: false,
                message: "You are not authorized to delete this enquiry"
            });
        }

        await enquiry.deleteOne();

        res.status(200).json({
            success: true,
            message: "Enquiry deleted successfully!"
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

module.exports = {
    createEnquiry,
    getEnquiries,
    updateEnquiryStatus,
    deleteEnquiry
};