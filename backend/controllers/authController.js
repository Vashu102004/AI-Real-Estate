const User = require('../models/User');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');

const {
    sendPasswordResetEmail
} = require('../utils/emailService');

const ALLOWED_SIGNUP_ROLES = ['user', 'owner'];

// User / Owner Registration
const registerUser = async (req, res) => {
    try {
        const { name, email, password, role } = req.body;

        if (!name || !email || !password) {
            return res.status(400).json({
                success: false,
                message: 'Name, email, and password are required'
            });
        }

        const normalizedEmail = email.trim().toLowerCase();

        const requestedRole = typeof role === 'string' && role.trim()
            ? role.trim().toLowerCase()
            : 'user';

        if (!ALLOWED_SIGNUP_ROLES.includes(requestedRole)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid role'
            });
        }

        const existingUser = await User.findOne({
            email: normalizedEmail
        });

        if (existingUser) {
            return res.status(400).json({
                success: false,
                message: 'Email already registered'
            });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const user = await User.create({
            name: name.trim(),
            email: normalizedEmail,
            password: hashedPassword,
            role: requestedRole
        });

        return res.status(201).json({
            success: true,
            message: 'Registration successful',
            data: {
                id: user._id,
                name: user.name,
                email: user.email,
                role: user.role
            }
        });

    } catch (error) {
        console.error('Registration Error:', error.message);

        return res.status(500).json({
            success: false,
            message: 'Registration failed'
        });
    }
};


// User / Owner / Admin Login
const loginUser = async (req, res) => {
    try {
        const { email, password } = req.body;

        if (
            typeof email !== 'string' ||
            typeof password !== 'string' ||
            !email.trim() ||
            !password
        ) {
            return res.status(400).json({
                success: false,
                message: 'Email and password are required'
            });
        }

        const normalizedEmail = email.trim().toLowerCase();

        const user = await User.findOne({
            email: normalizedEmail
        }).select('+tokenVersion');

        if (!user) {
            return res.status(401).json({
                success: false,
                message: 'Invalid email or password'
            });
        }

        const isPasswordCorrect = await bcrypt.compare(
            password,
            user.password
        );

        if (!isPasswordCorrect) {
            return res.status(401).json({
                success: false,
                message: 'Invalid email or password'
            });
        }

        if (!process.env.JWT_SECRET) {
            throw new Error('JWT_SECRET is missing in .env');
        }

        const normalizedRole = (user.role || 'user')
            .trim()
            .toLowerCase();

        const token = jwt.sign(
            {
                id: user._id.toString(),
                role: normalizedRole,
                tokenVersion: user.tokenVersion || 0
            },
            process.env.JWT_SECRET,
            {
                expiresIn: '1d'
            }
        );

        return res.status(200).json({
            success: true,
            message: 'Login successful',
            token,
            data: {
                id: user._id,
                name: user.name,
                email: user.email,
                role: normalizedRole
            }
        });

    } catch (error) {
        console.error('Login Error:', error.message);

        return res.status(500).json({
            success: false,
            message: 'Login failed'
        });
    }
};


// Get Current Authenticated User
const getMe = async (req, res) => {
    return res.status(200).json({
        success: true,
        data: req.user
    });
};


// FORGOT PASSWORD
const forgotPassword = async (req, res) => {
    try {
        const email = typeof req.body.email === 'string'
            ? req.body.email.trim().toLowerCase()
            : '';

        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
            return res.status(400).json({
                success: false,
                message: 'Please provide a valid email address'
            });
        }

        const genericResponse = {
            success: true,
            message: 'If an account with that email exists, a password reset link has been sent.'
        };

        const user = await User.findOne({
            email,
            isActive: { $ne: false }
        });

        // Do not reveal whether an account exists.
        if (!user) {
            return res.status(200).json(genericResponse);
        }

        // Generate secure random token.
        const resetToken = crypto
            .randomBytes(32)
            .toString('hex');

        // Store only SHA-256 hash in MongoDB.
        const resetTokenHash = crypto
            .createHash('sha256')
            .update(resetToken)
            .digest('hex');

        user.passwordResetTokenHash = resetTokenHash;

        // Token valid for 15 minutes.
        user.passwordResetExpires = new Date(
            Date.now() + 15 * 60 * 1000
        );

        await user.save();

        try {
            await sendPasswordResetEmail(
                user.email,
                resetToken
            );
        } catch (emailError) {
            console.error(
                'Password Reset Email Error:',
                emailError.message
            );

            // Remove token only if it is still this request's token.
            await User.updateOne(
                {
                    _id: user._id,
                    passwordResetTokenHash: resetTokenHash
                },
                {
                    $unset: {
                        passwordResetTokenHash: 1,
                        passwordResetExpires: 1
                    }
                }
            );
        }

        return res.status(200).json(genericResponse);

    } catch (error) {
        console.error('Forgot Password Error:', error.message);

        return res.status(500).json({
            success: false,
            message: 'Unable to process request. Please try again later.'
        });
    }
};


// RESET PASSWORD
const resetPassword = async (req, res) => {
    try {
        const { token, newPassword } = req.body;

        if (
            typeof token !== 'string' ||
            !/^[a-f0-9]{64}$/i.test(token) ||
            typeof newPassword !== 'string' ||
            !newPassword
        ) {
            return res.status(400).json({
                success: false,
                message: 'Invalid reset request'
            });
        }

        if (
            newPassword.length < 8 ||
            Buffer.byteLength(newPassword, 'utf8') > 72
        ) {
            return res.status(400).json({
                success: false,
                message: 'Password must contain at least 8 characters and no more than 72 UTF-8 bytes'
            });
        }

        // Hash received reset token.
        const resetTokenHash = crypto
            .createHash('sha256')
            .update(token)
            .digest('hex');

        // Hash the new password.
        const hashedPassword = await bcrypt.hash(
            newPassword,
            12
        );

        // Atomic token verification and consumption.
        const user = await User.findOneAndUpdate(
            {
                passwordResetTokenHash: resetTokenHash,
                passwordResetExpires: {
                    $gt: new Date()
                },
                isActive: { $ne: false }
            },
            {
                $set: {
                    password: hashedPassword
                },
                $unset: {
                    passwordResetTokenHash: 1,
                    passwordResetExpires: 1
                },
                $inc: {
                    tokenVersion: 1
                }
            },
            {
                new: false,
                runValidators: true
            }
        );

        if (!user) {
            return res.status(400).json({
                success: false,
                message: 'Invalid or expired reset token'
            });
        }

        return res.status(200).json({
            success: true,
            message: 'Password reset successful. Please login again.'
        });

    } catch (error) {
        console.error('Reset Password Error:', error.message);

        return res.status(500).json({
            success: false,
            message: 'Unable to reset password'
        });
    }
};


module.exports = {
    registerUser,
    loginUser,
    getMe,
    forgotPassword,
    resetPassword
};