import 'dotenv/config';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import express, { type NextFunction, type Request, type Response } from 'express';
import nodemailer from 'nodemailer';

const PORT = Number(process.env.PORT || 3000);
const ROOT_DIR = process.cwd();
const DATA_DIR = path.resolve(ROOT_DIR, 'data');
const UPLOADS_DIR = path.resolve(ROOT_DIR, 'uploads');
const AUTH_FILE = path.join(DATA_DIR, 'admin-auth.json');
const CMS_FILE = path.join(DATA_DIR, 'cms-config.json');
const SESSION_SECRET_FILE = path.join(DATA_DIR, '.session-secret');

fs.mkdirSync(DATA_DIR, { recursive: true });
fs.mkdirSync(UPLOADS_DIR, { recursive: true });

interface StoredAdminAuth {
  userId: string;
  salt: string;
  hash: string;
  tokenVersion: number;
  updatedAt: string;
}

interface TokenPayload {
  sub: string;
  ver: number;
  jti: string;
  exp: number;
  otpVerified: boolean;
}

interface OtpChallenge {
  userId: string;
  tokenVersion: number;
  salt: string;
  otpHash: string;
  expiresAt: number;
  attempts: number;
  lastSentAt: number;
  clientIp: string;
}

const TOKEN_TTL_MS = 12 * 60 * 60 * 1000;
const OTP_TTL_MS = 10 * 60 * 1000;
const revokedTokenIds = new Set<string>();
const loginAttempts = new Map<string, { count: number; resetAt: number }>();
const otpChallenges = new Map<string, OtpChallenge>();
let lastEditAlertSentAt = 0;

function getSessionSecret(): string {
  if (process.env.ADMIN_SESSION_SECRET && process.env.ADMIN_SESSION_SECRET.length >= 32) {
    return process.env.ADMIN_SESSION_SECRET;
  }
  if (fs.existsSync(SESSION_SECRET_FILE)) {
    const existing = fs.readFileSync(SESSION_SECRET_FILE, 'utf8').trim();
    if (existing.length >= 32) {
      return existing;
    }
  }
  const generated = crypto.randomBytes(48).toString('hex');
  fs.writeFileSync(SESSION_SECRET_FILE, generated, { mode: 0o600 });
  return generated;
}

const SESSION_SECRET = getSessionSecret();

function getAdminNotifyEmail(): string {
  return (process.env.ADMIN_NOTIFY_EMAIL || 'sm7217207@gmail.com').trim();
}

function maskEmail(email: string): string {
  const parts = email.split('@');
  if (parts.length !== 2) return '***';
  const [local, domain] = parts;
  if (local.length <= 3) return `${local[0] || '*'}***@${domain}`;
  return `${local.slice(0, 3)}***${local.slice(-2)}@${domain}`;
}

function isEmailDeliveryConfigured(): boolean {
  const hasResend = Boolean(process.env.RESEND_API_KEY && process.env.RESEND_API_KEY.trim());
  const hasSmtp = Boolean(process.env.SMTP_PASS && process.env.SMTP_PASS.trim());
  return hasResend || hasSmtp;
}

