const nodemailer = require('nodemailer');

let transporter = null;

const getTransporter = () => {
    if (transporter) {
        return transporter;
    }

    const requiredEnv = [
        'SMTP_HOST',
        'SMTP_PORT',
        'SMTP_USER',
        'SMTP_PASS'
    ];

    const missingEnv = requiredEnv.filter(
        (key) => !process.env[key]
    );

    if (missingEnv.length > 0) {
        throw new Error(
            `Missing SMTP configuration: ${missingEnv.join(', ')}`
        );
    }

    const port = Number(process.env.SMTP_PORT);

    if (!Number.isInteger(port) || port <= 0) {
        throw new Error('Invalid SMTP_PORT configuration');
    }

    transporter = nodemailer.createTransport({
        host: process.env.SMTP_HOST,
        port,
        secure: process.env.SMTP_SECURE === 'true',

        auth: {
            user: process.env.SMTP_USER,
            pass: process.env.SMTP_PASS
        }
    });

    return transporter;
};

// Send Password Reset Email
const sendPasswordResetEmail = async (email, resetToken) => {

    if (!email || !resetToken) {
        throw new Error('Email and reset token are required');
    }

    if (!process.env.FRONTEND_URL) {
        throw new Error('FRONTEND_URL is missing');
    }

    const resetUrl = new URL(
        '/reset-password',
        process.env.FRONTEND_URL
    );

    resetUrl.searchParams.set('token', resetToken);

    const mailOptions = {
        from: process.env.EMAIL_FROM || process.env.SMTP_USER,

        to: email,

        subject: 'EstateIQ - Password Reset Request',

        text: `
Hello,

We received a request to reset your EstateIQ account password.

Use the following link to reset your password:

${resetUrl.toString()}

This link will expire in 15 minutes.

If you did not request this change, please ignore this email.

EstateIQ Team
        `,

        html: `
        <div style="font-family:Arial,sans-serif;
                    max-width:600px;
                    margin:auto;
                    padding:25px;
                    background:#f8fafc;
                    border-radius:12px;">

            <h2 style="color:#142d4e;">
                EstateIQ
            </h2>

            <h3>Password Reset Request</h3>

            <p>
                We received a request to reset your
                EstateIQ account password.
            </p>

            <a href="${resetUrl.toString()}"
               style="display:inline-block;
                      padding:14px 24px;
                      background:#c5a46d;
                      color:white;
                      text-decoration:none;
                      border-radius:6px;">

                Reset Password
            </a>

            <p>
                This link will expire in 15 minutes.
            </p>

            <p>
                If you did not request this change,
                please ignore this email.
            </p>

            <hr>

            <p>EstateIQ Team</p>

        </div>
        `
    };

    const mailTransporter = getTransporter();

    return await mailTransporter.sendMail(mailOptions);
};

module.exports = {
    sendPasswordResetEmail
};