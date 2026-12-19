const mongoose = require('mongoose');
const Property = require('../models/Property');
const User = require('../models/User');
const Enquiry = require('../models/Enquiry');

// Get Platform Statistics & Analytics (Admin)
const getAdminStats = async (req, res) => {
    try {
        const [users, properties, enquiries] = await Promise.all([
            User.find().select('role isActive createdAt'),
            Property.find().select('status propertyType listingType city availabilityStatus price'),
            Enquiry.find().select('status createdAt')
        ]);

        const totalUsers = users.filter((u) => u.role === 'user').length;
        const totalOwners = users.filter((u) => u.role === 'owner').length;
        const totalAdmins = users.filter((u) => u.role === 'admin').length;

        const totalProperties = properties.length;
        const pendingProperties = properties.filter((p) => p.status === 'Pending').length;
        const approvedProperties = properties.filter((p) => p.status === 'Approved').length;
        const rejectedProperties = properties.filter((p) => p.status === 'Rejected').length;

        const totalEnquiries = enquiries.length;
        const newEnquiries = enquiries.filter((e) => !e.status || e.status === 'New').length;
        const contactedEnquiries = enquiries.filter((e) => e.status === 'Contacted').length;
        const closedEnquiries = enquiries.filter((e) => e.status === 'Closed').length;

        const typeCounts = {};
        const listingCounts = { Buy: 0, Rent: 0 };
        const cityCounts = {};

        properties.forEach((prop) => {
            if (prop.propertyType) {
                typeCounts[prop.propertyType] = (typeCounts[prop.propertyType] || 0) + 1;
            }
            if (prop.listingType) {
                listingCounts[prop.listingType] = (listingCounts[prop.listingType] || 0) + 1;
            }
            const cityName = (prop.city || 'Indore').trim();
            cityCounts[cityName] = (cityCounts[cityName] || 0) + 1;
        });

        const propertiesByType = Object.entries(typeCounts).map(([label, count]) => ({ label, count }));
        const topCities = Object.entries(cityCounts)
            .map(([city, count]) => ({ city, count }))
            .sort((a, b) => b.count - a.count)
            .slice(0, 6);

        return res.status(200).json({
            success: true,
            data: {
                totalAccounts: users.length,
                totalUsers,
                totalOwners,
                totalAdmins,
                totalProperties,
                pendingProperties,
                approvedProperties,
                rejectedProperties,
                totalEnquiries,
                newEnquiries,
                contactedEnquiries,
                closedEnquiries,
                listingCounts,
                propertiesByType,
                topCities
            }
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// Get All Properties (Admin)
const getAllPropertiesAdmin = async (req, res) => {
    try {
        const properties = await Property.find()
            .populate('owner', 'name email phone')
            .sort({ createdAt: -1 });

        return res.status(200).json({
            success: true,
            count: properties.length,
            properties
        });
    } catch (error) {
        return res.status(500).json({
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
        })
            .populate('owner', 'name email phone')
            .sort({ createdAt: -1 });

        return res.status(200).json({
            success: true,
            count: properties.length,
            properties
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// Approve Property
const approveProperty = async (req, res) => {
    try {
        if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid property ID'
            });
        }

        const property = await Property.findById(req.params.id);

        if (!property) {
            return res.status(404).json({
                success: false,
                message: 'Property not found'
            });
        }

        property.status = 'Approved';
        await property.save();

        return res.status(200).json({
            success: true,
            message: 'Property approved successfully',
            property
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// Reject Property
const rejectProperty = async (req, res) => {
    try {
        if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid property ID'
            });
        }

        const property = await Property.findById(req.params.id);

        if (!property) {
            return res.status(404).json({
                success: false,
                message: 'Property not found'
            });
        }

        property.status = 'Rejected';
        await property.save();

        return res.status(200).json({
            success: true,
            message: 'Property rejected successfully',
            property
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// Delete Any Property (Admin)
const deletePropertyAdmin = async (req, res) => {
    try {
        if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid property ID'
            });
        }

        const property = await Property.findById(req.params.id);
        if (!property) {
            return res.status(404).json({
                success: false,
                message: 'Property not found'
            });
        }

        await Enquiry.deleteMany({ propertyId: property._id });
        await property.deleteOne();

        return res.status(200).json({
            success: true,
            message: 'Property deleted successfully'
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// Get All Users (Admin)
const getAllUsers = async (req, res) => {
    try {
        const users = await User.find()
            .select('-password')
            .sort({ createdAt: -1 });

        return res.status(200).json({
            success: true,
            count: users.length,
            users
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// Update User Role or Active Status (Admin)
const updateUserAdmin = async (req, res) => {
    try {
        if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid user ID'
            });
        }

        if (req.params.id === req.user.id) {
            return res.status(400).json({
                success: false,
                message: 'You cannot modify your own admin status or role here'
            });
        }

        const { role, isActive } = req.body;
        const updates = {};

        if (role !== undefined) {
            const normalizedRole = String(role).trim().toLowerCase();
            if (!['user', 'owner', 'admin'].includes(normalizedRole)) {
                return res.status(400).json({
                    success: false,
                    message: 'Invalid role'
                });
            }
            updates.role = normalizedRole;
        }

        if (isActive !== undefined) {
            updates.isActive = Boolean(isActive);
        }

        const user = await User.findByIdAndUpdate(
            req.params.id,
            updates,
            { new: true }
        ).select('-password');

        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'User not found'
            });
        }

        return res.status(200).json({
            success: true,
            message: 'User updated successfully',
            user
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// Delete User (Admin)
const deleteUserAdmin = async (req, res) => {
    try {
        if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid user ID'
            });
        }

        if (req.params.id === req.user.id) {
            return res.status(400).json({
                success: false,
                message: 'You cannot delete your own admin account'
            });
        }

        const user = await User.findById(req.params.id);
        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'User not found'
            });
        }

        await user.deleteOne();

        return res.status(200).json({
            success: true,
            message: 'User deleted successfully'
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

module.exports = {
    getAdminStats,
    getAllPropertiesAdmin,
    getPendingProperties,
    approveProperty,
    rejectProperty,
    deletePropertyAdmin,
    getAllUsers,
    updateUserAdmin,
    deleteUserAdmin
};
