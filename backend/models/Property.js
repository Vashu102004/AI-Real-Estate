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

    category: {
        type: String,
        enum: ['residential', 'land', 'commercial', 'rental'],
        default: function () {
            const map = {
                House: 'residential',
                Flat: 'residential',
                Land: 'land',
                Commercial: 'commercial',
                PG: 'rental'
            };
            return map[this.propertyType] || 'residential';
        }
    },

    subType: {
        type: String,
        trim: true,
        default: ''
    },

    listingType: {
        type: String,
        enum: ['Buy', 'Rent'],
        required: true
    },

    price: {
        type: Number,
        required: true,
        min: 0
    },

    city: {
        type: String,
        trim: true,
        default: 'Indore'
    },

    location: {
        type: String,
        required: true,
        trim: true
    },

    area: {
        type: Number,
        required: true,
        min: 1
    },

    bedrooms: {
        type: Number,
        default: 0,
        min: 0
    },

    bathrooms: {
        type: Number,
        default: 0,
        min: 0
    },

    furnishing: {
        type: String,
        enum: ['Unfurnished', 'Semi-Furnished', 'Fully Furnished', 'Not Applicable'],
        default: 'Semi-Furnished'
    },

    parking: {
        type: String,
        trim: true,
        default: ''
    },

    nearbyHighlight: {
        type: String,
        trim: true,
        default: ''
    },

    coordinates: {
        lat: { type: Number, default: null },
        lng: { type: Number, default: null }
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

    // Owner Availability Status
    availabilityStatus: {
        type: String,
        enum: ['Available', 'Sold', 'Rented'],
        default: 'Available'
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

propertySchema.index({ city: 1, location: 1, listingType: 1, propertyType: 1, category: 1, price: 1, status: 1 });

module.exports = mongoose.model('Property', propertySchema);
