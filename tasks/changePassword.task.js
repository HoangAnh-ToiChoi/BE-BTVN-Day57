const emailService = require("../services/email.service");

async function changePassword(payload) {
    await emailService.sendChangePassword(payload);
}

module.exports = changePassword;
