import express from 'express';
import path from 'path';
import fs from 'fs';
import { createServer as createViteServer } from 'vite';
import nodemailer from 'nodemailer';
import dotenv from 'dotenv';
import dns from 'dns';
import healthHandler from './api/health.js';
import billingHistoryHandler from './api/billing-history.js';

// Ensure IPv4 lookup takes precedence to avoid connection hangs on cloud container networks
try {
  dns.setDefaultResultOrder('ipv4first');
} catch {
  // Ignored if not supported in node runtime
}

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json({ limit: '25mb' }));

// Set explicit image/jpeg content-type for logo.jpge and aliases
app.get(['/logo.jpge', '/logo.jpeg', '/logo.jpg'], (req, res) => {
  const possiblePaths = [
    path.join(process.cwd(), 'public', 'logo.jpge'),
    path.join(process.cwd(), 'public', 'logo.jpeg'),
    path.join(process.cwd(), 'public', 'logo.jpg'),
    path.join(process.cwd(), 'logo.jpge'),
    path.join(process.cwd(), 'logo.jpeg'),
  ];
  for (const p of possiblePaths) {
    if (fs.existsSync(p)) {
      res.setHeader('Content-Type', 'image/jpeg');
      return res.sendFile(p);
    }
  }
  return res.status(404).send('Logo not found');
});

app.use(express.static(path.join(process.cwd(), 'public')));

// API routes
app.all('/api/health', (req, res) => healthHandler(req, res));
app.all('/api/billing-history', (req, res) => billingHistoryHandler(req, res));

// Endpoint to persist uploaded logo to server disk as nexora-helix-logo
app.post('/api/save-logo', (req, res) => {
  try {
    const { dataUrl, filename } = req.body;
    if (!dataUrl || typeof dataUrl !== 'string') {
      return res.status(400).json({ error: 'dataUrl is required' });
    }
    const matches = dataUrl.match(/^data:([A-Za-z-+\/]+);base64,(.+)$/);
    if (!matches || matches.length !== 3) {
      return res.status(400).json({ error: 'Invalid dataUrl format' });
    }
    const mimeType = matches[1];
    const buffer = Buffer.from(matches[2], 'base64');
    let ext = 'png';
    if (mimeType.includes('svg')) ext = 'svg';
    else if (mimeType.includes('jpeg') || mimeType.includes('jpg')) ext = 'jpg';
    else if (mimeType.includes('webp')) ext = 'webp';

    const publicDir = path.join(process.cwd(), 'public');
    if (!fs.existsSync(publicDir)) {
      fs.mkdirSync(publicDir, { recursive: true });
    }

    const savePath = path.join(publicDir, `nexora-helix-logo.${ext}`);
    fs.writeFileSync(savePath, buffer);

    // Also persist as logo.jpge, logo.jpeg, and logo.jpg in project folder and public folder
    const logoJpgePath = path.join(publicDir, 'logo.jpge');
    const logoJpegPath = path.join(publicDir, 'logo.jpeg');
    const logoJpgPath = path.join(publicDir, 'logo.jpg');
    fs.writeFileSync(logoJpgePath, buffer);
    fs.writeFileSync(logoJpegPath, buffer);
    fs.writeFileSync(logoJpgPath, buffer);

    // Also copy to root project folder
    try {
      fs.writeFileSync(path.join(process.cwd(), 'logo.jpge'), buffer);
      fs.writeFileSync(path.join(process.cwd(), 'logo.jpeg'), buffer);
    } catch {
      // ignore
    }

    if (filename) {
      fs.writeFileSync(path.join(publicDir, filename), buffer);
    }

    console.log(`Logo saved successfully to ${savePath}, ${logoJpgePath}, ${logoJpegPath} and ${logoJpgPath}`);
    return res.json({
      success: true,
      filename: `logo.jpge`,
      url: `/logo.jpge`,
    });
  } catch (err: any) {
    console.error('Failed to save logo to disk:', err);
    return res.status(500).json({ error: err.message });
  }
});

