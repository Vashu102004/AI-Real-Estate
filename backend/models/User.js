const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({

    name: {
        type: String,
        required: true,
        trim: true
    },

    email: {
        type: String,
        required: true,
        unique: true,
        lowercase: true,
        trim: true
    },

    password: {
        type: String,
        required: true
    },

    phone: {
        type: String,
        trim: true,
        default: ''
    },

    city: {
        type: String,
        trim: true,
        default: 'Indore'
    },

    role: {
        type: String,
        enum: ['user', 'owner', 'admin'],
        default: 'user'
    },

    favourites: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Property'
    }],

    isActive: {
        type: Boolean,
        default: true
    },

    // Password Reset Security Fields

    passwordResetTokenHash: {
        type: String,
        select: false
    },

    passwordResetExpires: {
        type: Date,
        select: false
    },

    // JWT Invalidation Version

    tokenVersion: {
        type: Number,
        default: 0,
        select: false
    }

}, { timestamps: true });

module.exports = mongoose.model('User', userSchema);