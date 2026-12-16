const jwt = require("jsonwebtoken");

const { secretAuth: secretKeyAuth } = require("../config/jwt.config");
const revokedTokenModel = require("../models/revokedToken.model");

const authRequire = async (req, res, next) => {
    try {
        const accessToken = req.headers.authorization
            ?.replace("Bearer", "")
            ?.trim();

        if (!accessToken) return res.error("Unauthorized", 401);

        const payload = jwt.verify(accessToken, secretKeyAuth);

        const revoked = await revokedTokenModel.revokToken(accessToken);

        if (revoked) {
            return res.error("Unauthorized", 401);
        }
        req.user = {
            id: payload.id,
            email: payload.email,
            accessToken,
        };

        next();
    } catch (e) {
        res.error("Unauthorized", 401);
    }
};

module.exports = authRequire;
