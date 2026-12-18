
const mongoose = require('mongoose');

const propertySchema = new mongoose.Schema({

    title: {
        type: String,
        required: true,
        trim: true
    },

    description: {
        type: String,
        required: true
    },

    propertyType: {
        type: String,
        enum: ['House', 'Flat', 'Land', 'Commercial', 'PG'],
        required: true
    },

    listingType: {
        type: String,
        enum: ['Buy', 'Rent'],
        required: true
    },

    price: {
        type: Number,
        required: true
    },

    location: {
        type: String,
        required: true
    },

    area: {
        type: Number,
        required: true
    },

    bedrooms: {
        type: Number,
        default: 0
    },

    bathrooms: {
        type: Number,
        default: 0
    },

    amenities: [{
        type: String
    }],

    images: [{
        type: String
    }],

    owner: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },

    // Admin Approval Status
    status: {
        type: String,
        enum: ['Pending', 'Approved', 'Rejected'],
        default: 'Pending'
    }

}, {
    timestamps: true
});

module.exports = mongoose.model('Property', propertySchema);
