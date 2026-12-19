const mongoose = require("mongoose");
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

        if (!propertyId || !name || !email || !phone || !message) {
            return res.status(400).json({
                success: false,
                message: "All enquiry fields are required"
            });
        }

        if (!mongoose.Types.ObjectId.isValid(propertyId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid property ID"
            });
        }

        const property = await Property.findById(propertyId);

        if (!property) {
            return res.status(404).json({
                success: false,
                message: "Property not found"
            });
        }

        const enquiry = await Enquiry.create({
            propertyId,
            userId: req.user ? req.user.id : null,
            propertyTitle: property.title,
            name: name.trim(),
            email: email.trim().toLowerCase(),
            phone: phone.trim(),
            message: message.trim()
        });

        return res.status(201).json({
            success: true,
            message: "Enquiry submitted successfully!",
            data: enquiry
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// Get Logged-in User's Own Enquiries
const getMyEnquiries = async (req, res) => {
    try {
        const enquiries = await Enquiry.find({
            $or: [
                { userId: req.user.id },
                { email: req.user.email }
            ]
        })
            .populate("propertyId", "title city location price listingType propertyType images")
            .sort({ createdAt: -1 });

        return res.status(200).json({
            success: true,
            count: enquiries.length,
            data: enquiries
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// Get Enquiries (Admin or Owner)
const getEnquiries = async (req, res) => {
    try {
        let enquiries;

        if (req.user.role === "admin") {
            enquiries = await Enquiry.find()
                .populate("propertyId", "title city location price owner")
                .sort({ createdAt: -1 });
        } else if (req.user.role === "owner") {
            const properties = await Property.find({
                owner: req.user.id
            }).select("_id");

            const propertyIds = properties.map((property) => property._id);

            enquiries = await Enquiry.find({
                propertyId: { $in: propertyIds }
            })
                .populate("propertyId", "title city location price")
                .sort({ createdAt: -1 });
        } else {
            return res.status(403).json({
                success: false,
                message: "You are not authorized to view enquiries"
            });
        }

        return res.status(200).json({
            success: true,
            count: enquiries.length,
            data: enquiries
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// Update Enquiry Status
const updateEnquiryStatus = async (req, res) => {
    try {
        if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid enquiry ID"
            });
        }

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

        return res.status(200).json({
            success: true,
            message: "Enquiry status updated successfully!",
            data: enquiry
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// Delete Enquiry
const deleteEnquiry = async (req, res) => {
    try {
        if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid enquiry ID"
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

        if (
            req.user.role !== "admin" &&
            (!property || property.owner.toString() !== req.user.id)
        ) {
            return res.status(403).json({
                success: false,
                message: "You are not authorized to delete this enquiry"
            });
        }

        await enquiry.deleteOne();

        return res.status(200).json({
            success: true,
            message: "Enquiry deleted successfully!"
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

module.exports = {
    createEnquiry,
    getMyEnquiries,
    getEnquiries,
    updateEnquiryStatus,
    deleteEnquiry
};
