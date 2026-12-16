require("dotenv").config();
const { google } = require("googleapis");
const readline = require("readline");
const fs = require("fs");
const path = require("path");

const oauth2Client = new google.auth.OAuth2(
    process.env.GOOGLE_CLIENT_ID,
    process.env.GOOGLE_CLIENT_SECRET,
    "https://developers.google.com/oauthplayground"
);

const authUrl = oauth2Client.generateAuthUrl({
    access_type: "offline",
    prompt: "consent",
    scope: ["https://www.googleapis.com/auth/drive"],
});

console.log("\n=======================================================");
console.log("👉 BƯỚC 1: Bấm vào (hoặc copy) link bên dưới mở trên trình duyệt:\n");
console.log(authUrl);
console.log("\n=======================================================");
console.log("👉 BƯỚC 2: Đăng nhập Gmail của bạn và bấm 'Cho phép' / 'Tiếp tục'.");
console.log("Sau đó trình duyệt sẽ chuyển hướng, trên thanh địa chỉ sẽ có dạng:");
console.log("https://developers.google.com/oauthplayground/?code=4/0Axxxxxxxxx...");
console.log("👉 BƯỚC 3: Copy toàn bộ link đó (hoặc đoạn mã code) rồi dán vào đây:");

const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
});

rl.question("\nNhập mã code (hoặc dán cả link chuyển hướng) vào đây: ", async (input) => {
    rl.close();
    try {
        let code = input.trim();
        // Nếu dán nguyên cả link thì tự bóc tách lấy code
        if (code.includes("code=")) {
            const urlObj = new URL(code);
            code = urlObj.searchParams.get("code") || code;
        }

        const { tokens } = await oauth2Client.getToken(code);

        if (!tokens.refresh_token) {
            console.log("\n⚠️ Không nhận được refresh_token mới (do đã cấp quyền trước đó).");
            console.log("Access token nhận được:", tokens.access_token);
            return;
        }

        console.log("\n🎉 LẤY REFRESH TOKEN THÀNH CÔNG!");
        console.log("Refresh token:", tokens.refresh_token);

        // Tự động ghi vào file .env
        const envPath = path.join(__dirname, ".env");
        let envContent = fs.readFileSync(envPath, "utf8");

        if (envContent.includes("GOOGLE_REFRESH_TOKEN=")) {
            envContent = envContent.replace(
                /GOOGLE_REFRESH_TOKEN=.*/,
                `GOOGLE_REFRESH_TOKEN=${tokens.refresh_token}`
            );
        } else {
            envContent += `\nGOOGLE_REFRESH_TOKEN=${tokens.refresh_token}\n`;
        }

        fs.writeFileSync(envPath, envContent, "utf8");
        console.log("✅ Đã tự động cập nhật GOOGLE_REFRESH_TOKEN vào file .env!");
        console.log("Bây giờ bạn có thể chạy lại lệnh schedule để test rồi nghen!");
    } catch (error) {
        console.error("\n❌ Có lỗi xảy ra khi đổi token:", error.message);
    }
});

