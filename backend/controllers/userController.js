const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('../models/User');
const Property = require('../models/Property');

// Get User Profile
const getProfile = async (req, res) => {
    try {
        const user = await User.findById(req.user.id).select('-password');
        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'User not found'
            });
        }

        return res.status(200).json({
            success: true,
            data: user
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// Update User Profile
const updateProfile = async (req, res) => {
    try {
        const { name, phone, city } = req.body;

        const updates = {};
        if (typeof name === 'string' && name.trim()) updates.name = name.trim();
        if (typeof phone === 'string') updates.phone = phone.trim();
        if (typeof city === 'string' && city.trim()) updates.city = city.trim();

        const user = await User.findByIdAndUpdate(
            req.user.id,
            updates,
            { new: true, runValidators: true }
        ).select('-password');

        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'User not found'
            });
        }

        return res.status(200).json({
            success: true,
            message: 'Profile updated successfully',
            data: user
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// Change Password
const changePassword = async (req, res) => {
    try {
        const { currentPassword, newPassword } = req.body;

        if (!currentPassword || !newPassword) {
            return res.status(400).json({
                success: false,
                message: 'Current password and new password are required'
            });
        }

        if (newPassword.length < 6) {
            return res.status(400).json({
                success: false,
                message: 'New password must be at least 6 characters'
            });
        }

        const user = await User.findById(req.user.id);
        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'User not found'
            });
        }

        const matched = await bcrypt.compare(currentPassword, user.password);
        if (!matched) {
            return res.status(400).json({
                success: false,
                message: 'Current password is incorrect'
            });
        }

        user.password = await bcrypt.hash(newPassword, 10);
        await user.save();

        return res.status(200).json({
            success: true,
            message: 'Password changed successfully'
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// Get Saved Favourites
const getFavourites = async (req, res) => {
    try {
        const user = await User.findById(req.user.id)
            .select('favourites')
            .populate({
                path: 'favourites',
                match: { status: 'Approved' },
                populate: { path: 'owner', select: 'name email' }
            });

        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'User not found'
            });
        }

        const properties = (user.favourites || []).filter(Boolean);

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

// Toggle Favourite Property
const toggleFavourite = async (req, res) => {
    try {
        const { propertyId } = req.params;

        if (!mongoose.Types.ObjectId.isValid(propertyId)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid property ID'
            });
        }

        const property = await Property.findOne({ _id: propertyId, status: 'Approved' });
        if (!property) {
            return res.status(404).json({
                success: false,
                message: 'Approved property not found'
            });
        }

        const user = await User.findById(req.user.id);
        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'User not found'
            });
        }

        const existsIndex = user.favourites.findIndex(
            (id) => id.toString() === propertyId
        );

        let action;
        if (existsIndex >= 0) {
            user.favourites.splice(existsIndex, 1);
            action = 'removed';
        } else {
            user.favourites.push(propertyId);
            action = 'added';
        }

        await user.save();

        return res.status(200).json({
            success: true,
            message: action === 'added' ? 'Added to favourites' : 'Removed from favourites',
            action,
            favourites: user.favourites.map((id) => id.toString())
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

module.exports = {
    getProfile,
    updateProfile,
    changePassword,
    getFavourites,
    toggleFavourite
};
