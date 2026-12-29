const mongoose = require('mongoose');
const Property = require('../models/Property');
const { buildPropertyFilter } = require('./propertyController');

const DEFAULT_GEMINI_MODEL = 'gemini-2.5-flash';

function getGeminiModel() {
    return (process.env.GEMINI_MODEL || DEFAULT_GEMINI_MODEL).trim();
}

async function callGeminiDetailed(promptOrContents, expectJson = false, timeoutMs = 15000, systemInstruction = null) {
    const apiKey = (process.env.GEMINI_API_KEY || '').trim();
    if (!apiKey) {
        return { ok: false, data: null, reason: 'missing_api_key', error: 'GEMINI_API_KEY is not configured in backend/.env.' };
    }

    const activeModel = getGeminiModel();
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(activeModel)}:generateContent?key=${encodeURIComponent(apiKey)}`;
    const contents = Array.isArray(promptOrContents)
        ? promptOrContents
        : [{ role: 'user', parts: [{ text: String(promptOrContents) }] }];

    const body = {
        ...(systemInstruction
            ? { systemInstruction: { parts: [{ text: systemInstruction }] } }
            : {}),
        contents,
        generationConfig: {
            temperature: expectJson ? 0.1 : 0.4,
            ...(expectJson ? { responseMimeType: 'application/json' } : {})
        }
    };

    const maxAttempts = 3; // 1 initial attempt + 2 retries for transient 429/503 errors
    let lastResult = { ok: false, data: null, reason: 'network_error', error: 'Failed to reach Gemini API.' };

    for (let attempt = 1; attempt <= maxAttempts; attempt += 1) {
        const controller = new AbortController();
        const timer = setTimeout(() => controller.abort(), timeoutMs);

        try {
            const response = await fetch(url, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(body),
                signal: controller.signal
            });

            if (!response.ok) {
                const errText = await response.text().catch(() => '');
                const isAuthError = response.status === 400 || response.status === 401 || response.status === 403;
                const isNotFound = response.status === 404;
                const isTransient = response.status === 429 || response.status === 503;

                let googleMsg = '';
                try {
                    const parsedErr = JSON.parse(errText);
                    googleMsg = String(parsedErr?.error?.message || '').replace(/key=[^&\s]+/gi, 'key=[REDACTED]').slice(0, 180);
                } catch {
                    googleMsg = String(errText || '').replace(/key=[^&\s]+/gi, 'key=[REDACTED]').replace(/\s+/g, ' ').trim().slice(0, 180);
                }

                let reason = 'http_error';
                let error = `Gemini API returned HTTP ${response.status}.`;
                if (isAuthError && /api.?key|invalid|permission/i.test(errText)) {
                    reason = 'invalid_api_key';
                    error = 'Gemini API key is invalid or unauthorized.';
                } else if (isNotFound) {
                    reason = 'model_not_found';
                    error = `Gemini model "${activeModel}" was not found or does not support generateContent (HTTP 404).${googleMsg ? ` Detail: ${googleMsg}` : ''}`;
                } else if (response.status === 503) {
                    reason = 'service_unavailable';
                    error = 'Gemini API is temporarily overloaded (HTTP 503). Please try again shortly.';
                }

                lastResult = {
                    ok: false,
                    data: null,
                    status: response.status,
                    reason,
                    error
                };

                if (isTransient && attempt < maxAttempts) {
                    const backoffMs = 800 * attempt;
                    await new Promise((resolve) => setTimeout(resolve, backoffMs));
                    continue;
                }
                return lastResult;
            }

            const data = await response.json();
            const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
            if (!text) {
                return { ok: false, data: null, reason: 'empty_response', error: 'Gemini returned an empty response.' };
            }

            if (expectJson) {
                try {
                    return { ok: true, data: JSON.parse(text), reason: null, error: null };
                } catch {
                    return { ok: false, data: null, reason: 'invalid_json', error: 'Gemini returned invalid JSON.' };
                }
            }

            return { ok: true, data: text.trim(), reason: null, error: null };
        } catch (err) {
            if (err.name === 'AbortError') {
                lastResult = { ok: false, data: null, reason: 'timeout', error: 'Gemini API request timed out.' };
            } else {
                lastResult = { ok: false, data: null, reason: 'network_error', error: err.message || 'Failed to reach Gemini API.' };
            }
            if (attempt < maxAttempts && err.name !== 'AbortError') {
                await new Promise((resolve) => setTimeout(resolve, 800 * attempt));
                continue;
            }
            return lastResult;
        } finally {
            clearTimeout(timer);
        }
    }

    return lastResult;
}

async function callGemini(prompt, expectJson = false) {
    const result = await callGeminiDetailed(prompt, expectJson);
    return result.ok ? result.data : null;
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

    // Purpose (English + Hinglish)
    if (/\b(rent|rental|lease|tenant|pg|hostel|kiraya|kiraye)\b/.test(lower)) {
        filters.listingType = 'Rent';
    } else if (/\b(buy|purchase|sale|sell|invest|kharidna|khareedna)\b/.test(lower)) {
        filters.listingType = 'Buy';
    }

    // Property Type (English + Hinglish, singular & plural)
    if (/\b(pg|hostels?|co-?living|paying guest)\b/.test(lower)) {
        filters.propertyType = 'PG';
    } else if (/\b(offices?|shops?|showrooms?|commercial|retail|co-?working|warehouses?|dukaan|dukan)\b/.test(lower)) {
        filters.propertyType = 'Commercial';
    } else if (/\b(plots?|land|na plot|acres?|zameen|jamin)\b/.test(lower)) {
        filters.propertyType = 'Land';
    } else if (/\b(villas?|houses?|bungalows?|duplex(?:es)?|independent|makaan|ghar)\b/.test(lower)) {
        filters.propertyType = 'House';
    } else if (/\b(flats?|apartments?|bhk|penthouses?|studios?)\b/.test(lower)) {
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

    // Max price ("under 75 lakh", "below 1.5 cr", "within 25000", "75 lakh ke andar", "75 lakh tak", "75 lakh se kam")
    const maxPriceMatch = lower.match(/(?:under|below|max|upto|up to|within|less than)\s*(?:₹|rs\.?|inr)?\s*(\d+(?:\.\d+)?)\s*(cr|crore|crores|lakh|lakhs|lac|lacs|l|k)?\b/);
    const hinglishMaxPriceMatch = lower.match(/(?:₹|rs\.?|inr)?\s*(\d+(?:\.\d+)?)\s*(cr|crore|crores|lakh|lakhs|lac|lacs|l|k)\s*(?:ke\s*)?(?:andar|tak|se\s*kam|se\s*neeche|ke\s*neeche)\b/);
    if (maxPriceMatch) {
        const parsed = parsePriceExpression(maxPriceMatch[1], maxPriceMatch[2]);
        if (parsed !== undefined) filters.maxPrice = parsed;
    } else if (hinglishMaxPriceMatch) {
        const parsed = parsePriceExpression(hinglishMaxPriceMatch[1], hinglishMaxPriceMatch[2]);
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
        .replace(/(?:₹|rs\.?|inr)?\s*\d+(?:\.\d+)?\s*(?:cr|crore|crores|lakh|lakhs|lac|lacs|l|k)\s*(?:ke\s*)?(?:andar|tak|se\s*kam|se\s*neeche|ke\s*neeche)\b/g, ' ')
        .replace(/\d+\s*(?:bhk|bed|beds|bedroom|bedrooms|bath|baths|bathroom|bathrooms|sq\.?\s*ft|sqft|square feet)/g, ' ')
        .replace(/\b(i|want|need|looking|for|a|an|the|in|near|at|around|with|to|and|or|buy|rent|rental|sale|purchase|flats?|apartments?|houses?|villas?|duplex(?:es)?|plots?|land|offices?|shops?|showrooms?|commercial|pg|rooms?|furnished|semi|fully|budget|luxury|modern|spacious|property|properties|space|find|show|suggest|affordable|mujhe|mein|me|par|pe|chahiye|dikhao|batao|hai|ke|ka|ki|se|andar|tak|kam|liye|wala|wali|sasta|accha|achha|paas|kahan|kiraya|kiraye|kharidna|khareedna)\b/g, ' ')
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

// Helper: Parse plot dimensions like "30 x 40 feet" or "50*30 ft"
function parsePlotCalculation(text = '') {
    const match = text.toLowerCase().match(/(\d+(?:\.\d+)?)\s*(?:x|×|\*|by)\s*(\d+(?:\.\d+)?)\s*(ft|feet|foot|m|meter|meters|yd|yard|yards|gaj)?\b/);
    if (!match) return null;
    const length = parseFloat(match[1]);
    const width = parseFloat(match[2]);
    if (!length || !width || length <= 0 || width <= 0) return null;
    const unit = (match[3] || 'ft').toLowerCase();
    let sqFt = length * width;
    if (unit.startsWith('m')) sqFt = length * width * 10.7639;
    else if (unit.startsWith('y') || unit === 'gaj') sqFt = length * width * 9;
    const sqYd = sqFt / 9;
    const sqM = sqFt / 10.7639;
    return {
        length,
        width,
        unit,
        sqFt: Math.round(sqFt * 100) / 100,
        sqYd: Math.round(sqYd * 100) / 100,
        sqM: Math.round(sqM * 100) / 100
    };
}

// Helper: Detect user intent so general questions do not trigger unnecessary DB searches
function detectIntent(message = '', plotCalc = null) {
    const lower = message.trim().toLowerCase();
    if (plotCalc) return 'PLOT_CALCULATION';
    if (/\b(buy|buying)\s*(?:vs|versus|or)\s*(?:rent|renting)\b/.test(lower) || /\bdifference between buying and renting\b/.test(lower)) {
        return 'BUY_RENT_GUIDANCE';
    }
    if (/\b(compare|versus|vs)\b/.test(lower) && /\b(property|properties|flat|flats|house|houses|villa|villas|plot|plots|listing|listings)\b/.test(lower)) {
        return 'PROPERTY_COMPARISON';
    }
    if (/\b(rera|home loan|loan|stamp duty|registration|document|documents|paperwork|registry|checklist|what is|how does|explain|amenities|investment|which locality is better)\b/.test(lower)) {
        return 'GENERAL_REAL_ESTATE_QUESTION';
    }
    if (/\b(find|show|search|suggest|looking for|chahiye|dikhao|batao|bhk|flat|flats|apartment|villa|house|duplex|penthouse|plot|land|office|shop|showroom|commercial|pg|hostel|rent|rental|buy|under|below|above)\b/.test(lower)) {
        return 'PROPERTY_SEARCH';
    }
    return 'GENERAL_REAL_ESTATE_QUESTION';
}

// 5. AI Real Estate Chatbot
const chatAssistant = async (req, res) => {
    try {
        const { message, history = [] } = req.body || {};

        if (!message || !String(message).trim()) {
            return res.status(400).json({
                success: false,
                message: 'Message is required'
            });
        }

        const userMessage = String(message).trim();
        const lower = userMessage.toLowerCase();
        const plotCalc = parsePlotCalculation(userMessage);
        const intent = detectIntent(userMessage, plotCalc);
        const parsedFilters = (intent === 'PROPERTY_SEARCH' || intent === 'PROPERTY_COMPARISON')
            ? extractFiltersFromNaturalLanguage(userMessage)
            : {};

        // Fetch only approved, public-safe property fields from MongoDB (never expose owner email/phone)
        let contextList = [];
        let dbAvailable = true;
        let isSimilarMatch = false;

        if (intent === 'PROPERTY_SEARCH' || intent === 'PROPERTY_COMPARISON') {
            try {
                const publicSelect = 'title propertyType category subType listingType price city location area bedrooms bathrooms furnishing amenities images';
                let matchingProperties = await Property.find(buildPropertyFilter(parsedFilters))
                    .select(publicSelect)
                    .sort({ createdAt: -1 })
                    .limit(5)
                    .lean();

                if (matchingProperties.length === 0 && parsedFilters.q) {
                    const relaxed = { ...parsedFilters };
                    delete relaxed.q;
                    const similar = await Property.find(buildPropertyFilter(relaxed))
                        .select(publicSelect)
                        .sort({ createdAt: -1 })
                        .limit(4)
                        .lean();
                    if (similar.length > 0) {
                        matchingProperties = similar;
                        isSimilarMatch = true;
                    }
                }

                contextList = matchingProperties.map((p) => ({
                    id: p._id.toString(),
                    title: p.title,
                    type: p.subType || p.propertyType,
                    category: p.category || '',
                    purpose: p.listingType,
                    price: formatPriceINR(p.price),
                    location: `${p.location}, ${p.city}`,
                    area: `${p.area} sq. ft.`,
                    bedrooms: p.bedrooms,
                    bathrooms: p.bathrooms,
                    furnishing: p.furnishing,
                    amenities: Array.isArray(p.amenities) ? p.amenities.slice(0, 5) : [],
                    image: Array.isArray(p.images) && p.images.length > 0 ? p.images[0] : ''
                }));
            } catch (dbErr) {
                dbAvailable = false;
                console.error('[EstateIQ AI] MongoDB search failed:', dbErr.message);
            }
        }

        const systemInstruction = [
            'You are EstateIQ AI Assistant, a knowledgeable, concise Indian real estate assistant.',
            'Understand English, Hindi, and Hinglish queries seamlessly.',
            'ALWAYS answer the user\'s exact question directly first (e.g., if they ask "What is RERA?", define RERA; do NOT force property-buying advice or document checklists unless asked).',
            'Answer in clean, readable paragraphs and bullet points (max 150 words unless comparing properties).',
            'Support: property search, Buy/Rent guidance, comparisons, plot area calculations, RERA, carpet area, home loans, registration/document checklists, amenities advice, and contextual follow-ups without letting old messages change the meaning of a new question.',
            'CRITICAL: Do NOT assume 3 BHK or Flat unless the user asked for it.',
            'CRITICAL: When mentioning specific listings, cite ONLY the verified approved MongoDB listings provided in the context. Never invent listings, prices, or private owner contact details.',
            'If isSimilarMatch is true, clearly state that no exact match was found and these are similar available properties.'
        ].join(' ');

        const safeHistory = Array.isArray(history)
            ? history
                .filter((m) => m && typeof m.text === 'string' && m.text.trim())
                .slice(-8)
                .map((m) => ({
                    role: m.sender === 'user' ? 'user' : 'model',
                    parts: [{ text: m.text.trim() }]
                }))
            : [];

        const contextBlock = [
            `Detected Intent: ${intent}`,
            (intent === 'PROPERTY_SEARCH' || intent === 'PROPERTY_COMPARISON')
                ? `Parsed Filters: ${JSON.stringify(parsedFilters)}\nVerified Approved MongoDB Listings (${dbAvailable ? contextList.length : 'DB unavailable'}${isSimilarMatch ? ', similar matches' : ''}):\n${JSON.stringify(contextList, null, 2)}`
                : '',
            plotCalc ? `Calculated Plot Area: ${plotCalc.length} x ${plotCalc.width} ${plotCalc.unit} = ${plotCalc.sqFt} sq. ft. (${plotCalc.sqYd} sq. yd. / ${plotCalc.sqM} sq. m.)` : '',
            `User Question: ${userMessage}`
        ].filter(Boolean).join('\n\n');

        const geminiResult = await callGeminiDetailed(
            [...safeHistory, { role: 'user', parts: [{ text: contextBlock }] }],
            false,
            15000,
            systemInstruction
        );

        if (geminiResult.ok) {
            return res.status(200).json({
                success: true,
                intent,
                aiMode: 'gemini',
                dbAvailable,
                isSimilarMatch,
                reply: geminiResult.data,
                suggestedProperties: contextList
            });
        }

        // Safe backend error logging without exposing API key
        console.warn(`[EstateIQ AI] Gemini fallback triggered: model=${getGeminiModel()} reason=${geminiResult.reason} status=${geminiResult.status || 'n/a'} error="${geminiResult.error}"`);

        // Grounded non-LLM fallback with explicit aiWarning so missing/failed AI is never hidden
        let reply = '';
        if (plotCalc) {
            reply = `Plot Area Calculation for **${plotCalc.length} × ${plotCalc.width} ${plotCalc.unit}**:\n• **${plotCalc.sqFt.toLocaleString('en-IN')} sq. ft.**\n• **${plotCalc.sqYd.toLocaleString('en-IN')} sq. yd. (gaj)**\n• **${plotCalc.sqM.toLocaleString('en-IN')} sq. m.**`;
        } else if (intent === 'BUY_RENT_GUIDANCE') {
            reply = 'Buying vs Renting in brief:\n• **Buying** — *Pros:* builds long-term equity, stability, full freedom to renovate. *Cons:* high down payment/EMI, lower mobility, maintenance costs.\n• **Renting** — *Pros:* low upfront cost, easy to relocate, minimal repair burden. *Cons:* no ownership equity, rent can increase annually.\n\nChoose buying if you plan to stay 5+ years; renting if flexibility matters more.';
        } else if (/\brera\b/.test(lower)) {
            reply = '**RERA (Real Estate (Regulation and Development) Act, 2016)** is an Indian law created to protect homebuyers and bring transparency to real estate.\n• **Purpose:** Regulates builders, agents, and real estate projects through state RERA authorities.\n• **Buyer Protection:** Builders must register projects, disclose approved plans and timelines, keep 70% of buyer funds in an escrow account, and compensate buyers for delays.';
        } else if (/\bcarpet area\b/.test(lower)) {
            reply = '**Carpet area** is the actual usable floor space inside the walls of a flat where you can literally lay a carpet.\n• **Includes:** Bedrooms, living room, kitchen, bathrooms, and internal walls.\n• **Excludes:** Outer walls, balconies, lift, staircase, and lobby.\n• **Example:** If a flat has a 1,200 sq. ft. super built-up area, the carpet area is typically around 850–900 sq. ft.';
        } else if (/\bhome loan\b/.test(lower)) {
            reply = 'A **home loan** is money borrowed from a bank or housing finance company to buy or build a property.\n• **How it works:** You pay a down payment (usually 15–20% of property value), and the lender finances the rest.\n• **Repayment:** You repay the loan in monthly EMIs (principal + interest) over 10–30 years. The property stays as collateral until full repayment.';
        } else if (/(what is your name|who are you|tumhara naam|aapka naam|naam kya hai)/.test(lower)) {
            reply = 'I am the **EstateIQ AI Assistant**, your real estate guide built for EstateIQ. I search verified approved properties, calculate plot areas, and explain topics like RERA, carpet area, home loans, and Buy vs Rent decisions.';
        } else if (/(what can you do|how can you help|kya kar sakte ho|madad)/.test(lower)) {
            reply = 'Here is what I can help you with right now:\n• Search verified Buy/Rent properties by locality, budget, BHK, or type\n• Calculate plot areas (e.g., "30 × 40 feet plot")\n• Explain RERA, carpet area, home loans, and buying checklists\n• Compare shortlisted listings side by side\n\nAsk me any property question in English, Hindi, or Hinglish!';
        } else if (/(kya kar r(a|ah|e)|what are you doing|kya chal raha|kaise ho|how are you)/.test(lower)) {
            reply = 'Main bilkul theek hoon aur aapki property search ya real estate sawalon mein madad karne ke liye ready hoon! Koi specific locality, budget, ya Buy/Rent requirement bataiye.';
        } else if (/\b(thank you|thanks|thank u|shukriya|dhanyawad)\b/.test(lower)) {
            reply = 'You are welcome! Whenever you need help searching properties, checking plot areas, or understanding real estate terms, just ask.';
        } else if (/\b(bye|goodbye|see you|alvida|good night)\b/.test(lower)) {
            reply = 'Goodbye! Feel free to come back anytime to explore properties on EstateIQ.';
        } else if (/^(hi|hello|hey|namaste|good (morning|afternoon|evening))\b/.test(lower)) {
            reply = 'Hello! I am the EstateIQ Assistant. I can help you with:\n• Searching verified Buy/Rent properties (English, Hindi, or Hinglish)\n• Calculating plot areas (e.g., "30 × 40 feet plot")\n• RERA, carpet area, home loans, documents, and Buy vs Rent guidance\n• Comparing shortlisted listings\n\nWhat are you looking for today?';
        } else if (/\b(document|documents|check before buying|paperwork|registry|checklist)\b/.test(lower)) {
            reply = 'Before buying a flat or plot, verify these key documents:\n• **Title Deed & Encumbrance Certificate (EC)** — confirms clear ownership and no pending loans.\n• **RERA Registration** — verify project approval and completion timeline.\n• **Building Plan & Occupancy Certificate (OC)** — ensures legal construction.\n• **Sale Agreement & Tax Receipts** — review payment schedule, carpet area, and paid property taxes.';
        } else if (/\b(amenity|amenities|facilities)\b/.test(lower)) {
            reply = 'Key amenities to prioritize depending on your needs:\n• **Essentials:** 24×7 security, CCTV, power backup, lift, and water supply.\n• **Family & Lifestyle:** Covered parking, park/garden, clubhouse, gym, and children’s play area.\n• **Work & Convenience:** High-speed Wi-Fi readiness, visitor parking, and proximity to schools/hospitals.';
        } else if (contextList.length > 0 && intent === 'PROPERTY_COMPARISON' && contextList.length >= 2) {
            const [a, b] = contextList;
            reply = `Comparison of 2 matching verified properties:\n• **${a.title}** — ${a.purpose} • ${a.price} • ${a.area} • ${a.location}\n• **${b.title}** — ${b.purpose} • ${b.price} • ${b.area} • ${b.location}\n\nOpen either listing to inspect full amenities and map location.`;
        } else if (contextList.length > 0) {
            const header = isSimilarMatch
                ? 'No exact match was found for your query, so here are similar verified available properties:'
                : 'Here are matching verified properties on EstateIQ:';
            const lines = contextList.map(
                (p) => `• ${p.title} (${p.type} • ${p.purpose} • ${p.price} • ${p.area} • ${p.location})`
            );
            reply = `${header}\n${lines.join('\n')}\n\nYou can ask to filter by budget, bedrooms, or open any listing for full details.`;
        } else if (!dbAvailable) {
            reply = 'Live MongoDB database is currently unreachable, so I cannot search verified listings right now. I can still calculate plot areas (e.g., "30 × 40 feet") or answer document and amenities questions.';
        } else {
            const filterSummary = Object.entries(parsedFilters)
                .map(([k, v]) => `${k}: ${v}`)
                .join(', ');
            reply = `No verified approved properties matched your query${filterSummary ? ` (${filterSummary})` : ''}. Try broadening your budget, changing the locality, or exploring listings on the Properties page.`;
        }

        return res.status(200).json({
            success: true,
            intent,
            aiMode: 'grounded-assistant',
            aiWarning: geminiResult.error,
            aiErrorReason: geminiResult.reason,
            dbAvailable,
            isSimilarMatch,
            reply,
            suggestedProperties: contextList
        });
    } catch (error) {
        console.error('[EstateIQ AI] chatAssistant error:', error.message);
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