async function sendSecurityEmail(params: {
  subject: string;
  text: string;
  html: string;
}): Promise<void> {
  const toEmail = getAdminNotifyEmail();
  const resendKey = (process.env.RESEND_API_KEY || '').trim();

  if (resendKey) {
    const fromAddr = (process.env.EMAIL_FROM || 'Royal Fitness Security <onboarding@resend.dev>').trim();
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${resendKey}`,
      },
      body: JSON.stringify({
        from: fromAddr,
        to: [toEmail],
        subject: params.subject,
        text: params.text,
        html: params.html,
      }),
    });
    if (!res.ok) {
      const body = await res.text();
      throw new Error(`Email service returned ${res.status}: ${body}`);
    }
    return;
  }

  const smtpPass = (process.env.SMTP_PASS || '').trim();
  if (!smtpPass) {
    throw new Error(
      `Email delivery is not configured yet. Add SMTP_PASS (Gmail App Password for ${toEmail}) or RESEND_API_KEY in AI Studio Secrets.`
    );
  }

  const smtpHost = (process.env.SMTP_HOST || 'smtp.gmail.com').trim();
  const smtpPort = Number(process.env.SMTP_PORT || 465);
  const smtpUser = (process.env.SMTP_USER || toEmail).trim();
  const fromAddr = (process.env.EMAIL_FROM || `"Royal Fitness Admin Security" <${smtpUser}>`).trim();

  const transporter = nodemailer.createTransport({
    host: smtpHost,
    port: smtpPort,
    secure: smtpPort === 465,
    auth: {
      user: smtpUser,
      pass: smtpPass,
    },
  });

  await transporter.sendMail({
    from: fromAddr,
    to: toEmail,
    subject: params.subject,
    text: params.text,
    html: params.html,
  });
}

function getEnvCredentials(): { userId: string; password: string } | null {
  const userId = (process.env.ADMIN_USER_ID || '').trim();
  const password = process.env.ADMIN_PASSWORD || '';
  if (userId.length >= 3 && password.length >= 6) {
    return { userId, password };
  }
  return null;
}

function readStoredAuth(): StoredAdminAuth | null {
  if (!fs.existsSync(AUTH_FILE)) {
    return null;
  }
  try {
    const raw = fs.readFileSync(AUTH_FILE, 'utf8');
    const parsed = JSON.parse(raw) as StoredAdminAuth;
    if (parsed && typeof parsed.userId === 'string' && typeof parsed.hash === 'string' && typeof parsed.salt === 'string') {
      return parsed;
    }
    return null;
  } catch {
    return null;
  }
}

function hashSecret(secret: string, salt: string): string {
  return crypto.scryptSync(secret, salt, 64).toString('hex');
}

function safeEqualStrings(a: string, b: string): boolean {
  const digestA = crypto.createHash('sha256').update(a).digest();
  const digestB = crypto.createHash('sha256').update(b).digest();
  return crypto.timingSafeEqual(digestA, digestB);
}

function signToken(payload: TokenPayload): string {
  const encoded = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
  const sig = crypto.createHmac('sha256', SESSION_SECRET).update(encoded).digest('base64url');
  return `${encoded}.${sig}`;
}

function verifyToken(token: string): TokenPayload | null {
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [encoded, sig] = parts;
  if (!encoded || !sig) return null;

  const expectedSig = crypto.createHmac('sha256', SESSION_SECRET).update(encoded).digest('base64url');
  const sigBuf = Buffer.from(sig);
  const expectedBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expectedBuf.length || !crypto.timingSafeEqual(sigBuf, expectedBuf)) {
    return null;
  }

  try {
    const payload = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf8')) as TokenPayload;
    if (
      !payload ||
      typeof payload.sub !== 'string' ||
      typeof payload.exp !== 'number' ||
      typeof payload.jti !== 'string' ||
      typeof payload.ver !== 'number'
    ) {
      return null;
    }
    if (Date.now() > payload.exp) return null;
    if (revokedTokenIds.has(payload.jti)) return null;

    if (isEmailDeliveryConfigured() && payload.otpVerified !== true) {
      return null;
    }

    const envCreds = getEnvCredentials();
    if (envCreds) {
      if (payload.sub !== envCreds.userId) return null;
    } else {
      const stored = readStoredAuth();
      if (!stored || payload.sub !== stored.userId || payload.ver !== stored.tokenVersion) {
        return null;
      }
    }
    return payload;
  } catch {
    return null;
  }
}

interface AuthedRequest extends Request {
  adminUser?: { userId: string; jti: string };
}

function requireAdminAuth(req: AuthedRequest, res: Response, next: NextFunction): void {
  const header = req.headers.authorization || '';
  const match = /^Bearer\s+(.+)$/i.exec(header.trim());
  if (!match || !match[1]) {
    res.status(401).json({ error: 'Authentication required. Please log in as admin.' });
    return;
  }
  const payload = verifyToken(match[1]);
  if (!payload) {
    res.status(401).json({ error: 'Session expired or email verification required. Please log in again.' });
    return;
  }
  req.adminUser = { userId: payload.sub, jti: payload.jti };
  next();
}

function checkRateLimit(ip: string): { allowed: boolean; retryAfterSec?: number } {
  const now = Date.now();
  const entry = loginAttempts.get(ip);
  if (!entry || now > entry.resetAt) {
    return { allowed: true };
  }
  if (entry.count >= 10) {
    return { allowed: false, retryAfterSec: Math.ceil((entry.resetAt - now) / 1000) };
  }
  return { allowed: true };
}

function recordFailedLogin(ip: string): void {
  const now = Date.now();
  const entry = loginAttempts.get(ip);
  if (!entry || now > entry.resetAt) {
    loginAttempts.set(ip, { count: 1, resetAt: now + 15 * 60 * 1000 });
  } else {
    entry.count += 1;
  }
}

function clearFailedLogins(ip: string): void {
  loginAttempts.delete(ip);
}

function pruneExpiredOtpChallenges(): void {
  const now = Date.now();
  for (const [id, ch] of otpChallenges.entries()) {
    if (now > ch.expiresAt) {
      otpChallenges.delete(id);
    }
  }
}

async function issueEmailOtpChallenge(
  userId: string,
  tokenVersion: number,
  clientIp: string
): Promise<{ challengeId: string; maskedEmail: string }> {
  pruneExpiredOtpChallenges();

  const otp = String(crypto.randomInt(100000, 1000000));
  const salt = crypto.randomBytes(16).toString('hex');
  const otpHash = hashSecret(otp, salt);
  const challengeId = crypto.randomUUID();
  const notifyEmail = getAdminNotifyEmail();

  otpChallenges.set(challengeId, {
    userId,
    tokenVersion,
    salt,
    otpHash,
    expiresAt: Date.now() + OTP_TTL_MS,
    attempts: 0,
    lastSentAt: Date.now(),
    clientIp,
  });

  const timestamp = new Date().toLocaleString('en-IN', {
    timeZone: 'Asia/Kolkata',
    dateStyle: 'medium',
    timeStyle: 'short',
  });

  await sendSecurityEmail({
    subject: 'ROYAL FITNESS Admin Panel — Verification Passcode',
    text: [
      'Royal Fitness Admin Security Verification',
      '',
      `Admin User ID: ${userId}`,
      `One-Time Edit Passcode: ${otp}`,
      `Requested At (IST): ${timestamp}`,
      '',
      'This passcode expires in 10 minutes. Enter this code to unlock website editing in the Royal Fitness Admin Panel.',
      'If you did not request this login, ignore this email and change your admin password.',
    ].join('\n'),
    html: `
      <div style="font-family:Arial,sans-serif;background:#080808;color:#ffffff;padding:28px;border:1px solid #D62828;max-width:520px;margin:0 auto;">
        <p style="color:#FFC928;font-size:12px;letter-spacing:2px;font-weight:bold;margin:0 0 8px;">ROYAL FITNESS · ADMIN SECURITY</p>
        <h2 style="margin:0 0 16px;font-size:22px;color:#ffffff;">Admin Panel Verification Passcode</h2>
        <p style="color:#d4d4d4;font-size:14px;line-height:1.6;">
          Someone is unlocking the <strong>ROYAL FITNESS</strong> website Admin Panel for editing.
        </p>
        <div style="background:#191919;border:1px solid #FFC928;padding:18px;text-align:center;margin:20px 0;">
          <p style="color:#a3a3a3;font-size:11px;letter-spacing:1.5px;margin:0 0 6px;">ONE-TIME PASSCODE (VALID 10 MIN)</p>
          <p style="color:#FFC928;font-size:32px;font-weight:bold;letter-spacing:8px;margin:0;">${otp}</p>
        </div>
        <p style="color:#a3a3a3;font-size:12px;line-height:1.5;margin:0;">
          <strong>User ID:</strong> ${userId}<br/>
          <strong>Time (IST):</strong> ${timestamp}<br/>
          If you did not request this code, do not share it with anyone.
        </p>
      </div>
    `,
  });

  return {
    challengeId,
    maskedEmail: maskEmail(notifyEmail),
  };
}

function isSafeUrlValue(value: string): boolean {
  const trimmed = value.trim();
  if (!trimmed) return true;
  if (trimmed.startsWith('/')) {
    return !trimmed.startsWith('//');
  }
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

const URL_FIELD_KEYS = new Set([
  'logoUrl',
  'image',
  'thumbnailUrl',
  'videoUrl',
  'mapEmbedUrl',
  'mapExternalUrl',
]);

function validateAndSanitizeCmsNode(node: unknown, keyName?: string): unknown {
  if (typeof node === 'string') {
    if (keyName && URL_FIELD_KEYS.has(keyName) && !isSafeUrlValue(node)) {
      throw new Error(`Invalid URL scheme in field "${keyName}". Use https://, http://, or a relative path.`);
    }
    return node;
  }
  if (typeof node === 'boolean' || typeof node === 'number' || node === null) {
    return node;
  }
  if (Array.isArray(node)) {
    return node.map((item) => validateAndSanitizeCmsNode(item));
  }
  if (typeof node === 'object') {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(node as Record<string, unknown>)) {
      if (k === '__proto__' || k === 'constructor' || k === 'prototype') continue;
      out[k] = validateAndSanitizeCmsNode(v, k);
    }
    return out;
  }
  return null;
}

