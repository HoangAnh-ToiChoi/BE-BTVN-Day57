const queueModel = require("../models/queue.model");

class QueueService {
    async push({ type, payload }) {
        const data = await queueModel.create(type, payload);
        return data;
    }
}

module.exports = new QueueService();
