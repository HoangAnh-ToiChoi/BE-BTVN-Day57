async function sendMail({ to, subject, html, text }) {
    const res = await fetch(process.env.BREVO_API_URL, {
        method: "POST",
        headers: {
            "api-key": process.env.BREVO_API_KEY,
            "Content-Type": "application/json",
            accept: "application/json",
        },
        body: JSON.stringify({
            sender: {
                name: process.env.BREVO_SENDER_NAME,
                email: process.env.BREVO_SENDER_EMAIL,
            },
            to: [{ email: to }],
            subject,
            ...(html ? { htmlContent: html } : { textContent: text }),
        }),
    });

    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
        throw new Error(`Brevo ${res.status}: ${data.message || "send failed"}`);
    }
    return data;
}

module.exports = { sendMail };
