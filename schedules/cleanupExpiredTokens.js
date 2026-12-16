const revokedTokenModel = require("../models/revokedToken.model");

async function cleanupExpiredTokens() {
    try {
        const deleted = await revokedTokenModel.deleteRevokToken();
        console.log(`Cleanup revoked_tokens: deleted ${deleted} rows`);
    } catch (e) {
        console.error("Cleanup revoked_tokens error:", e);
    }
}

module.exports = cleanupExpiredTokens;
