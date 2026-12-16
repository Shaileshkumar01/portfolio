export const MAX_NAME_LENGTH = 100;
export const MAX_EMAIL_LENGTH = 254;
export const MIN_MESSAGE_LENGTH = 10;
export const MAX_MESSAGE_LENGTH = 2000;

export interface ContactInput {
  name: string;
  email: string;
  message: string;
  botcheck?: string;
}

export interface SanitizedContactData {
  name: string;
  email: string;
  message: string;
}

export type ContactValidationResult =
  | { ok: true; data: SanitizedContactData }
  | { ok: false; isBot: boolean; error: string };

const EMAIL_PATTERN =
  /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9-]+(?:\.[a-zA-Z0-9-]+)+$/;

/** Removes ASCII control characters while preserving standard tabs and newlines. */
export function stripControlChars(value: string): string {
  return value.replace(/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/g, '');
}

/** Strips CR, LF, and all ASCII control characters from single-line header fields. */
export function stripHeaderBreaks(value: string): string {
  return value.replace(/[\r\n\x00-\x1F\x7F]/g, '');
}

export function validateContactPayload(input: ContactInput): ContactValidationResult {
  if (input.botcheck && input.botcheck.trim().length > 0) {
    return { ok: false, isBot: true, error: 'Submission blocked.' };
  }

  const rawName = input.name ?? '';
  const rawEmail = input.email ?? '';
  const rawMessage = input.message ?? '';

  if (/[\r\n]/.test(rawName) || /[\r\n]/.test(rawEmail)) {
    return {
      ok: false,
      isBot: false,
      error: 'Name and email cannot contain line breaks.',
    };
  }

  const name = stripHeaderBreaks(rawName).trim();
  const email = stripHeaderBreaks(rawEmail).trim();
  const message = stripControlChars(rawMessage).trim();

  if (name.length < 2) {
    return { ok: false, isBot: false, error: 'Please enter your name (at least 2 characters).' };
  }
  if (name.length > MAX_NAME_LENGTH) {
    return {
      ok: false,
      isBot: false,
      error: `Name must be ${MAX_NAME_LENGTH} characters or fewer.`,
    };
  }

  if (email.length === 0 || email.length > MAX_EMAIL_LENGTH || !EMAIL_PATTERN.test(email)) {
    return { ok: false, isBot: false, error: 'Please enter a valid email address.' };
  }

  if (message.length < MIN_MESSAGE_LENGTH) {
    return {
      ok: false,
      isBot: false,
      error: `Please enter a message of at least ${MIN_MESSAGE_LENGTH} characters.`,
    };
  }
  if (message.length > MAX_MESSAGE_LENGTH) {
    return {
      ok: false,
      isBot: false,
      error: `Message must be ${MAX_MESSAGE_LENGTH} characters or fewer.`,
    };
  }

  return { ok: true, data: { name, email, message } };
}

export function buildSafeMailtoUrl(to: string, data: SanitizedContactData): string {
  const safeTo = stripHeaderBreaks(to).trim();
  const safeName = stripHeaderBreaks(data.name).trim();
  const safeEmail = stripHeaderBreaks(data.email).trim();
  const safeMessage = stripControlChars(data.message).trim();

  const subject = encodeURIComponent(`[Portfolio Inquiry] ${safeName}`);
  const body = encodeURIComponent(
    `Name: ${safeName}\nReply-To: ${safeEmail}\n\n${safeMessage}`
  );

  return `mailto:${safeTo}?subject=${subject}&body=${body}`;
}
