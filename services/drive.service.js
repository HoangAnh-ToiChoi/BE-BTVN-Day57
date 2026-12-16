require("dotenv").config();
const { google } = require("googleapis");
const fs = require("fs");

const oauth2Client = new google.auth.OAuth2(
    process.env.GOOGLE_CLIENT_ID,
    process.env.GOOGLE_CLIENT_SECRET,
    "https://developers.google.com/oauthplayground",
);

oauth2Client.setCredentials({
    refresh_token: process.env.GOOGLE_REFRESH_TOKEN,
});

const drive = google.drive({ version: "v3", auth: oauth2Client });

async function uploadToDrive(filePath, fileName) {
    try {
        const fileMetadata = {
            name: fileName,
            parents: [process.env.DRIVE_FOLDER_ID],
        };

        const media = {
            mimeType: "application/sql",
            body: fs.createReadStream(filePath),
        };

        const response = await drive.files.create({
            requestBody: fileMetadata,
            media: media,
            fields: "id, name",
        });

        return response.data;
    } catch (e) {
        throw e;
    }
}

module.exports = { uploadToDrive };
