// Chạy 1 job rồi thoát. Dùng cho Cron Schedule của Railway.
//   node runJob.js backup
//   node runJob.js cleanup
require("dotenv").config();

const jobs = {
    backup: () => require("./schedules/backupDB")(),
    cleanup: () => require("./schedules/cleanupExpiredTokens")(),
};

const name = process.argv[2];

if (!jobs[name]) {
    console.error(`Job không hợp lệ: ${name}. Dùng: backup | cleanup`);
    process.exit(1);
}

jobs[name]()
    .then((ok) => process.exit(ok === false ? 1 : 0))
    .catch((e) => {
        console.error(e);
        process.exit(1);
    });
