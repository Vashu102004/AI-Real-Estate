const mongoose = require('mongoose');
const Property = require('../models/Property');
const { buildPropertyFilter } = require('./propertyController');

const GEMINI_MODEL = process.env.GEMINI_MODEL || 'gemini-2.5-flash';

async function callGemini(prompt, expectJson = false) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) return null;

    const url = `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent?key=${encodeURIComponent(apiKey)}`;

    const body = {
        contents: [{ role: 'user', parts: [{ text: prompt }] }],
        generationConfig: {
            temperature: expectJson ? 0.1 : 0.4,
            ...(expectJson ? { responseMimeType: 'application/json' } : {})
        }
    };

    const response = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body)
    });

    if (!response.ok) {
        return null;
    }

    const data = await response.json();
    const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!text) return null;

    if (expectJson) {
        try {
            return JSON.parse(text);
        } catch {
            return null;
        }
    }

    return text.trim();
}

function formatPriceINR(price) {
    const num = Number(price) || 0;
    if (num >= 10000000) return `₹${(num / 10000000).toFixed(2).replace(/\.00$/, '')} Cr`;
    if (num >= 100000) return `₹${(num / 100000).toFixed(2).replace(/\.00$/, '')} Lakh`;
    return `₹${num.toLocaleString('en-IN')}`;
}

function parsePriceExpression(amountStr, unitStr) {
    const num = parseFloat(amountStr);
    if (Number.isNaN(num)) return undefined;
    const unit = (unitStr || '').toLowerCase();
    if (unit.startsWith('cr')) return Math.round(num * 10000000);
    if (unit.startsWith('l')) return Math.round(num * 100000);
    if (unit === 'k') return Math.round(num * 1000);
    return Math.round(num);
}

function extractFiltersFromNaturalLanguage(rawQuery = '') {
    const query = rawQuery.trim();
    const lower = query.toLowerCase();
    const filters = {};

    // Purpose
    if (/\b(rent|rental|lease|tenant|pg|hostel)\b/.test(lower)) {
        filters.listingType = 'Rent';
    } else if (/\b(buy|purchase|sale|sell|invest)\b/.test(lower)) {
        filters.listingType = 'Buy';
    }

    // Property Type
    if (/\b(pg|hostel|co-?living|paying guest)\b/.test(lower)) {
        filters.propertyType = 'PG';
    } else if (/\b(office|shop|showroom|commercial|retail|co-?working)\b/.test(lower)) {
        filters.propertyType = 'Commercial';
    } else if (/\b(plot|land|na plot|acre)\b/.test(lower)) {
        filters.propertyType = 'Land';
    } else if (/\b(villa|house|bungalow|duplex|independent)\b/.test(lower)) {
        filters.propertyType = 'House';
    } else if (/\b(flat|apartment|bhk|penthouse|studio)\b/.test(lower)) {
        filters.propertyType = 'Flat';
    }

    // Bedrooms
    const bhkMatch = lower.match(/(\d+)\s*(?:bhk|bed|beds|bedroom|bedrooms)\b/);
    if (bhkMatch) {
        filters.bedrooms = Number(bhkMatch[1]);
    }

    // Bathrooms
    const bathMatch = lower.match(/(\d+)\s*(?:bath|baths|bathroom|bathrooms)\b/);
    if (bathMatch) {
        filters.bathrooms = Number(bathMatch[1]);
    }

    // Max price ("under 75 lakh", "below 1.5 cr", "within 25000")
    const maxPriceMatch = lower.match(/(?:under|below|max|upto|up to|within|less than)\s*(?:₹|rs\.?|inr)?\s*(\d+(?:\.\d+)?)\s*(cr|crore|crores|lakh|lakhs|lac|lacs|l|k)?\b/);
    if (maxPriceMatch) {
        const parsed = parsePriceExpression(maxPriceMatch[1], maxPriceMatch[2]);
        if (parsed !== undefined) filters.maxPrice = parsed;
    }

    // Min price ("above 50 lakh", "over 1 cr", "min 20000")
    const minPriceMatch = lower.match(/(?:above|over|min|minimum|more than|from)\s*(?:₹|rs\.?|inr)?\s*(\d+(?:\.\d+)?)\s*(cr|crore|crores|lakh|lakhs|lac|lacs|l|k)?\b/);
    if (minPriceMatch) {
        const parsed = parsePriceExpression(minPriceMatch[1], minPriceMatch[2]);
        if (parsed !== undefined) filters.minPrice = parsed;
    }

    // Area ("1500 sq ft", "above 1200 sqft")
    const areaMatch = lower.match(/(\d+)\s*(?:sq\.?\s*ft|sqft|square feet)\b/);
    if (areaMatch) {
        filters.minArea = Number(areaMatch[1]);
    }

    // Extract remaining location/keyword tokens
    let cleaned = lower
        .replace(/(?:under|below|max|upto|up to|within|less than|above|over|min|minimum|more than|from)\s*(?:₹|rs\.?|inr)?\s*\d+(?:\.\d+)?\s*(?:cr|crore|crores|lakh|lakhs|lac|lacs|l|k)?/g, ' ')
        .replace(/\d+\s*(?:bhk|bed|beds|bedroom|bedrooms|bath|baths|bathroom|bathrooms|sq\.?\s*ft|sqft|square feet)/g, ' ')
        .replace(/\b(i|want|need|looking|for|a|an|the|in|near|at|around|with|to|and|or|buy|rent|sale|purchase|flat|apartment|house|villa|duplex|plot|land|office|shop|showroom|commercial|pg|rooms|room|furnished|semi|fully|budget|luxury|modern|spacious|property|properties|space)\b/g, ' ')
        .replace(/[^\w\s-]/g, ' ')
        .replace(/\s+/g, ' ')
        .trim();

    if (cleaned) {
        filters.q = cleaned;
    }

    return filters;
}

