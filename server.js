'use strict';
const path = require('path');
const express = require('express');
const helmet = require('helmet');
const morgan = require('morgan');
const rateLimit = require('express-rate-limit');
const cors = require('cors');
const { body, validationResult } = require('express-validator');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;

// Security & middleware
app.use(helmet({
  crossOriginEmbedderPolicy: false,
}));
app.use(morgan('combined'));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cors({ origin: process.env.CORS_ORIGIN?.split(',') || true }));

// Rate limit for API
app.use('/api/', rateLimit({
  windowMs: 60 * 1000,
  limit: 60,
  standardHeaders: true,
  legacyHeaders: false,
}));

// Serve static site
const publicDir = path.join(__dirname);
app.use(express.static(publicDir));

// Contact endpoint
app.post('/api/contact',
  [
    body('name').trim().isLength({ min: 2, max: 100 }),
    body('email').isEmail().normalizeEmail(),
    body('phone').trim().isLength({ min: 7, max: 20 }),
    body('message').trim().isLength({ min: 10, max: 2000 })
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ ok: false, errors: errors.array() });
    }
    const { name, email, phone, message } = req.body;

    // Optionally send email
    const shouldEmail = process.env.SMTP_HOST && process.env.SMTP_TO;
    if (shouldEmail) {
      try {
        const nodemailer = require('nodemailer');
        const transporter = nodemailer.createTransport({
          host: process.env.SMTP_HOST,
          port: Number(process.env.SMTP_PORT || 587),
          secure: process.env.SMTP_SECURE === 'true',
          auth: process.env.SMTP_USER ? {
            user: process.env.SMTP_USER,
            pass: process.env.SMTP_PASS,
          } : undefined,
        });
        await transporter.verify();
        await transporter.sendMail({
          from: process.env.SMTP_FROM || process.env.SMTP_USER || 'no-reply@localhost',
          to: process.env.SMTP_TO,
          subject: `New inquiry from ${name}`,
          text: `Name: ${name}\nEmail: ${email}\nPhone: ${phone}\n\n${message}`,
        });
      } catch (err) {
        console.error('Email error', err);
        // Still succeed to avoid leaking whether email is configured
      }
    }

    return res.json({ ok: true });
  }
);

// Fallback to index for root
app.get('/', (req, res) => {
  res.sendFile(path.join(publicDir, 'index.html'));
});

// 404 for unknown api routes
app.use('/api', (req, res) => {
  res.status(404).json({ ok: false, error: 'Not Found' });
});

app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));


