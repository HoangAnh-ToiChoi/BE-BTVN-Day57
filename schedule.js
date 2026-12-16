require("dotenv").config();
require("./config/database.config");

const { CronJob } = require("cron");

const backupDB = require("./schedules/backupDB");
const cleanupExpiredTokens = require("./schedules/cleanupExpiredTokens");

const TIMEZONE = "Asia/Ho_Chi_Minh";

new CronJob("0 3 * * *", backupDB, null, true, TIMEZONE);
new CronJob("0 1 * * *", cleanupExpiredTokens, null, true, TIMEZONE);
