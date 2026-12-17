import type { ServerResponse } from 'node:http';
import {
  SYSTEM_INSTRUCTION,
  attachResponseHelpers,
  checkRateLimit,
  getClientIp,
  insertLeadToSupabase,
  isSupabaseConfigured,
  readJsonBody,
  validateChatMessages,
  validateLeadPayload,
  type ApiRequest,
} from './_shared.js';

const GEMINI_MODELS = [
  'gemini-flash-latest',
  'gemini-2.5-flash',
  'gemini-2.5-flash-lite',
  'gemini-3-flash-preview',
] as const;

let cachedWorkingModel: string | null = null;

const SAVE_VISITOR_LEAD_DECLARATION = {
  name: 'save_visitor_lead',
  description:
    'Saves a visitor contact and follow-up request to Shailesh Kumar’s Supabase database once they provide their name, valid email address, and topic/reason for follow-up.',
  parameters: {
    type: 'OBJECT',
    properties: {
      name: {
        type: 'STRING',
        description: "Visitor's full name.",
      },
      email: {
        type: 'STRING',
        description: "Visitor's valid email address.",
      },
      company: {
        type: 'STRING',
        description: "Visitor's company or organization (empty string if not provided).",
      },
      topic: {
        type: 'STRING',
        description: 'Why they want Shailesh to follow up (role, project, collaboration, etc.).',
      },
      conversationSummary: {
        type: 'STRING',
        description: 'Brief 1-2 sentence summary of what the visitor asked in chat.',
      },
    },
    required: ['name', 'email', 'topic'],
  },
};

interface GeminiPart {
  text?: string;
  thought?: boolean;
  thoughtSignature?: string;
  functionCall?: {
    name?: string;
    args?: Record<string, unknown>;
  };
  functionResponse?: {
    name: string;
    response: Record<string, unknown>;
  };
  [key: string]: unknown;
}

interface GeminiContent {
  role: 'user' | 'model';
  parts: GeminiPart[];
}

interface GeminiApiResponse {
  candidates?: Array<{
    content?: GeminiContent;
  }>;
  error?: { message?: string };
}

const NON_TEXT_MODEL_RE =
  /(tts|audio|image|imagen|veo|embedding|aqa|bison|gecko|robotics|computer-use|live)/i;

function scoreTextModel(id: string): number {
  const lower = id.toLowerCase();
  const isPreview = /(preview|exp)/i.test(lower);
  const verMatch = lower.match(/gemini-(\d+(?:\.\d+)?)/);
  const version = verMatch ? Number.parseFloat(verMatch[1]) : 0;

  if (lower === 'gemini-flash-latest') return 10_000;
  if (lower.includes('flash') && !isPreview) return 5_000 + version * 100;
  if (lower.includes('flash')) return 3_000 + version * 100;
  if (!isPreview) return 1_500 + version * 100;
  return 500 + version * 100;
}

