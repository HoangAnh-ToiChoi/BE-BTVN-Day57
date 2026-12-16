const emailService = require("../services/email.service");

async function sendVerificationEmail(payload) {
    await emailService.sendVerifyEmail(payload);
}

module.exports = sendVerificationEmail;
