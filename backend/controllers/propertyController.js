const Property = require('../models/Property');

// Add Property
const addProperty = async (req, res) => {
    try {
        if (req.user.role !== 'owner') {
            return res.status(403).json({
                success: false,
                message: 'Only owners can add properties'
            });
        }

        const {
            title,
            description,
            propertyType,
            listingType,
            price,
            location,
            area,
            bedrooms,
            bathrooms,
            amenities,
            images
        } = req.body;

        const property = await Property.create({
            title,
            description,
            propertyType,
            listingType,
            price,
            location,
            area,
            bedrooms,
            bathrooms,
            amenities,
            images,
            owner: req.user.id,
            status: 'Pending'
        });

        res.status(201).json({
            success: true,
            message: 'Property added successfully. Waiting for admin approval.',
            property
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// Get All Approved Properties (Public)
const getAllProperties = async (req, res) => {
    try {
        const properties = await Property.find({
            status: 'Approved'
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

// Get Single Approved Property (Public)
const getSingleProperty = async (req, res) => {
    try {
        const property = await Property.findOne({
            _id: req.params.id,
            status: 'Approved'
        }).populate('owner', 'name email');

        if (!property) {
            return res.status(404).json({
                success: false,
                message: 'Property not found or not approved'
            });
        }

        res.status(200).json({
            success: true,
            property
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// Update Property
const updateProperty = async (req, res) => {
    try {
        const property = await Property.findById(req.params.id);

        if (!property) {
            return res.status(404).json({
                success: false,
                message: 'Property not found'
            });
        }

        if (property.owner.toString() !== req.user.id) {
            return res.status(403).json({
                success: false,
                message: 'You are not authorized to update this property'
            });
        }

        const allowedFields = [
            'title',
            'description',
            'propertyType',
            'listingType',
            'price',
            'location',
            'area',
            'bedrooms',
            'bathrooms',
            'amenities',
            'images'
        ];

        allowedFields.forEach((field) => {
            if (req.body[field] !== undefined) {
                property[field] = req.body[field];
            }
        });

        // Updated property needs admin approval again
        property.status = 'Pending';

        await property.save();

        res.status(200).json({
            success: true,
            message: 'Property updated successfully. Waiting for admin approval.',
            property
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// Delete Property
const deleteProperty = async (req, res) => {
    try {
        const property = await Property.findById(req.params.id);

        if (!property) {
            return res.status(404).json({
                success: false,
                message: 'Property not found'
            });
        }

        if (property.owner.toString() !== req.user.id) {
            return res.status(403).json({
                success: false,
                message: 'You are not authorized to delete this property'
            });
        }

        await property.deleteOne();

        res.status(200).json({
            success: true,
            message: 'Property deleted successfully'
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

module.exports = {
    addProperty,
    getAllProperties,
    getSingleProperty,
    updateProperty,
    deleteProperty
};