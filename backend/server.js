import express from 'express';
import cors from 'cors';
import rateLimit from 'express-rate-limit';
import fetch from 'node-fetch';
import config, { getPublicConfig } from './config.js';

const app = express();

app.use(cors({ origin: config.server.corsOrigin }));
app.use(express.json({ limit: '2mb' }));

// --- Rate limiting -----------------------------------------------------
const chatLimiter = rateLimit({
  windowMs: config.rateLimit.windowMs,
  max: config.rateLimit.max,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many requests. Please slow down and try again shortly.' },
});

// --- Public, non-secret configuration -----------------------------------
app.get('/api/config', (_req, res) => {
  res.json(getPublicConfig());
});

app.get('/api/health', (_req, res) => {
  res.json({ ok: true });
});

// --- Input validation ----------------------------------------------------
function validateChatBody(body) {
  if (!body || typeof body !== 'object') return 'Request body is missing.';
  if (!Array.isArray(body.messages) || body.messages.length === 0) {
    return 'messages must be a non-empty array.';
  }
  if (body.messages.length > 100) return 'Too many messages in conversation.';
  for (const m of body.messages) {
    if (!m || typeof m !== 'object') return 'Each message must be an object.';
    if (!['user', 'assistant', 'system'].includes(m.role)) {
      return 'Each message must have a valid role.';
    }
    if (typeof m.content !== 'string' || m.content.length === 0) {
      return 'Each message must have non-empty string content.';
    }
    if (m.content.length > 20000) return 'A message is too long.';
  }
  const allowedModelIds = config.models.available.map((m) => m.id);
  if (body.model && !allowedModelIds.includes(body.model)) {
    return 'Unknown model requested.';
  }
  return null;
}

// --- Chat endpoint (streaming) -------------------------------------------
app.post('/api/chat', chatLimiter, async (req, res) => {
  const error = validateChatBody(req.body);
  if (error) {
    return res.status(400).json({ error });
  }

  const { messages, model } = req.body;
  const selectedModel = model || config.models.default;

  const payload = {
    model: selectedModel,
    messages: [{ role: 'system', content: config.systemPrompt }, ...messages],
    stream: true,
  };

  try {
    const headers = { 'Content-Type': 'application/json' };
    if (config.provider.apiKey) {
      headers.Authorization = `Bearer ${config.provider.apiKey}`;
    }

    const upstream = await fetch(config.provider.baseUrl, {
      method: 'POST',
      headers,
      body: JSON.stringify(payload),
    });

    if (!upstream.ok || !upstream.body) {
      const text = await upstream.text().catch(() => '');
      return res.status(502).json({ error: `Flow's AI provider had a problem. ${text}`.trim() });
    }

    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');
    res.flushHeaders?.();

    upstream.body.on('data', (chunk) => res.write(chunk));
    upstream.body.on('end', () => res.end());
    upstream.body.on('error', () => res.end());

    req.on('close', () => {
      upstream.body.destroy?.();
    });
  } catch (err) {
    console.error('Chat proxy error:', err);
    if (!res.headersSent) {
      res.status(500).json({ error: "Flow couldn't reach its AI provider. Please try again." });
    } else {
      res.end();
    }
  }
});

// --- Fallback ------------------------------------------------------------
app.use((_req, res) => res.status(404).json({ error: 'Not found' }));

app.listen(config.server.port, () => {
  console.log(`Flow backend running on http://localhost:${config.server.port}`);
});
