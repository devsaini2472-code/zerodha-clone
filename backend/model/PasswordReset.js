const mongoose = require("mongoose");

const PasswordResetSchema = new mongoose.Schema({
    email: {
        type: String,
        required: true
    },
    otp: {
        type: String,
        required: true
    },
    expiresAt: {
        type: Date, 
        required: true
    },
    attempts: {
        type: Number,
        default: 0
    },
    resetTokenHash: {
        type: String
    },
    resetTokenExpiresAt: {
        type: Date
    },
    otpVerified: {
        type: Boolean,
        default: false
    }
});

module.exports = mongoose.model("PasswordReset", PasswordResetSchema);

PasswordResetSchema.index({ email: 1 });