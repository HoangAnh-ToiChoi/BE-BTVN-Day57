const jwt = require("jsonwebtoken");
const { secretEmail } = require("../config/jwt.config");
const { sendMail } = require("../config/brevo");

class EmailService {
    async sendVerifyEmail(user) {
        const token = jwt.sign(
            {
                sub: user.id,
            },
            secretEmail,
            { expiresIn: "2h" },
        );

        const info = await sendMail({
            to: user.email,
            subject: "Confirm Your Email",
            html: ` <p>Cảm ơn bạn đã đăng ký tài khoản. Vui lòng bấm vào liên kết dưới đây để kích hoạt tài khoản (liên kết có hiệu lực trong 2 giờ):</p>
                <p>
                    <a href="http://localhost:5173?token=${token}" style="display:inline-block;padding:10px 20px;background:#007bff;color:#fff;text-decoration:none;border-radius:4px;">
                        Kích hoạt tài khoản
                    </a>
                </p>`,
        });

        return info;
    }

    async sendChangePassword(user) {
        const info = await sendMail({
            to: user.email,
            subject: "Confirm Your Email",
            text: "Đã đổi mật khẩu",
        });

        return info;
    }

    async sendUploadDB(backupInfo = {}) {
        const adminEmail =
            process.env.ADMIN_EMAIL || process.env.BREVO_SENDER_EMAIL;
        const fileName = backupInfo.fileName;
        const fileId = backupInfo.fileId;

        const info = await sendMail({
            to: adminEmail,
            subject: "Sao lưu Database lên Google Drive thành công",
            html: `
                <h3>Thông Báo Sao Lưu Hệ Thống</h3>
                <p>Hệ thống vừa hoàn tất sao lưu Database và tải lên Google Drive thành công vào lúc: <b>${new Date().toLocaleString("vi-VN", { timeZone: "Asia/Ho_Chi_Minh" })}</b></p>
                <ul>
                    <li><b>Tên file:</b> ${fileName}</li>
                    ${fileId ? `<li><b>File ID Drive:</b> ${fileId}</li>` : ""}
                    
                </ul>
                <p>Email này được gửi tự động từ CronJob của hệ thống.</p>
            `,
        });

        return info;
    }
}

module.exports = new EmailService();
