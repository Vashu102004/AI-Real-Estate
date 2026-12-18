const Property = require('../models/Property');

// Get All Properties (Admin)
const getAllPropertiesAdmin = async (req, res) => {
    try {
        const properties = await Property.find()
            .populate('owner', 'name email');

        res.status(200).json({
            success: true,
            count: properties.length,
            properties
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// Get Pending Properties
const getPendingProperties = async (req, res) => {
    try {
        const properties = await Property.find({
            status: 'Pending'
        }).populate('owner', 'name email');

        res.status(200).json({
            success: true,
            count: properties.length,
            properties
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// Approve Property
const approveProperty = async (req, res) => {
    try {
        const property = await Property.findById(req.params.id);

        if (!property) {
            return res.status(404).json({
                success: false,
                message: 'Property not found'
            });
        }

        property.status = 'Approved';
        await property.save();

        res.status(200).json({
            success: true,
            message: 'Property approved successfully',
            property
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// Reject Property
const rejectProperty = async (req, res) => {
    try {
        const property = await Property.findById(req.params.id);

        if (!property) {
            return res.status(404).json({
                success: false,
                message: 'Property not found'
            });
        }

        property.status = 'Rejected';
        await property.save();

        res.status(200).json({
            success: true,
            message: 'Property rejected successfully',
            property
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

module.exports = {
    getAllPropertiesAdmin,
    getPendingProperties,
    approveProperty,
    rejectProperty
};