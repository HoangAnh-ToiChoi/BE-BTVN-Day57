const jwt = require("jsonwebtoken");
const crypto = require("crypto");
const bcrypt = require("bcrypt");

const authModel = require("../models/auth.model");
const { secretAuth: secretKey, secretEmail } = require("../config/jwt.config");
const userModel = require("../models/user.model");
const revokedTokenModel = require("../models/revokedToken.model");
const emailService = require("./email.service");
const queueService = require("./queue.service");

class authService {
    async login({ email, password }) {
        const user = await userModel.findUserByEmail(email);

        if (!user) throw Error("Unauthorized", 401);

        const isValid = await bcrypt.compare(password, user.password);

        if (!isValid) throw Error("Unauthorized", 401);

        await authModel.login(email, password);

        const { accessToken } = await this._issueTokens(user);

        return {
            accessToken,
        };
    }

    async register({ email, password }) {
        const hashPasswor = await bcrypt.hash(password, 16);
        const user = await authModel.register(email, hashPasswor);

        const { accessToken } = await this._issueTokens(user);

        // await emailService.sendVerifyEmail(user);
        await queueService.push({
            type: "sendVerifyEmail",
            payload: JSON.stringify(user),
        });

        return {
            accessToken,
        };
    }

    async refreshToken({ refresh_token }) {
        const user = await authModel.findUserByRefeshToken(refresh_token);
        if (!user) {
            const err = new Error("Unauthorized");
            err.status = 401;
            throw err;
        }
        return await this._issueTokens(user);
    }

    async logout(token) {
        const payload = jwt.verify(token, secretKey);
        await revokedTokenModel.updaterevokToken(
            token,
            new Date(payload.exp * 1000),
        );
        return true;
    }

    async changePassword(user, { password, newPassword, confirmPassword }) {
        if (newPassword !== confirmPassword)
            throw Error("Passwords do not match", 401);

        const data = await userModel.findUserByEmail(user.email);
        const isValid = await bcrypt.compare(password, data.password);

        if (!isValid) throw Error("Password is not correct", 401);

        const hashNewPasswor = await bcrypt.hash(newPassword, 16);

        await authModel.changePassword(user.email, hashNewPasswor);

        await queueService.push({
            type: "changePassword",
            payload: JSON.stringify(user),
        });
        return "Change password success";
    }

    async verifyEmail(token) {
        const payload = jwt.verify(token, secretEmail);
        const userId = payload.sub;
        const info = await authModel.findOneById(userId);
        if (info.verified_at) {
            const err = new Error("Email verified");
            err.status = 401;
            throw err;
        }
        await authModel.verifyEmail(info.email);
        return "Verify email success";
    }

    async resendVerifyEmail(user) {
        await emailService.sendVerifyEmail(user);
        return "Resend verify email success";
    }

    async _issueTokens(user) {
        const payload = {
            id: user.id,
            email: user.email,
            exp: Math.floor(Date.now() / 1000) + 60 * 60,
        };

        const accessToken = jwt.sign(payload, secretKey);
        const refreshToken = crypto.randomBytes(16).toString("hex");
        const refreshTtl = new Date(Date.now() + 60 * 60 * 24 * 30 * 1000);

        await authModel.updateRefreshToken(
            refreshToken,
            refreshTtl,
            user.email,
        );

        const data = {
            accessToken,
            refreshToken,
            refreshTtl,
        };
        return data;
    }
}

module.exports = new authService();
