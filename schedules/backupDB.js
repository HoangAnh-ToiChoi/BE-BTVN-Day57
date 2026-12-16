const { spawn } = require("node:child_process");
const fs = require("fs");
const { once } = require("node:events");
require("dotenv").config();

const { uploadToDrive } = require("../services/drive.service");
const emailService = require("../services/email.service");

function backupDb() {
    return new Promise((resolve) => {
        fs.mkdirSync("./backup", { recursive: true });
        const outputFile = `./backup/day_54-${new Date().toISOString().split("T")[0]}.sql`;
        const outputStream = fs.createWriteStream(outputFile);

        const mysqlDump = spawn("mysqldump", [
            `-h${process.env.DB_HOST}`,
            `-u${process.env.DB_USER}`,
            `-p${process.env.DB_PASS}`,
            `-P${process.env.DB_PORT || 3306}`,
            ...(process.env.DB_SSL === "true" ? ["--ssl"] : []),
            `${process.env.DB_NAME}`,
        ]);

        mysqlDump.stdout.pipe(outputStream);
        mysqlDump.stderr.on("data", (chunk) =>
            console.error(`mysqldump: ${chunk.toString().trim()}`),
        );

        mysqlDump.on("error", (error) => {
            outputStream.end();
            console.error(`MysqlDump error: ${error?.message}`);
            resolve(false);
        });

        mysqlDump.on("close", async (code) => {
            if (!outputStream.writableFinished)
                await once(outputStream, "finish");
            console.log(`child process exited with code ${code}`);

            if (code === 0) {
                console.log(`Backup successfully! File: ${outputFile}`);
                try {
                    const fileName = `backup-${new Date().toISOString().split("T")[0]}.sql`;
                    const driveFile = await uploadToDrive(outputFile, fileName);

                    await emailService.sendUploadDB({
                        fileName,
                        fileId: driveFile.id,
                    });
                } catch (err) {
                    console.error("Lỗi khi đẩy lên Drive:", err);
                    return resolve(false);
                }
                resolve(true);
            } else {
                fs.rmSync(outputFile, { force: true });
                resolve(false);
            }
        });
    });
}

module.exports = backupDb;