const ALLOWED_MIME_EXTENSIONS: Record<string, string> = {
  'image/png': 'png',
  'image/jpeg': 'jpg',
  'image/jpg': 'jpg',
  'image/pjpeg': 'jpg',
  'image/webp': 'webp',
  'image/gif': 'gif',
  'image/avif': 'avif',
  'video/mp4': 'mp4',
  'video/x-m4v': 'mp4',
  'video/webm': 'webm',
  'video/quicktime': 'mov',
  'video/ogg': 'ogv',
};

async function startServer() {
  const app = express();
  app.set('trust proxy', 1);

  app.use('/uploads', (_req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    next();
  });
  app.use('/uploads', express.static(UPLOADS_DIR, { maxAge: '7d' }));

  app.use('/api', (req, res, next) => {
    if (req.path === '/upload') {
      next();
      return;
    }
    express.json({ limit: '2mb' })(req, res, next);
  });

  app.get('/api/admin/status', (_req, res) => {
    const envCreds = getEnvCredentials();
    const stored = readStoredAuth();
    res.json({
      configured: Boolean(envCreds || stored),
      envConfigured: Boolean(envCreds),
      emailConfigured: isEmailDeliveryConfigured(),
      maskedNotifyEmail: maskEmail(getAdminNotifyEmail()),
    });
  });

  app.post('/api/admin/setup', async (req, res) => {
    const envCreds = getEnvCredentials();
    if (envCreds || fs.existsSync(AUTH_FILE)) {
      res.status(409).json({ error: 'Admin account is already configured. Please log in.' });
      return;
    }

    const body = req.body as { userId?: unknown; password?: unknown };
    const userId = typeof body?.userId === 'string' ? body.userId.trim() : '';
    const password = typeof body?.password === 'string' ? body.password : '';

    if (userId.length < 3 || userId.length > 48 || !/^[a-zA-Z0-9._@-]+$/.test(userId)) {
      res.status(400).json({
        error: 'User ID must be 3–48 characters (letters, numbers, ., _, @, - only).',
      });
      return;
    }
    if (password.length < 8 || password.length > 128) {
      res.status(400).json({ error: 'Password must be at least 8 characters long.' });
      return;
    }

    const salt = crypto.randomBytes(16).toString('hex');
    const hash = hashSecret(password, salt);
    const authData: StoredAdminAuth = {
      userId,
      salt,
      hash,
      tokenVersion: 1,
      updatedAt: new Date().toISOString(),
    };

    try {
      fs.writeFileSync(AUTH_FILE, JSON.stringify(authData, null, 2), { flag: 'wx', mode: 0o600 });
    } catch {
      res.status(409).json({ error: 'Admin account already exists.' });
      return;
    }

    if (isEmailDeliveryConfigured()) {
      try {
        const challenge = await issueEmailOtpChallenge(userId, authData.tokenVersion, req.ip || 'unknown');
        res.status(201).json({
          requiresEmailOtp: true,
          challengeId: challenge.challengeId,
          maskedEmail: challenge.maskedEmail,
          userId,
        });
        return;
      } catch (err) {
        const msg = err instanceof Error ? err.message : 'Failed to send verification email.';
        res.status(502).json({ error: msg });
        return;
      }
    }

    const token = signToken({
      sub: userId,
      ver: authData.tokenVersion,
      jti: crypto.randomUUID(),
      exp: Date.now() + TOKEN_TTL_MS,
      otpVerified: false,
    });
    res.status(201).json({ token, userId });
  });

  app.post('/api/admin/login', async (req, res) => {
    const clientIp = req.ip || 'unknown';
    const rate = checkRateLimit(clientIp);
    if (!rate.allowed) {
      res.status(429).json({
        error: `Too many login attempts. Please wait ${rate.retryAfterSec}s before trying again.`,
      });
      return;
    }

    const body = req.body as { userId?: unknown; password?: unknown };
    const userId = typeof body?.userId === 'string' ? body.userId.trim() : '';
    const password = typeof body?.password === 'string' ? body.password : '';

    if (!userId || !password) {
      res.status(400).json({ error: 'User ID and Password are required.' });
      return;
    }

    let verifiedUserId = '';
    let tokenVersion = 1;

    const envCreds = getEnvCredentials();
    if (envCreds) {
      const idOk = safeEqualStrings(userId, envCreds.userId);
      const pwOk = safeEqualStrings(password, envCreds.password);
      if (!idOk || !pwOk) {
        recordFailedLogin(clientIp);
        res.status(401).json({ error: 'Invalid User ID or Password.' });
        return;
      }
      verifiedUserId = envCreds.userId;
      tokenVersion = 1;
    } else {
      const stored = readStoredAuth();
      if (!stored) {
        res.status(404).json({ error: 'Admin account not set up yet.' });
        return;
      }
      const computedHash = hashSecret(password, stored.salt);
      const idOk = safeEqualStrings(userId, stored.userId);
      const pwOk = safeEqualStrings(computedHash, stored.hash);
      if (!idOk || !pwOk) {
        recordFailedLogin(clientIp);
        res.status(401).json({ error: 'Invalid User ID or Password.' });
        return;
      }
      verifiedUserId = stored.userId;
      tokenVersion = stored.tokenVersion;
    }

    clearFailedLogins(clientIp);

    if (isEmailDeliveryConfigured()) {
      try {
        const challenge = await issueEmailOtpChallenge(verifiedUserId, tokenVersion, clientIp);
        res.json({
          requiresEmailOtp: true,
          challengeId: challenge.challengeId,
          maskedEmail: challenge.maskedEmail,
          userId: verifiedUserId,
        });
        return;
      } catch (err) {
        const msg = err instanceof Error ? err.message : 'Failed to send verification email.';
        res.status(502).json({ error: msg });
        return;
      }
    }

    const token = signToken({
      sub: verifiedUserId,
      ver: tokenVersion,
      jti: crypto.randomUUID(),
      exp: Date.now() + TOKEN_TTL_MS,
      otpVerified: false,
    });
    res.json({ token, userId: verifiedUserId });
  });

  // Dynamic One-Time Email Passcode login (verifies User ID first, then emails 6-digit code to owner email)
  app.post('/api/admin/request-email-otp', async (req, res) => {
    const clientIp = req.ip || 'unknown';
    const rate = checkRateLimit(clientIp);
    if (!rate.allowed) {
      res.status(429).json({
        error: `Too many requests. Please wait ${rate.retryAfterSec}s before trying again.`,
      });
      return;
    }

    if (!isEmailDeliveryConfigured()) {
      res.status(503).json({
        error: `Email delivery is not configured on the server yet. Add SMTP_PASS (Gmail App Password for ${getAdminNotifyEmail()}) or RESEND_API_KEY in AI Studio Secrets.`,
      });
      return;
    }

    const body = req.body as { userId?: unknown };
    const userId = typeof body?.userId === 'string' ? body.userId.trim() : '';
    if (!userId) {
      res.status(400).json({ error: 'Please enter your Admin User ID.' });
      return;
    }

    let tokenVersion = 1;
    let verifiedUserId = '';

    const envCreds = getEnvCredentials();
    if (envCreds) {
      if (!safeEqualStrings(userId, envCreds.userId)) {
        recordFailedLogin(clientIp);
        res.status(401).json({ error: 'Invalid Admin User ID.' });
        return;
      }
      verifiedUserId = envCreds.userId;
      tokenVersion = 1;
    } else {
      const stored = readStoredAuth();
      if (!stored) {
        res.status(404).json({ error: 'Admin account not set up yet.' });
        return;
      }
      if (!safeEqualStrings(userId, stored.userId)) {
        recordFailedLogin(clientIp);
        res.status(401).json({ error: 'Invalid Admin User ID.' });
        return;
      }
      verifiedUserId = stored.userId;
      tokenVersion = stored.tokenVersion;
    }

    clearFailedLogins(clientIp);

    try {
      const challenge = await issueEmailOtpChallenge(verifiedUserId, tokenVersion, clientIp);
      res.json({
        requiresEmailOtp: true,
        challengeId: challenge.challengeId,
        maskedEmail: challenge.maskedEmail,
        userId: verifiedUserId,
      });
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to send verification email.';
      res.status(502).json({ error: msg });
    }
  });

  app.post('/api/admin/resend-otp', async (req, res) => {
    const body = req.body as { challengeId?: unknown };
    const challengeId = typeof body?.challengeId === 'string' ? body.challengeId.trim() : '';
    const existing = otpChallenges.get(challengeId);
    if (!existing || Date.now() > existing.expiresAt) {
      res.status(400).json({ error: 'Verification session expired. Please log in again.' });
      return;
    }

    const elapsed = Date.now() - existing.lastSentAt;
    if (elapsed < 30_000) {
      res.status(429).json({
        error: `Please wait ${Math.ceil((30_000 - elapsed) / 1000)}s before requesting a new code.`,
      });
      return;
    }

    otpChallenges.delete(challengeId);
    try {
      const next = await issueEmailOtpChallenge(
        existing.userId,
        existing.tokenVersion,
        req.ip || existing.clientIp
      );
      res.json({
        challengeId: next.challengeId,
        maskedEmail: next.maskedEmail,
      });
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to resend passcode.';
      res.status(502).json({ error: msg });
    }
  });

  app.post('/api/admin/verify-otp', (req, res) => {
    const body = req.body as { challengeId?: unknown; otp?: unknown };
    const challengeId = typeof body?.challengeId === 'string' ? body.challengeId.trim() : '';
    const otp = typeof body?.otp === 'string' ? body.otp.replace(/\s+/g, '') : '';

    if (!challengeId || !/^\d{6}$/.test(otp)) {
      res.status(400).json({ error: 'Enter the 6-digit verification passcode sent to your email.' });
      return;
    }

    const challenge = otpChallenges.get(challengeId);
    if (!challenge || Date.now() > challenge.expiresAt) {
      otpChallenges.delete(challengeId);
      res.status(400).json({ error: 'Verification passcode expired. Please request a new code.' });
      return;
    }

    challenge.attempts += 1;
    if (challenge.attempts > 5) {
      otpChallenges.delete(challengeId);
      res.status(429).json({ error: 'Too many invalid codes. Please start login again.' });
      return;
    }

    const computed = hashSecret(otp, challenge.salt);
    if (!safeEqualStrings(computed, challenge.otpHash)) {
      res.status(401).json({ error: 'Incorrect verification passcode. Please check your email.' });
      return;
    }

    otpChallenges.delete(challengeId);
    const token = signToken({
      sub: challenge.userId,
      ver: challenge.tokenVersion,
      jti: crypto.randomUUID(),
      exp: Date.now() + TOKEN_TTL_MS,
      otpVerified: true,
    });
    res.json({ token, userId: challenge.userId });
  });

  app.post('/api/admin/test-email', requireAdminAuth, async (req: AuthedRequest, res) => {
    if (!isEmailDeliveryConfigured()) {
      res.status(503).json({
        error: `Email delivery is not configured yet. Add SMTP_PASS (Gmail App Password for ${getAdminNotifyEmail()}) or RESEND_API_KEY in AI Studio Secrets.`,
      });
      return;
    }
    try {
      await sendSecurityEmail({
        subject: 'ROYAL FITNESS Admin Panel — Email Security Test',
        text: `Your Royal Fitness Admin Panel email security is active for ${getAdminNotifyEmail()} (tested by ${req.adminUser?.userId}).`,
        html: `<p>Your <strong>ROYAL FITNESS</strong> Admin Panel email security is active for <strong>${getAdminNotifyEmail()}</strong>.</p>`,
      });
      res.json({ ok: true, maskedEmail: maskEmail(getAdminNotifyEmail()) });
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Test email failed.';
      res.status(502).json({ error: msg });
    }
  });

  app.post('/api/admin/change-credentials', requireAdminAuth, (req: AuthedRequest, res) => {
    if (getEnvCredentials()) {
      res.status(400).json({
        error: 'Credentials are managed via environment variables and cannot be changed in the UI.',
      });
      return;
    }
    const stored = readStoredAuth();
    if (!stored) {
      res.status(404).json({ error: 'No stored credentials found.' });
      return;
    }

    const body = req.body as {
      currentPassword?: unknown;
      newUserId?: unknown;
      newPassword?: unknown;
    };
    const currentPassword = typeof body?.currentPassword === 'string' ? body.currentPassword : '';
    const newUserId = typeof body?.newUserId === 'string' ? body.newUserId.trim() : stored.userId;
    const newPassword = typeof body?.newPassword === 'string' ? body.newPassword : '';

    const currentHash = hashSecret(currentPassword, stored.salt);
    if (!safeEqualStrings(currentHash, stored.hash)) {
      res.status(401).json({ error: 'Current password is incorrect.' });
      return;
    }
    if (newUserId.length < 3 || newUserId.length > 48 || !/^[a-zA-Z0-9._@-]+$/.test(newUserId)) {
      res.status(400).json({
        error: 'New User ID must be 3–48 characters (letters, numbers, ., _, @, - only).',
      });
      return;
    }
    if (newPassword.length < 8 || newPassword.length > 128) {
      res.status(400).json({ error: 'New password must be at least 8 characters long.' });
      return;
    }

    const nextSalt = crypto.randomBytes(16).toString('hex');
    const nextHash = hashSecret(newPassword, nextSalt);
    const updated: StoredAdminAuth = {
      userId: newUserId,
      salt: nextSalt,
      hash: nextHash,
      tokenVersion: stored.tokenVersion + 1,
      updatedAt: new Date().toISOString(),
    };
    fs.writeFileSync(AUTH_FILE, JSON.stringify(updated, null, 2), { mode: 0o600 });
    if (req.adminUser?.jti) {
      revokedTokenIds.add(req.adminUser.jti);
    }

    const token = signToken({
      sub: updated.userId,
      ver: updated.tokenVersion,
      jti: crypto.randomUUID(),
      exp: Date.now() + TOKEN_TTL_MS,
      otpVerified: isEmailDeliveryConfigured(),
    });
    res.json({ ok: true, token, userId: updated.userId });
  });

  app.post('/api/admin/logout', requireAdminAuth, (req: AuthedRequest, res) => {
    if (req.adminUser?.jti) {
      revokedTokenIds.add(req.adminUser.jti);
    }
    res.json({ ok: true });
  });

  app.get('/api/admin/me', requireAdminAuth, (req: AuthedRequest, res) => {
    res.json({ authenticated: true, userId: req.adminUser?.userId });
  });

  app.get('/api/cms', (_req, res) => {
    if (!fs.existsSync(CMS_FILE)) {
      res.json({ config: null });
      return;
    }
    try {
      const raw = fs.readFileSync(CMS_FILE, 'utf8');
      res.json({ config: JSON.parse(raw) });
    } catch {
      res.json({ config: null });
    }
  });

  app.put('/api/cms', requireAdminAuth, (req: AuthedRequest, res) => {
    const body = req.body as { config?: unknown };
    if (!body || typeof body.config !== 'object' || body.config === null) {
      res.status(400).json({ error: 'Invalid configuration payload.' });
      return;
    }
    try {
      const sanitized = validateAndSanitizeCmsNode(body.config);
      fs.writeFileSync(CMS_FILE, JSON.stringify(sanitized, null, 2), 'utf8');

      // Send throttled edit notification email when email security is enabled (max once per 2 min)
      const now = Date.now();
      if (isEmailDeliveryConfigured() && now - lastEditAlertSentAt > 120_000) {
        lastEditAlertSentAt = now;
        const when = new Date().toLocaleString('en-IN', {
          timeZone: 'Asia/Kolkata',
          dateStyle: 'medium',
          timeStyle: 'short',
        });
        void sendSecurityEmail({
          subject: 'ROYAL FITNESS — Website Changes Saved',
          text: `Website edits were saved in the Royal Fitness Admin Panel by "${req.adminUser?.userId}" at ${when} (IST).`,
          html: `<p>Website changes were saved in the <strong>ROYAL FITNESS</strong> Admin Panel by <strong>${req.adminUser?.userId}</strong> at ${when} (IST).</p>`,
        }).catch(() => {
          // Do not block save response if alert mail fails transiently
        });
      }

      res.json({ ok: true, config: sanitized });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to validate CMS config.';
      res.status(400).json({ error: message });
    }
  });

  app.delete('/api/cms', requireAdminAuth, (_req, res) => {
    if (fs.existsSync(CMS_FILE)) {
      fs.unlinkSync(CMS_FILE);
    }
    res.json({ ok: true });
  });

  app.post(
    '/api/upload',
    requireAdminAuth,
    express.raw({
      type: [
        'image/png',
        'image/jpeg',
        'image/jpg',
        'image/pjpeg',
        'image/webp',
        'image/gif',
        'image/avif',
        'video/mp4',
        'video/x-m4v',
        'video/webm',
        'video/quicktime',
        'video/ogg',
      ],
      limit: '50mb',
    }),
    (req, res) => {
      const rawType = (req.headers['content-type'] || '').split(';')[0].trim().toLowerCase();
      const ext = ALLOWED_MIME_EXTENSIONS[rawType];
      if (!ext) {
        res.status(400).json({
          error: 'Unsupported file type. Upload PNG, JPG, WEBP, GIF, AVIF images or MP4/WEBM/MOV/OGV videos.',
        });
        return;
      }

      if (!Buffer.isBuffer(req.body) || req.body.length === 0) {
        res.status(400).json({ error: 'Empty upload payload.' });
        return;
      }

      const fileName = `rf-${Date.now()}-${crypto.randomUUID().slice(0, 8)}.${ext}`;
      const targetPath = path.resolve(UPLOADS_DIR, fileName);
      if (!targetPath.startsWith(UPLOADS_DIR + path.sep)) {
        res.status(400).json({ error: 'Invalid file path.' });
        return;
      }

      fs.writeFileSync(targetPath, req.body);
      res.status(201).json({ url: `/uploads/${fileName}`, size: req.body.length, mimeType: rawType });
    },
  );

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(ROOT_DIR, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Royal Fitness server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
