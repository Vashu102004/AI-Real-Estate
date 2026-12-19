const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');

const UPLOADS_DIR = path.join(__dirname, '..', 'uploads');
const ALLOWED_MIME_TYPES = {
    'image/jpeg': 'jpg',
    'image/jpg': 'jpg',
    'image/png': 'png',
    'image/webp': 'webp',
    'image/gif': 'gif'
};
const MAX_FILE_BYTES = 5 * 1024 * 1024; // 5 MB

function parseDataUrl(dataUrl) {
    if (typeof dataUrl !== 'string') return null;
    const match = dataUrl.match(/^data:(image\/[a-zA-Z0-9+.-]+);base64,([A-Za-z0-9+/=]+)$/);
    if (!match) return null;

    const mimeType = match[1].toLowerCase();
    const ext = ALLOWED_MIME_TYPES[mimeType];
    if (!ext) return null;

    const buffer = Buffer.from(match[2], 'base64');
    if (buffer.length === 0 || buffer.length > MAX_FILE_BYTES) return null;

    return { mimeType, ext, buffer, dataUrl };
}

async function uploadToCloudinary(dataUrl) {
    const cloudName = process.env.CLOUDINARY_CLOUD_NAME;
    const apiKey = process.env.CLOUDINARY_API_KEY;
    const apiSecret = process.env.CLOUDINARY_API_SECRET;

    if (!cloudName || !apiKey || !apiSecret) return null;

    const timestamp = Math.floor(Date.now() / 1000);
    const folder = 'estateiq/properties';
    const signaturePayload = `folder=${folder}&timestamp=${timestamp}${apiSecret}`;
    const signature = crypto.createHash('sha1').update(signaturePayload).digest('hex');

    const formData = new FormData();
    formData.append('file', dataUrl);
    formData.append('api_key', apiKey);
    formData.append('timestamp', String(timestamp));
    formData.append('folder', folder);
    formData.append('signature', signature);

    const response = await fetch(`https://api.cloudinary.com/v1_1/${encodeURIComponent(cloudName)}/image/upload`, {
        method: 'POST',
        body: formData
    });

    if (!response.ok) {
        const errText = await response.text();
        throw new Error(`Cloudinary upload failed: ${errText}`);
    }

    const result = await response.json();
    return result.secure_url;
}

function saveLocally(parsed, req) {
    if (!fs.existsSync(UPLOADS_DIR)) {
        fs.mkdirSync(UPLOADS_DIR, { recursive: true });
    }

    const filename = `prop-${Date.now()}-${crypto.randomBytes(4).toString('hex')}.${parsed.ext}`;
    const filePath = path.join(UPLOADS_DIR, filename);
    fs.writeFileSync(filePath, parsed.buffer);

    const protocol = req.protocol || 'http';
    const host = req.get('host') || `localhost:${process.env.PORT || 5000}`;
    return `${protocol}://${host}/uploads/${filename}`;
}

// Upload Property Images (Cloudinary when configured, local /uploads fallback)
const uploadImages = async (req, res) => {
    try {
        const { images } = req.body || {};

        if (!Array.isArray(images) || images.length === 0) {
            return res.status(400).json({
                success: false,
                message: 'Please provide at least one image to upload.'
            });
        }

        if (images.length > 6) {
            return res.status(400).json({
                success: false,
                message: 'You can upload up to 6 images at once.'
            });
        }

        const hasCloudinary = Boolean(
            process.env.CLOUDINARY_CLOUD_NAME &&
            process.env.CLOUDINARY_API_KEY &&
            process.env.CLOUDINARY_API_SECRET
        );

        const uploadedUrls = [];

        for (const item of images) {
            const rawDataUrl = typeof item === 'string' ? item : item?.dataUrl;
            const parsed = parseDataUrl(rawDataUrl);

            if (!parsed) {
                return res.status(400).json({
                    success: false,
                    message: 'Each image must be a valid JPG, PNG, WEBP, or GIF file under 5 MB.'
                });
            }

            if (hasCloudinary) {
                const cloudUrl = await uploadToCloudinary(parsed.dataUrl);
                uploadedUrls.push(cloudUrl);
            } else {
                const localUrl = saveLocally(parsed, req);
                uploadedUrls.push(localUrl);
            }
        }

        return res.status(201).json({
            success: true,
            storage: hasCloudinary ? 'cloudinary' : 'local',
            urls: uploadedUrls
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

module.exports = {
    uploadImages
};
