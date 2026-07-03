const express = require('express');
const cors = require('cors');
const nodemailer = require('nodemailer');
const path = require('path');

require('dotenv').config({ path: path.join(__dirname, '.env') });

const app = express();
const port = process.env.PORT || 3000;

const smtpHost = process.env.SMTP_HOST;
const smtpPort = parseInt(process.env.SMTP_PORT || '587', 10);
const smtpSecure = process.env.SMTP_SECURE === 'true';
const smtpUser = process.env.SMTP_USER;
const smtpPass = process.env.SMTP_PASS;
const fromEmail = process.env.SMTP_FROM || 'no-reply@example.com';

if (!smtpHost || !smtpUser || !smtpPass) {
  console.warn('SMTP configuration is incomplete. Set SMTP_HOST, SMTP_USER, and SMTP_PASS in .env.');
}

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname)));

app.post('/api/send-lead', async (req, res) => {
  const { businessName, ownerEmail, businessEmail, subject, lead } = req.body;

  if (!ownerEmail || !lead || !lead.fullName || !lead.contact || !lead.message) {
    return res.status(400).json({ error: 'Missing required lead fields.' });
  }

  const mailSubject = subject || `New lead from ${businessName || 'your website'}`;
  const mailBody = `You have a new lead from ${businessName || 'the website'}:\n\n` +
    `Name: ${lead.fullName}\n` +
    `Contact: ${lead.contact}\n` +
    `Message: ${lead.message}\n\n` +
    `Business email: ${businessEmail || 'not provided'}`;

  try {
    const transporter = nodemailer.createTransport({
      host: smtpHost,
      port: smtpPort,
      secure: smtpSecure,
      auth: {
        user: smtpUser,
        pass: smtpPass,
      },
    });

    await transporter.sendMail({
      from: fromEmail,
      to: ownerEmail,
      subject: mailSubject,
      text: mailBody,
      replyTo: lead.contact,
    });

    return res.json({ success: true });
  } catch (error) {
    console.error('Error sending lead email:', error);
    return res.status(500).json({ error: 'Failed to send lead email.' });
  }
});

app.listen(port, () => {
  console.log(`AI receptionist backend running on http://localhost:${port}`);
});
