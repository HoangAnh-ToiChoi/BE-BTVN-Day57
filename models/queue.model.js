const { pool } = require("../config/database.config");

class Queuemodel {
    async create(type, payload) {
        const sql = `insert into queue (type, payload, status) values (?,?,'pending')`;
        const [{ insertId }] = await pool.execute(sql, [type, payload]);
        return insertId;
    }
    async updateStatus(id, status) {
        const sql = `update queue set status = ? where id = ?`;
        const [{ affectedRows }] = await pool.execute(sql, [status, id]);
        return affectedRows;
    }
    async findOnePending() {
        const sql =
            "select id, type, payload from queue where status = 'pending' limit 1";
        const [row] = await pool.execute(sql);
        return row[0];
    }
}

module.exports = new Queuemodel();
