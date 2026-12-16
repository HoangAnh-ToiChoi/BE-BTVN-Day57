const fs = require("fs");
const path = require("path");

const tasks = {};

const files = fs.readdirSync(__dirname); // trả ra mảng

files.forEach((file) => {
    if (file === "index.jsx" || !file.endsWith("task.js")) return;

    const taskName = file.replace(".task.js", "");

    const taskModule = require(path.join(__dirname, file));

    tasks[taskName] = taskModule;
});

module.exports = tasks;