// 1. AI Property Description Generator
const generatePropertyDescription = async (req, res) => {
    try {
        const {
            title,
            propertyType,
            listingType,
            price,
            city = 'Indore',
            location,
            area,
            bedrooms,
            bathrooms,
            furnishing,
            parking,
            nearbyHighlight,
            amenities = []
        } = req.body;

        if (!title && !propertyType && !location) {
            return res.status(400).json({
                success: false,
                message: 'Provide at least property title, type, or location to generate a description.'
            });
        }

        const amenitiesList = Array.isArray(amenities)
            ? amenities.filter(Boolean)
            : String(amenities || '').split(',').map((a) => a.trim()).filter(Boolean);

        const facts = {
            title: title || `${propertyType || 'Property'} in ${location || city}`,
            propertyType: propertyType || 'Property',
            listingType: listingType || 'Buy',
            price: price ? formatPriceINR(price) : 'Price on request',
            city,
            location: location || city,
            area: area ? `${area} sq. ft.` : 'Specified area',
            bedrooms: bedrooms ? `${bedrooms} bedrooms` : null,
            bathrooms: bathrooms ? `${bathrooms} bathrooms` : null,
            furnishing: furnishing || null,
            parking: parking || null,
            nearbyHighlight: nearbyHighlight || null,
            amenities: amenitiesList
        };

        const prompt = `Write a concise, professional, factual real estate listing description (90-130 words) using ONLY the verified property details below. Do not invent any nearby landmarks, distances, legal approvals, or amenities that are not provided.\n\nDetails:\n${JSON.stringify(facts, null, 2)}`;

        const geminiText = await callGemini(prompt, false);

        if (geminiText) {
            return res.status(200).json({
                success: true,
                aiMode: 'gemini',
                description: geminiText
            });
        }

        // Grounded deterministic description fallback
        const specParts = [
            facts.area,
            facts.bedrooms,
            facts.bathrooms,
            facts.furnishing
        ].filter(Boolean);

        const parts = [
            `Explore ${facts.title}, a well-planned ${facts.propertyType.toLowerCase()} available for ${facts.listingType.toLowerCase()} in ${facts.location}, ${facts.city} at ${facts.price}${facts.listingType === 'Rent' ? ' per month' : ''}.`,
            specParts.length > 0 ? `Key specifications include ${specParts.join(', ')}.` : '',
            facts.parking ? `Parking facility: ${facts.parking}.` : '',
            amenitiesList.length > 0 ? `Featured amenities include ${amenitiesList.join(', ')}.` : '',
            facts.nearbyHighlight ? `Location advantage: ${facts.nearbyHighlight}.` : ''
        ].filter(Boolean);

        return res.status(200).json({
            success: true,
            aiMode: 'grounded-template',
            description: parts.join(' ')
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// 2. AI Smart Search (Natural Language -> MongoDB Query)
const smartSearch = async (req, res) => {
    try {
        const { query } = req.body;

        if (!query || !query.trim()) {
            return res.status(400).json({
                success: false,
                message: 'Search query is required'
            });
        }

        let parsedFilters = null;
        let aiMode = 'nlp-parser';

        const prompt = `Convert this real estate natural language search query into a JSON filter object with only applicable keys from: listingType ("Buy" or "Rent"), propertyType ("House", "Flat", "Land", "Commercial", or "PG"), city (string), location (string), minPrice (number in INR), maxPrice (number in INR), bedrooms (integer), bathrooms (integer), minArea (number in sq ft), q (remaining locality or keyword).\nQuery: "${query.trim()}"`;

        const geminiFilters = await callGemini(prompt, true);
        if (geminiFilters && typeof geminiFilters === 'object') {
            parsedFilters = geminiFilters;
            aiMode = 'gemini';
        } else {
            parsedFilters = extractFiltersFromNaturalLanguage(query);
        }

        const mongoFilter = buildPropertyFilter(parsedFilters);
        let properties = await Property.find(mongoFilter)
            .populate('owner', 'name email phone')
            .sort({ createdAt: -1 })
            .limit(24);

        // If strict location/keyword returned 0, retry relaxing q while keeping price/type/purpose
        if (properties.length === 0 && parsedFilters.q) {
            const relaxed = { ...parsedFilters };
            delete relaxed.q;
            properties = await Property.find(buildPropertyFilter(relaxed))
                .populate('owner', 'name email phone')
                .sort({ createdAt: -1 })
                .limit(24);
        }

        return res.status(200).json({
            success: true,
            query: query.trim(),
            aiMode,
            parsedFilters,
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

// 3. AI Recommendations
const getRecommendations = async (req, res) => {
    try {
        const {
            listingType,
            propertyType,
            city,
            location,
            maxBudget,
            minBedrooms
        } = req.body || {};

        const approvedProperties = await Property.find({
            status: 'Approved',
            availabilityStatus: { $ne: 'Sold' }
        })
            .populate('owner', 'name email')
            .sort({ createdAt: -1 })
            .limit(50);

        const scored = approvedProperties.map((prop) => {
            let score = 50;
            const reasons = [];

            if (listingType && prop.listingType === listingType) {
                score += 20;
                reasons.push(`Matches your ${listingType} goal`);
            }
            if (propertyType && propertyType !== 'All' && prop.propertyType === propertyType) {
                score += 15;
                reasons.push(`${prop.propertyType} match`);
            }
            if (city && (prop.city || '').toLowerCase().includes(city.toLowerCase())) {
                score += 10;
                reasons.push(`Located in ${prop.city}`);
            }
            if (location && (prop.location || '').toLowerCase().includes(location.toLowerCase())) {
                score += 15;
                reasons.push(`Near ${prop.location}`);
            }
            if (maxBudget && Number(prop.price) <= Number(maxBudget)) {
                score += 15;
                reasons.push(`Within ${formatPriceINR(maxBudget)} budget`);
            } else if (maxBudget && Number(prop.price) > Number(maxBudget)) {
                score -= 20;
            }
            if (minBedrooms && Number(prop.bedrooms) >= Number(minBedrooms)) {
                score += 10;
                reasons.push(`${prop.bedrooms} BHK layout`);
            }

            return {
                property: prop,
                matchScore: Math.min(99, Math.max(25, score)),
                matchReason: reasons.length > 0
                    ? reasons.join(' • ')
                    : `Verified ${prop.propertyType} in ${prop.location}, ${prop.city}`
            };
        });

        scored.sort((a, b) => b.matchScore - a.matchScore);
        const topRecommendations = scored.slice(0, 6);

        return res.status(200).json({
            success: true,
            count: topRecommendations.length,
            recommendations: topRecommendations
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// 4. AI Property Comparison
const compareProperties = async (req, res) => {
    try {
        const { propertyIds = [], properties: inlineProperties = [] } = req.body || {};
        let items = [];

        const validIds = Array.isArray(propertyIds)
            ? propertyIds.filter((id) => mongoose.Types.ObjectId.isValid(id))
            : [];

        if (validIds.length > 0) {
            const dbProps = await Property.find({ _id: { $in: validIds } }).lean();
            items = items.concat(dbProps);
        }

        if (Array.isArray(inlineProperties) && inlineProperties.length > 0) {
            items = items.concat(inlineProperties);
        }

        // Deduplicate by id/_id
        const seen = new Set();
        const uniqueItems = items.filter((item) => {
            const key = String(item._id || item.id || item.title);
            if (seen.has(key)) return false;
            seen.add(key);
            return true;
        }).slice(0, 3);

        if (uniqueItems.length < 2) {
            return res.status(400).json({
                success: false,
                message: 'Select at least 2 properties to compare'
            });
        }

        const metrics = uniqueItems.map((item) => {
            const price = Number(item.price) || 0;
            const area = Number(item.area) || 0;
            const pricePerSqFt = area > 0 ? Math.round(price / area) : null;
            return {
                id: String(item._id || item.id),
                title: item.title,
                listingType: item.listingType || item.purpose,
                propertyType: item.propertyType || item.subType,
                city: item.city || 'Indore',
                location: item.location || item.locality,
                price,
                priceFormatted: item.priceFormatted || formatPriceINR(price),
                area,
                pricePerSqFt,
                bedrooms: item.bedrooms ?? 0,
                bathrooms: item.bathrooms ?? 0,
                furnishing: item.furnishing || 'Not specified',
                amenities: Array.isArray(item.amenities) ? item.amenities : [],
                image: (Array.isArray(item.images) && item.images[0]) || item.image || ''
            };
        });

        const lowestPrice = [...metrics].sort((a, b) => a.price - b.price)[0];
        const largestArea = [...metrics].sort((a, b) => b.area - a.area)[0];
        const bestRate = [...metrics].filter((m) => m.pricePerSqFt !== null).sort((a, b) => a.pricePerSqFt - b.pricePerSqFt)[0];

        const prompt = `Compare these ${metrics.length} real estate properties concisely in 3-4 bullet points using only the facts below. Highlight budget value, space/area, price per sq.ft, and amenities.\n${JSON.stringify(metrics, null, 2)}`;
        const geminiSummary = await callGemini(prompt, false);

        const fallbackSummary = [
            `Lowest Price: ${lowestPrice.title} (${lowestPrice.priceFormatted}).`,
            `Largest Area: ${largestArea.title} (${largestArea.area.toLocaleString('en-IN')} sq. ft.).`,
            bestRate ? `Best Price per Sq. Ft.: ${bestRate.title} at ₹${bestRate.pricePerSqFt.toLocaleString('en-IN')}/sq. ft.` : ''
        ].filter(Boolean).join(' ');

        return res.status(200).json({
            success: true,
            aiMode: geminiSummary ? 'gemini' : 'grounded-analysis',
            comparison: metrics,
            highlights: {
                lowestPriceId: lowestPrice.id,
                largestAreaId: largestArea.id,
                bestRateId: bestRate ? bestRate.id : null
            },
            summary: geminiSummary || fallbackSummary
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// 5. AI Real Estate Chatbot
const chatAssistant = async (req, res) => {
    try {
        const { message } = req.body || {};

        if (!message || !message.trim()) {
            return res.status(400).json({
                success: false,
                message: 'Message is required'
            });
        }

        const parsedFilters = extractFiltersFromNaturalLanguage(message);
        const matchingProperties = await Property.find(buildPropertyFilter(parsedFilters))
            .select('title propertyType listingType price city location area bedrooms bathrooms')
            .sort({ createdAt: -1 })
            .limit(4)
            .lean();

        const contextList = matchingProperties.map((p) => ({
            id: p._id.toString(),
            title: p.title,
            type: p.propertyType,
            purpose: p.listingType,
            price: formatPriceINR(p.price),
            location: `${p.location}, ${p.city}`,
            area: `${p.area} sq. ft.`,
            bedrooms: p.bedrooms
        }));

        const prompt = `You are EstateIQ Assistant, a helpful real estate assistant. Answer the user's question clearly and concisely (max 120 words). When mentioning listings, cite ONLY the verified database listings below (do not invent any listings or prices).\n\nVerified Matching Listings:\n${JSON.stringify(contextList, null, 2)}\n\nUser Question: "${message.trim()}"`;

        const geminiReply = await callGemini(prompt, false);

        let reply = geminiReply;
        if (!reply) {
            if (contextList.length > 0) {
                const lines = contextList.map(
                    (p) => `• ${p.title} (${p.purpose} • ${p.price} • ${p.area} • ${p.location})`
                );
                reply = `Here are matching verified properties on EstateIQ:\n${lines.join('\n')}\n\nYou can open any listing to view full details, check Google Maps location, or send an enquiry directly to the owner.`;
            } else {
                reply = `I can help you search Buy/Rent properties, compare listings, or calculate plot area. Try asking something like "3 BHK flat in Vijay Nagar under 75 Lakh" or visit the Explore page to filter verified listings.`;
            }
        }

        return res.status(200).json({
            success: true,
            aiMode: geminiReply ? 'gemini' : 'grounded-assistant',
            reply,
            suggestedProperties: contextList
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

module.exports = {
    extractFiltersFromNaturalLanguage,
    generatePropertyDescription,
    smartSearch,
    getRecommendations,
    compareProperties,
    chatAssistant
};
