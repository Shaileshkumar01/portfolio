export const MAX_CHAT_MESSAGE_LENGTH = 500;
export const MAX_CHAT_HISTORY = 12;
export const MAX_LEAD_NAME_LENGTH = 100;
export const MAX_LEAD_EMAIL_LENGTH = 254;
export const MAX_COMPANY_LENGTH = 120;
export const MIN_TOPIC_LENGTH = 3;
export const MAX_TOPIC_LENGTH = 1000;
export const MAX_SUMMARY_LENGTH = 2000;

export interface LeadInput {
  name: string;
  email: string;
  company?: string;
  topic: string;
  conversationSummary?: string;
  botcheck?: string;
}

export interface SanitizedLeadData {
  name: string;
  email: string;
  company: string;
  topic: string;
  conversationSummary: string;
}

export type LeadValidationResult =
  | { ok: true; data: SanitizedLeadData }
  | { ok: false; isBot: boolean; error: string };

export interface ChatTurn {
  role: 'user' | 'assistant';
  content: string;
}

export type ChatValidationResult =
  | { ok: true; messages: ChatTurn[] }
  | { ok: false; error: string };

const EMAIL_PATTERN =
  /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9-]+(?:\.[a-zA-Z0-9-]+)+$/;

function stripControlChars(value: string): string {
  return value.replace(/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/g, '');
}

function stripHeaderBreaks(value: string): string {
  return value.replace(/[\r\n\x00-\x1F\x7F]/g, '');
}

export function validateLeadPayload(input: LeadInput): LeadValidationResult {
  if (typeof input.botcheck === 'string' && input.botcheck.trim().length > 0) {
    return { ok: false, isBot: true, error: 'Submission blocked.' };
  }

  const rawName = typeof input.name === 'string' ? input.name : '';
  const rawEmail = typeof input.email === 'string' ? input.email : '';
  const rawCompany = typeof input.company === 'string' ? input.company : '';
  const rawTopic = typeof input.topic === 'string' ? input.topic : '';
  const rawSummary =
    typeof input.conversationSummary === 'string' ? input.conversationSummary : '';

  if (/[\r\n]/.test(rawName) || /[\r\n]/.test(rawEmail) || /[\r\n]/.test(rawCompany)) {
    return {
      ok: false,
      isBot: false,
      error: 'Name, email, and company cannot contain line breaks.',
    };
  }

  const name = stripHeaderBreaks(rawName).trim();
  const email = stripHeaderBreaks(rawEmail).trim();
  const company = stripHeaderBreaks(rawCompany).trim();
  const topic = stripControlChars(rawTopic).trim();
  const conversationSummary = stripControlChars(rawSummary)
    .trim()
    .slice(0, MAX_SUMMARY_LENGTH);

  if (name.length < 2) {
    return { ok: false, isBot: false, error: 'Please provide your name (at least 2 characters).' };
  }
  if (name.length > MAX_LEAD_NAME_LENGTH) {
    return {
      ok: false,
      isBot: false,
      error: `Name must be ${MAX_LEAD_NAME_LENGTH} characters or fewer.`,
    };
  }

  if (email.length === 0 || email.length > MAX_LEAD_EMAIL_LENGTH || !EMAIL_PATTERN.test(email)) {
    return { ok: false, isBot: false, error: 'Please provide a valid email address.' };
  }

  if (company.length > MAX_COMPANY_LENGTH) {
    return {
      ok: false,
      isBot: false,
      error: `Company must be ${MAX_COMPANY_LENGTH} characters or fewer.`,
    };
  }

  if (topic.length < MIN_TOPIC_LENGTH) {
    return {
      ok: false,
      isBot: false,
      error: 'Please share a brief note on what you would like to discuss.',
    };
  }
  if (topic.length > MAX_TOPIC_LENGTH) {
    return {
      ok: false,
      isBot: false,
      error: `Topic must be ${MAX_TOPIC_LENGTH} characters or fewer.`,
    };
  }

  return {
    ok: true,
    data: { name, email, company, topic, conversationSummary },
  };
}

export function validateChatMessages(rawMessages: unknown): ChatValidationResult {
  if (!Array.isArray(rawMessages) || rawMessages.length === 0) {
    return { ok: false, error: 'Conversation cannot be empty.' };
  }

  const cleaned: ChatTurn[] = [];
  for (const item of rawMessages) {
    if (!item || typeof item !== 'object') {
      return { ok: false, error: 'Invalid message format.' };
    }
    const rec = item as { role?: unknown; content?: unknown };
    if (rec.role !== 'user' && rec.role !== 'assistant') {
      return { ok: false, error: 'Invalid message role.' };
    }
    if (typeof rec.content !== 'string') {
      return { ok: false, error: 'Message content must be text.' };
    }

    const normalized = stripControlChars(rec.content).trim();
    if (normalized.length === 0) continue;

    if (rec.role === 'user' && normalized.length > MAX_CHAT_MESSAGE_LENGTH) {
      return {
        ok: false,
        error: `Messages must be ${MAX_CHAT_MESSAGE_LENGTH} characters or fewer.`,
      };
    }

    cleaned.push({
      role: rec.role,
      content: normalized.slice(0, MAX_CHAT_MESSAGE_LENGTH * 2),
    });
  }

  if (cleaned.length === 0) {
    return { ok: false, error: 'Please enter a message.' };
  }

  const capped = cleaned.slice(-MAX_CHAT_HISTORY);
  if (capped[capped.length - 1]?.role !== 'user') {
    return { ok: false, error: 'Last message in conversation must come from the visitor.' };
  }

  return { ok: true, messages: capped };
}
