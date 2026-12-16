import test from 'node:test';
import assert from 'node:assert/strict';
import {
  MAX_MESSAGE_LENGTH,
  MAX_NAME_LENGTH,
  buildSafeMailtoUrl,
  stripControlChars,
  stripHeaderBreaks,
  validateContactPayload,
} from './contactValidation.ts';

test('accepts and trims a valid contact submission', () => {
  const result = validateContactPayload({
    name: '  Ada Lovelace  ',
    email: '  ada@analytical.org ',
    message: '  Interested in discussing edge AI inference pipelines.  ',
    botcheck: '',
  });

  assert.equal(result.ok, true);
  if (result.ok) {
    assert.deepEqual(result.data, {
      name: 'Ada Lovelace',
      email: 'ada@analytical.org',
      message: 'Interested in discussing edge AI inference pipelines.',
    });
  }
});

test('rejects submission when honeypot botcheck field is populated', () => {
  const result = validateContactPayload({
    name: 'Bot User',
    email: 'bot@spam.example',
    message: 'Legitimate looking spam payload message.',
    botcheck: 'http://spam.example',
  });

  assert.deepEqual(result, {
    ok: false,
    isBot: true,
    error: 'Submission blocked.',
  });
});

test('rejects CRLF header injection in email and name', () => {
  const emailInjection = validateContactPayload({
    name: 'Attacker',
    email: 'user@test.com\r\nBcc:evil@x.com',
    message: 'Hello, checking CRLF rejection on email.',
  });
  assert.equal(emailInjection.ok, false);

  const nameInjection = validateContactPayload({
    name: 'Attacker\nCc:evil@x.com',
    email: 'user@test.com',
    message: 'Hello, checking CRLF rejection on name.',
  });
  assert.equal(nameInjection.ok, false);
});

test('strips null bytes and control characters safely', () => {
  assert.equal(stripControlChars('Hello\x00\x07\nWorld\x1F!'), 'Hello\nWorld!');
  assert.equal(stripHeaderBreaks('Line1\r\nLine2\x00'), 'Line1Line2');

  const result = validateContactPayload({
    name: 'Sha\x00ilesh',
    email: 'user@example.com',
    message: 'Testing null byte\x00 removal inside body text.',
  });
  assert.equal(result.ok, true);
  if (result.ok) {
    assert.equal(result.data.name, 'Shailesh');
    assert.equal(result.data.message, 'Testing null byte removal inside body text.');
  }
});

test('rejects oversized name and message payloads', () => {
  const longName = validateContactPayload({
    name: 'A'.repeat(MAX_NAME_LENGTH + 1),
    email: 'user@example.com',
    message: 'Valid length message body here.',
  });
  assert.equal(longName.ok, false);

  const longMessage = validateContactPayload({
    name: 'Valid Name',
    email: 'user@example.com',
    message: 'B'.repeat(MAX_MESSAGE_LENGTH + 1),
  });
  assert.equal(longMessage.ok, false);
});

test('rejects too-short messages and malformed email addresses', () => {
  const shortMsg = validateContactPayload({
    name: 'Valid Name',
    email: 'user@example.com',
    message: 'Hi',
  });
  assert.equal(shortMsg.ok, false);

  for (const badEmail of ['not-an-email', 'a@b', 'a b@example.com', 'test@.com']) {
    const res = validateContactPayload({
      name: 'Valid Name',
      email: badEmail,
      message: 'Valid message with enough length.',
    });
    assert.equal(res.ok, false, `Expected ${badEmail} to fail`);
  }
});

test('encodes XSS-like text safely as plain text in mailto URL', () => {
  const xssMessage = '<script>alert("xss")</script> & <img src=x onerror=alert(1)>';
  const result = validateContactPayload({
    name: 'Security Tester',
    email: 'sec@example.com',
    message: xssMessage,
  });

  assert.equal(result.ok, true);
  if (result.ok) {
    const mailto = buildSafeMailtoUrl('shaileshkrrish@gmail.com', result.data);
    assert.ok(mailto.startsWith('mailto:shaileshkrrish@gmail.com?subject='));
    assert.equal(mailto.includes('<script>'), false);
    assert.equal(mailto.includes('\n'), false);
    assert.equal(mailto.includes('\r'), false);
  }
});