// Endpoint to dispatch bill PDF directly via email using provided sender credentials
app.post('/api/send-bill', async (req, res) => {
  try {
    const {
      recipientEmail,
      clientName,
      projectName,
      finalAmount,
      pdfBase64,
      filename,
    } = req.body;

    if (!recipientEmail || typeof recipientEmail !== 'string') {
      return res.status(400).json({ error: 'Recipient email is required' });
    }

    const trimmedRecipient = recipientEmail.trim();
    const senderEmail = process.env.EMAIL_USER || 'irfan.shahinsha2005@gmail.com';
    const senderPass = process.env.EMAIL_PASS || 'dfge lahn cbdl ogql';
    const whatsappNumber = '+91 7200621273';

    // Transporter configured with direct IPv4 SSL on port 465 for Gmail
    const transporter = nodemailer.createTransport({
      host: 'smtp.gmail.com',
      port: 465,
      secure: true,
      family: 4, // Explicit IPv4 to prevent IPv6 routing timeouts in cloud containers
      auth: {
        user: senderEmail.trim(),
        pass: senderPass.replace(/\s+/g, ''), // Strip spaces from app password
      },
      connectionTimeout: 15000,
      greetingTimeout: 15000,
      socketTimeout: 30000,
    } as any);

    const mailOptions = {
      from: `"Nexora Helix Billing" <${senderEmail}>`,
      to: trimmedRecipient,
      subject: `Project Billing: ${projectName || 'Autonomous Project'} — ${clientName || 'Valued Client'}`,
      html: `
        <div style="font-family: 'Helvetica Neue', Arial, sans-serif; background-color: #030713; color: #f8fafc; padding: 32px; border-radius: 12px; border: 1px solid #00f0ff; max-width: 650px; margin: 0 auto;">
          <div style="display: flex; align-items: center; justify-content: space-between; border-bottom: 1px solid rgba(0,240,255,0.25); padding-bottom: 16px; margin-bottom: 24px;">
            <div>
              <h2 style="color: #00f0ff; letter-spacing: 3px; text-transform: uppercase; margin: 0 0 4px 0; font-size: 22px;">NEXORA HELIX</h2>
              <p style="color: #38bdf8; font-size: 11px; letter-spacing: 3px; text-transform: uppercase; margin: 0;">ORCHESTRATING AUTONOMOUS INTELLIGENCE</p>
            </div>
          </div>
          
          <div style="margin: 20px 0; padding: 20px; background-color: #060e22; border-radius: 8px; border-left: 4px solid #00e5ff;">
            <p style="margin: 6px 0; color: #cbd5e1; font-size: 14px;"><strong style="color: #ffffff;">Client:</strong> ${clientName || 'Valued Client'}</p>
            <p style="margin: 6px 0; color: #cbd5e1; font-size: 14px;"><strong style="color: #ffffff;">Project:</strong> ${projectName || 'Autonomous Intelligence Project'}</p>
            <p style="margin: 10px 0 4px 0; font-size: 18px; color: #38bdf8;"><strong style="color: #ffffff;">Net Payable Amount:</strong> ${finalAmount || 'N/A'}</p>
          </div>

          <p style="color: #94a3b8; font-size: 13px; line-height: 1.6; margin: 20px 0;">
            Please find your official Nexora Helix Project Bill attached to this transmission. For instant billing clarification or milestone status, you can reach out directly via WhatsApp or email.
          </p>

          <div style="background-color: rgba(34, 197, 94, 0.1); border: 1px solid rgba(34, 197, 94, 0.3); border-radius: 8px; padding: 12px 16px; margin: 20px 0;">
            <p style="margin: 0; color: #4ade80; font-size: 12px; letter-spacing: 1px;">
              <strong>WHATSAPP SENDER / SUPPORT:</strong> <a href="https://wa.me/917200621273" style="color: #4ade80; text-decoration: underline;">${whatsappNumber}</a>
            </p>
          </div>

          <hr style="border: none; border-top: 1px solid #1e293b; margin: 24px 0 16px 0;" />
          <p style="font-size: 10px; color: #64748b; letter-spacing: 1.5px; text-transform: uppercase; margin: 0;">
            CONFIDENTIAL // NEXORA HELIX AUTONOMOUS ENGINE VERIFICATION // ZERO TAX STANDARD
          </p>
        </div>
      `,
      attachments: pdfBase64
        ? [
            {
              filename: filename || 'Nexora_Helix_Bill.pdf',
              content: pdfBase64.split('base64,')[1] || pdfBase64,
              encoding: 'base64',
              contentType: 'application/pdf',
            },
          ]
        : [],
    };

    const info = await transporter.sendMail(mailOptions);
    console.log('Email sent successfully to', trimmedRecipient, 'MessageId:', info.messageId);

    return res.json({
      success: true,
      messageId: info.messageId,
      recipient: trimmedRecipient,
    });
  } catch (error: any) {
    console.error('Failed to send billing email:', error);
    return res.status(500).json({
      error: 'Failed to send email',
      details: error?.message || 'SMTP delivery issue',
    });
  }
});

// Vite middleware setup
async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