async function discoverTextModels(apiKey: string): Promise<string[]> {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 8_000);

  try {
    const response = await fetch('https://generativelanguage.googleapis.com/v1beta/models', {
      headers: { 'x-goog-api-key': apiKey },
      signal: controller.signal,
    });
    if (!response.ok) return [];

    const data = (await response.json()) as {
      models?: Array<{ name?: string; supportedGenerationMethods?: string[] }>;
    };

    const candidates = (data.models ?? [])
      .filter(
        (m): m is { name: string; supportedGenerationMethods: string[] } =>
          typeof m.name === 'string' &&
          m.name.includes('gemini') &&
          !NON_TEXT_MODEL_RE.test(m.name) &&
          Array.isArray(m.supportedGenerationMethods) &&
          m.supportedGenerationMethods.includes('generateContent')
      )
      .map((m) => m.name.replace(/^models\//, ''));

    const unique = Array.from(new Set(candidates));
    unique.sort((a, b) => scoreTextModel(b) - scoreTextModel(a));
    return unique.slice(0, 6);
  } catch {
    return [];
  } finally {
    clearTimeout(timeoutId);
  }
}

async function invokeGeminiModel(
  apiKey: string,
  model: string,
  contents: GeminiContent[]
): Promise<{ ok: true; data: GeminiApiResponse } | { ok: false; retryable: boolean; error: string }> {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 15_000);

  try {
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-goog-api-key': apiKey,
        },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: SYSTEM_INSTRUCTION }] },
          contents,
          tools: [{ functionDeclarations: [SAVE_VISITOR_LEAD_DECLARATION] }],
          generationConfig: {
            temperature: 0.25,
            maxOutputTokens: 600,
          },
        }),
        signal: controller.signal,
      }
    );

    const data = (await response.json()) as GeminiApiResponse;
    if (response.ok) {
      return { ok: true, data };
    }

    const errMsg = `${model} HTTP ${response.status}: ${data.error?.message || 'unknown'}`;
    const retryable =
      response.status === 400 ||
      response.status === 404 ||
      response.status === 429 ||
      response.status >= 500;
    return { ok: false, retryable, error: errMsg };
  } catch (err) {
    if (err instanceof Error && err.name === 'AbortError') {
      return { ok: false, retryable: true, error: `${model} timed out` };
    }
    return {
      ok: false,
      retryable: true,
      error: err instanceof Error ? err.message : `${model} request failed`,
    };
  } finally {
    clearTimeout(timeoutId);
  }
}

async function callGemini(apiKey: string, contents: GeminiContent[]): Promise<GeminiApiResponse> {
  let lastError = 'Gemini request failed';

  const candidates = cachedWorkingModel
    ? [cachedWorkingModel, ...GEMINI_MODELS.filter((m) => m !== cachedWorkingModel)]
    : [...GEMINI_MODELS];

  for (const model of candidates) {
    const attempt = await invokeGeminiModel(apiKey, model, contents);
    if (attempt.ok) {
      cachedWorkingModel = model;
      return attempt.data;
    }

    lastError = attempt.error;
    if (!attempt.retryable) throw new Error(lastError);
  }

  const discovered = await discoverTextModels(apiKey);
  for (const model of discovered) {
    if (candidates.includes(model)) continue;
    const attempt = await invokeGeminiModel(apiKey, model, contents);
    if (attempt.ok) {
      cachedWorkingModel = model;
      return attempt.data;
    }

    lastError = attempt.error;
    if (!attempt.retryable) throw new Error(lastError);
  }

  throw new Error(lastError);
}

