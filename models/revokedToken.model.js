const { pool } = require("../config/database.config");

class revokedTokenmodel {
    async revokToken(token) {
        try {
            const sql = `select access_token from revoked_tokens where access_token = ?`;
            const [rows] = await pool.execute(sql, [token]);
            return rows[0];
        } catch (e) {
            throw e;
        }
    }

    async updaterevokToken(token, time) {
        try {
            const sql = `insert into revoked_tokens (access_token, expires_at) values (?,?)`;
            const [data] = await pool.execute(sql, [token, time]);
            return data;
        } catch (e) {
            throw e;
        }
    }

    async deleteRevokToken() {
        try {
            const sql = `DELETE FROM revoked_tokens WHERE expires_at < NOW()`;
            const [result] = await pool.query(sql);
            return result.affectedRows;
        } catch (e) {
            throw e;
        }
    }
}

module.exports = new revokedTokenmodel();
