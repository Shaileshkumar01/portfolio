import type { ServerResponse } from 'node:http';
import {
  attachResponseHelpers,
  checkRateLimit,
  getClientIp,
  insertLeadToSupabase,
  isSupabaseConfigured,
  readJsonBody,
  validateLeadPayload,
  type ApiRequest,
} from './_shared.js';

export default async function handler(req: ApiRequest, rawRes: ServerResponse) {
  const res = attachResponseHelpers(rawRes);
  res.setHeader('Cache-Control', 'no-store');

  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Method not allowed.' });
  }

  const ip = getClientIp(req);
  if (!checkRateLimit(`lead:${ip}`, 5, 15 * 60 * 1000)) {
    return res.status(429).json({
      error: 'Too many follow-up submissions. Please wait a few minutes and try again.',
    });
  }

  if (!isSupabaseConfigured()) {
    return res.status(503).json({
      error: 'Lead database is not configured yet.',
    });
  }

  let body: unknown;
  try {
    body = await readJsonBody(req);
  } catch (err) {
    const code = err instanceof Error && err.message === 'PAYLOAD_TOO_LARGE' ? 413 : 400;
    return res.status(code).json({ error: 'Invalid request payload.' });
  }

  if (!body || typeof body !== 'object') {
    return res.status(400).json({ error: 'Invalid JSON payload.' });
  }

  const input = body as Record<string, unknown>;
  const validation = validateLeadPayload({
    name: typeof input.name === 'string' ? input.name : '',
    email: typeof input.email === 'string' ? input.email : '',
    company: typeof input.company === 'string' ? input.company : '',
    topic: typeof input.topic === 'string' ? input.topic : '',
    conversationSummary:
      typeof input.conversationSummary === 'string' ? input.conversationSummary : '',
    botcheck: typeof input.botcheck === 'string' ? input.botcheck : '',
  });

  if (!validation.ok) {
    return res.status(validation.isBot ? 403 : 400).json({ error: validation.error });
  }

  try {
    const { id } = await insertLeadToSupabase(validation.data, 'chatbot_form');
    return res.status(201).json({ ok: true, id });
  } catch (err) {
    console.error('[lead] Supabase error:', err instanceof Error ? err.message : 'unknown');
    return res.status(502).json({
      error: 'Could not save your contact details right now. Please email shaileshkrrish@gmail.com directly.',
    });
  }
}
