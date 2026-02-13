import express from "express";
import nodemailer from "nodemailer";
import dotenv from "dotenv";

dotenv.config();
const app = express();
app.use(express.json());

function requireEnv(name) {
  const value = process.env[name];
  if (!value) {
    throw new Error(`Missing env: ${name}`);
  }
  return value;
}

const PORT = requireEnv("PORT");
const GMAIL_USER = requireEnv("GMAIL_USER");
const GMAIL_PASS = requireEnv("GMAIL_PASS");
const MAIL_FROM = requireEnv("MAIL_FROM");

const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: GMAIL_USER,
    pass: GMAIL_PASS,
  },
});

async function sendWithLogging(to, subject, text, html) {
  const info = await transporter.sendMail({
    from: MAIL_FROM,
    to,
    subject,
    text,
    html,
  });

  console.log("MessageID:", info.messageId);
  console.log("Accepted:", info.accepted);
  console.log("Rejected:", info.rejected);

  return {
    messageId: info.messageId,
    accepted: info.accepted,
    rejected: info.rejected,
  };
}

app.post("/send-email", async (req, res) => {
  const { to, subject, text, html } = req.body;

  // Validation
  if (!to || !subject) {
    return res.status(400).json({ error: "to and subject are required" });
  }

  if (!text && !html) {
    return res.status(400).json({ error: "text or html is required" });
  }

  try {
    const result = await sendWithLogging(to, subject, text, html);
    res.json(result);
  } catch (error) {
    console.error("Gmail error:", error);
    res.status(500).json({ error: "Email sending failed" });
  }
});

app.listen(PORT, () => {
  console.log("Server started on http://localhost:" + PORT);
});
