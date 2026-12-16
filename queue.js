require("dotenv").config();

const queueModel = require("./models/queue.model");
const tasks = require("./tasks");

(async () => {
    while (true) {
        const penddingTask = await queueModel.findOnePending();
        if (penddingTask) {
            const type = penddingTask.type;
            const payload = JSON.parse(penddingTask.payload);

            try {
                await queueModel.updateStatus(penddingTask.id, "inprocessing");
                await tasks[type](payload);
                await queueModel.updateStatus(penddingTask.id, "completed");
            } catch (e) {
                await queueModel.updateStatus(penddingTask.id, "failed");
            }
        } else {
            await new Promise((resolve) => setTimeout(resolve, 1000));
        }
    }
})();
