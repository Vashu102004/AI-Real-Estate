const mongoose = require('mongoose');
const Property = require('../models/Property');
const Enquiry = require('../models/Enquiry');

function escapeRegex(value) {
    return String(value).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

// Build MongoDB filter object for approved public property queries
function buildPropertyFilter(queryParams = {}) {
    const filter = { status: 'Approved' };

    const {
        q,
        search,
        city,
        location,
        listingType,
        propertyType,
        category,
        subType,
        minPrice,
        maxPrice,
        bedrooms,
        bathrooms,
        minArea,
        maxArea,
        availabilityStatus
    } = queryParams;

    const searchText = (q || search || '').trim();
    if (searchText) {
        const regex = new RegExp(escapeRegex(searchText), 'i');
        filter.$or = [
            { title: regex },
            { city: regex },
            { location: regex },
            { description: regex },
            { propertyType: regex },
            { subType: regex }
        ];
    }

    if (city && city.trim() && city.trim().toLowerCase() !== 'all') {
        filter.city = new RegExp(escapeRegex(city.trim()), 'i');
    }

    if (location && location.trim()) {
        filter.location = new RegExp(escapeRegex(location.trim()), 'i');
    }

    if (listingType && ['Buy', 'Rent'].includes(listingType)) {
        filter.listingType = listingType;
    }

    const categoryFilterVal = (category || propertyType || '').trim();
    if (categoryFilterVal && categoryFilterVal.toLowerCase() !== 'all') {
        const lowerVal = categoryFilterVal.toLowerCase();
        if (lowerVal === 'residential') {
            filter.propertyType = { $in: ['House', 'Flat'] };
        } else if (lowerVal === 'land') {
            filter.propertyType = 'Land';
        } else if (lowerVal === 'commercial') {
            filter.propertyType = 'Commercial';
        } else if (lowerVal === 'rental' || lowerVal === 'pg') {
            filter.propertyType = 'PG';
        } else if (lowerVal === 'house') {
            filter.propertyType = 'House';
        } else if (lowerVal === 'flat') {
            filter.propertyType = 'Flat';
        } else {
            filter.propertyType = categoryFilterVal;
        }
    }

    if (subType && subType.trim() && subType.trim().toLowerCase() !== 'all') {
        filter.subType = new RegExp(escapeRegex(subType.trim()), 'i');
    }

    if (availabilityStatus && ['Available', 'Sold', 'Rented'].includes(availabilityStatus)) {
        filter.availabilityStatus = availabilityStatus;
    }

    if (minPrice !== undefined && minPrice !== '') {
        const minP = Number(minPrice);
        if (!Number.isNaN(minP)) {
            filter.price = { ...(filter.price || {}), $gte: minP };
        }
    }

    if (maxPrice !== undefined && maxPrice !== '') {
        const maxP = Number(maxPrice);
        if (!Number.isNaN(maxP)) {
            filter.price = { ...(filter.price || {}), $lte: maxP };
        }
    }

    if (bedrooms !== undefined && bedrooms !== '' && bedrooms !== 'all') {
        if (String(bedrooms).endsWith('+')) {
            const num = Number(String(bedrooms).replace('+', ''));
            if (!Number.isNaN(num)) filter.bedrooms = { $gte: num };
        } else {
            const num = Number(bedrooms);
            if (!Number.isNaN(num)) filter.bedrooms = { $gte: num };
        }
    }

    if (bathrooms !== undefined && bathrooms !== '' && bathrooms !== 'all') {
        const num = Number(String(bathrooms).replace('+', ''));
        if (!Number.isNaN(num)) filter.bathrooms = { $gte: num };
    }

    if (minArea !== undefined && minArea !== '') {
        const minA = Number(minArea);
        if (!Number.isNaN(minA)) {
            filter.area = { ...(filter.area || {}), $gte: minA };
        }
    }

    if (maxArea !== undefined && maxArea !== '') {
        const maxA = Number(maxArea);
        if (!Number.isNaN(maxA)) {
            filter.area = { ...(filter.area || {}), $lte: maxA };
        }
    }

    return filter;
}

// Add Property (Owner Only)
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
            category,
            subType,
            listingType,
            price,
            city,
            location,
            area,
            bedrooms,
            bathrooms,
            furnishing,
            parking,
            nearbyHighlight,
            coordinates,
            amenities,
            images
        } = req.body;

        const property = await Property.create({
            title,
            description,
            propertyType,
            ...(category ? { category } : {}),
            ...(subType !== undefined ? { subType } : {}),
            listingType,
            price,
            city: city || 'Indore',
            location,
            area,
            bedrooms,
            bathrooms,
            furnishing,
            parking,
            nearbyHighlight,
            coordinates,
            amenities,
            images,
            owner: req.user.id,
            status: 'Pending',
            availabilityStatus: 'Available'
        });

        return res.status(201).json({
            success: true,
            message: 'Property added successfully. Waiting for admin approval.',
            property
        });
    } catch (error) {
        if (error.name === 'ValidationError') {
            return res.status(400).json({
                success: false,
                message: error.message
            });
        }

        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// Get Owner Dashboard Statistics
const getOwnerStats = async (req, res) => {
    try {
        const ownerProperties = await Property.find({ owner: req.user.id }).select('_id status availabilityStatus');
        const propertyIds = ownerProperties.map((p) => p._id);

        const totalProperties = ownerProperties.length;
        const approvedProperties = ownerProperties.filter((p) => p.status === 'Approved').length;
        const pendingProperties = ownerProperties.filter((p) => p.status === 'Pending').length;
        const rejectedProperties = ownerProperties.filter((p) => p.status === 'Rejected').length;
        const soldOrRentedProperties = ownerProperties.filter(
            (p) => p.availabilityStatus === 'Sold' || p.availabilityStatus === 'Rented'
        ).length;

        const enquiries = propertyIds.length > 0
            ? await Enquiry.find({ propertyId: { $in: propertyIds } }).select('status')
            : [];

        const totalEnquiries = enquiries.length;
        const newEnquiries = enquiries.filter((e) => e.status === 'New').length;

        return res.status(200).json({
            success: true,
            data: {
                totalProperties,
                approvedProperties,
                pendingProperties,
                rejectedProperties,
                soldOrRentedProperties,
                totalEnquiries,
                newEnquiries
            }
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// Get Owner's Own Properties (All Statuses)
const getMyProperties = async (req, res) => {
    try {
        const properties = await Property.find({ owner: req.user.id })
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

// Get Owner's Single Property (Any Status)
const getMySingleProperty = async (req, res) => {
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

        if (property.owner.toString() !== req.user.id) {
            return res.status(403).json({
                success: false,
                message: 'You are not authorized to view this property'
            });
        }

        return res.status(200).json({
            success: true,
            property
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// Get All Approved Properties with Search, Filters, Sorting & Pagination (Public)
const getAllProperties = async (req, res) => {
    try {
        const filter = buildPropertyFilter(req.query);

        const sortParam = (req.query.sort || 'latest').toLowerCase();
        const sortMap = {
            latest: { createdAt: -1 },
            price_asc: { price: 1, createdAt: -1 },
            price_desc: { price: -1, createdAt: -1 },
            area_desc: { area: -1, createdAt: -1 }
        };
        const sortOption = sortMap[sortParam] || sortMap.latest;

        const hasPagination = req.query.page !== undefined || req.query.limit !== undefined;
        const page = Math.max(1, parseInt(req.query.page, 10) || 1);
        const limit = Math.min(50, Math.max(1, parseInt(req.query.limit, 10) || 12));

        let query = Property.find(filter)
            .populate('owner', 'name email phone')
            .sort(sortOption);

        if (hasPagination) {
            query = query.skip((page - 1) * limit).limit(limit);
        }

        const properties = await query;
        const total = hasPagination
            ? await Property.countDocuments(filter)
            : properties.length;

        return res.status(200).json({
            success: true,
            count: properties.length,
            total,
            page: hasPagination ? page : 1,
            totalPages: hasPagination ? Math.max(1, Math.ceil(total / limit)) : 1,
            properties
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// Get Single Approved Property (Public)
const getSingleProperty = async (req, res) => {
    try {
        if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid property ID'
            });
        }

        const property = await Property.findOne({
            _id: req.params.id,
            status: 'Approved'
        }).populate('owner', 'name email phone');

        if (!property) {
            return res.status(404).json({
                success: false,
                message: 'Property not found or not approved'
            });
        }

        return res.status(200).json({
            success: true,
            property
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// Update Property (Owner Only)
const updateProperty = async (req, res) => {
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
            'category',
            'subType',
            'listingType',
            'price',
            'city',
            'location',
            'area',
            'bedrooms',
            'bathrooms',
            'furnishing',
            'parking',
            'nearbyHighlight',
            'coordinates',
            'amenities',
            'images',
            'availabilityStatus'
        ];

        allowedFields.forEach((field) => {
            if (req.body[field] !== undefined) {
                property[field] = req.body[field];
            }
        });

        // Updated property content needs admin approval again
        property.status = 'Pending';

        await property.save();

        return res.status(200).json({
            success: true,
            message: 'Property updated successfully. Waiting for admin approval.',
            property
        });
    } catch (error) {
        if (error.name === 'ValidationError') {
            return res.status(400).json({
                success: false,
                message: error.message
            });
        }

        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// Update Owner Property Availability Status (Available / Sold / Rented)
const updatePropertyAvailability = async (req, res) => {
    try {
        if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid property ID'
            });
        }

        const { availabilityStatus } = req.body;
        if (!['Available', 'Sold', 'Rented'].includes(availabilityStatus)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid availability status. Allowed: Available, Sold, Rented.'
            });
        }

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
                message: 'You are not authorized to update this property status'
            });
        }

        property.availabilityStatus = availabilityStatus;
        await property.save();

        return res.status(200).json({
            success: true,
            message: `Property marked as ${availabilityStatus}`,
            property
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// Delete Property (Owner of Property or Admin)
const deleteProperty = async (req, res) => {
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

        const isOwner = property.owner.toString() === req.user.id;
        const isAdmin = req.user.role === 'admin';

        if (!isOwner && !isAdmin) {
            return res.status(403).json({
                success: false,
                message: 'You are not authorized to delete this property'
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

module.exports = {
    buildPropertyFilter,
    addProperty,
    getOwnerStats,
    getMyProperties,
    getMySingleProperty,
    getAllProperties,
    getSingleProperty,
    updateProperty,
    updatePropertyAvailability,
    deleteProperty
};