export default async function handler(req: ApiRequest, rawRes: ServerResponse) {
  const res = attachResponseHelpers(rawRes);
  res.setHeader('Cache-Control', 'no-store');

  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Method not allowed.' });
  }

  const ip = getClientIp(req);
  if (!checkRateLimit(`chat:${ip}`, 18, 5 * 60 * 1000)) {
    return res.status(429).json({
      error: 'Too many messages sent. Please pause for a minute before sending another.',
    });
  }

  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    return res.status(503).json({
      error: 'AI assistant is not configured yet.',
    });
  }

  let body: unknown;
  try {
    body = await readJsonBody(req);
  } catch (err) {
    const code = err instanceof Error && err.message === 'PAYLOAD_TOO_LARGE' ? 413 : 400;
    return res.status(code).json({ error: 'Invalid request payload.' });
  }

  const rawMessages =
    body && typeof body === 'object' ? (body as { messages?: unknown }).messages : undefined;
  const validation = validateChatMessages(rawMessages);
  if (!validation.ok) {
    return res.status(400).json({ error: validation.error });
  }

  const contents: GeminiContent[] = validation.messages.map((turn) => ({
    role: turn.role === 'assistant' ? 'model' : 'user',
    parts: [{ text: turn.content }],
  }));

  try {
    const firstTurn = await callGemini(apiKey, contents);
    const candidateContent = firstTurn.candidates?.[0]?.content;
    const parts = candidateContent?.parts ?? [];
    const fnCallPart = parts.find((p) => p.functionCall?.name === 'save_visitor_lead');

    if (!fnCallPart?.functionCall) {
      const reply = parts
        .filter((p) => !p.thought)
        .map((p) => p.text ?? '')
        .join('')
        .trim();
      return res.status(200).json({
        reply:
          reply ||
          "I'm Shailesh's portfolio assistant—feel free to ask about his projects, internships, or leave your contact details for a follow-up.",
        leadSaved: false,
      });
    }

    // Handle save_visitor_lead tool call
    const args = fnCallPart.functionCall.args ?? {};
    const fallbackSummary = validation.messages
      .filter((m) => m.role === 'user')
      .slice(-3)
      .map((m) => m.content)
      .join(' | ')
      .slice(0, 800);

    const leadCheck = validateLeadPayload({
      name: typeof args.name === 'string' ? args.name : '',
      email: typeof args.email === 'string' ? args.email : '',
      company: typeof args.company === 'string' ? args.company : '',
      topic: typeof args.topic === 'string' ? args.topic : '',
      conversationSummary:
        typeof args.conversationSummary === 'string' && args.conversationSummary.trim().length > 0
          ? args.conversationSummary
          : fallbackSummary,
    });

    let toolOutcome: Record<string, unknown>;
    let leadSaved = false;

    if (!leadCheck.ok) {
      toolOutcome = { saved: false, error: leadCheck.error };
    } else if (!isSupabaseConfigured()) {
      toolOutcome = {
        saved: false,
        error: 'Lead database is not configured yet. Ask them to email shaileshkrrish@gmail.com directly.',
      };
    } else {
      try {
        const { id } = await insertLeadToSupabase(leadCheck.data, 'chatbot');
        leadSaved = true;
        toolOutcome = { saved: true, id };
      } catch (err) {
        console.error(
          '[chat] Supabase insert error:',
          err instanceof Error ? err.message : 'unknown'
        );
        toolOutcome = {
          saved: false,
          error: 'Database write failed temporarily. Suggest emailing shaileshkrrish@gmail.com directly.',
        };
      }
    }

    const modelParts =
      candidateContent?.parts && candidateContent.parts.length > 0
        ? candidateContent.parts
        : [{ functionCall: fnCallPart.functionCall }];

    const followUpContents: GeminiContent[] = [
      ...contents,
      {
        role: 'model',
        parts: modelParts,
      },
      {
        role: 'user',
        parts: [
          {
            functionResponse: {
              name: 'save_visitor_lead',
              response: toolOutcome,
            },
          },
        ],
      },
    ];

    let reply = '';
    try {
      const secondTurn = await callGemini(apiKey, followUpContents);
      const secondParts = secondTurn.candidates?.[0]?.content?.parts ?? [];
      reply = secondParts
        .filter((p) => !p.thought)
        .map((p) => p.text ?? '')
        .join('')
        .trim();
    } catch (err) {
      console.warn(
        '[chat] Follow-up turn fallback:',
        err instanceof Error ? err.message : 'unknown'
      );
    }

    const fallbackReply = leadSaved && leadCheck.ok
      ? `Got it, ${leadCheck.data.name} — I've saved your details (${leadCheck.data.email}) so Shailesh can follow up with you soon.`
      : !leadCheck.ok
        ? leadCheck.error
        : "I couldn't save your details right now — please email shaileshkrrish@gmail.com directly or use the Leave Info button above.";

    return res.status(200).json({
      reply: reply || fallbackReply,
      leadSaved,
    });
  } catch (err) {
    console.error('[chat] Gemini upstream error:', err instanceof Error ? err.message : 'unknown');
    return res.status(502).json({
      error: 'The assistant is temporarily unavailable. Please email shaileshkrrish@gmail.com directly.',
    });
  }
}
