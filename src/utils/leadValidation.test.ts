import test from 'node:test';
import assert from 'node:assert/strict';
import {
  MAX_CHAT_HISTORY,
  MAX_CHAT_MESSAGE_LENGTH,
  MAX_TOPIC_LENGTH,
  validateChatMessages,
  validateLeadPayload,
} from './leadValidation.ts';

test('accepts valid lead payload and trims fields', () => {
  const res = validateLeadPayload({
    name: '  Priya Sharma  ',
    email: '  priya@acme.ai ',
    company: '  Acme AI  ',
    topic: '  Discussing an Edge AI internship / role. ',
    conversationSummary: '  Asked about Vani latency benchmarks.  ',
    botcheck: '',
  });

  assert.equal(res.ok, true);
  if (res.ok) {
    assert.deepEqual(res.data, {
      name: 'Priya Sharma',
      email: 'priya@acme.ai',
      company: 'Acme AI',
      topic: 'Discussing an Edge AI internship / role.',
      conversationSummary: 'Asked about Vani latency benchmarks.',
    });
  }
});

test('rejects lead submission when honeypot botcheck is filled', () => {
  const res = validateLeadPayload({
    name: 'Bot',
    email: 'bot@spam.example',
    topic: 'Automated spam inquiry',
    botcheck: 'http://spam.example',
  });

  assert.deepEqual(res, {
    ok: false,
    isBot: true,
    error: 'Submission blocked.',
  });
});

test('rejects CRLF header injection in name, email, or company', () => {
  const badEmail = validateLeadPayload({
    name: 'Tester',
    email: 'a@b.com\r\nBcc:evil@x.com',
    topic: 'Follow up request',
  });
  assert.equal(badEmail.ok, false);

  const badCompany = validateLeadPayload({
    name: 'Tester',
    email: 'a@b.com',
    company: 'Corp\nInjected',
    topic: 'Follow up request',
  });
  assert.equal(badCompany.ok, false);
});

test('rejects malformed emails, short topic, and oversized topic', () => {
  assert.equal(
    validateLeadPayload({ name: 'Ada', email: 'not-valid', topic: 'Hiring inquiry' }).ok,
    false
  );
  assert.equal(
    validateLeadPayload({ name: 'Ada', email: 'ada@org.io', topic: 'Hi' }).ok,
    false
  );
  assert.equal(
    validateLeadPayload({
      name: 'Ada',
      email: 'ada@org.io',
      topic: 'T'.repeat(MAX_TOPIC_LENGTH + 1),
    }).ok,
    false
  );
});

test('validates chat history: caps to 12 turns and strips control chars', () => {
  const turns = Array.from({ length: 16 }, (_, idx) => ({
    role: idx % 2 === 0 ? ('assistant' as const) : ('user' as const),
    content: `Turn ${idx}\x00\x07`,
  }));

  const res = validateChatMessages(turns);
  assert.equal(res.ok, true);
  if (res.ok) {
    assert.equal(res.messages.length, MAX_CHAT_HISTORY);
    assert.equal(res.messages[res.messages.length - 1].role, 'user');
    assert.equal(res.messages[res.messages.length - 1].content, 'Turn 15');
  }
});

test('rejects oversized user message and non-user trailing turn', () => {
  const tooLong = validateChatMessages([
    { role: 'user', content: 'x'.repeat(MAX_CHAT_MESSAGE_LENGTH + 1) },
  ]);
  assert.equal(tooLong.ok, false);

  const trailingAssistant = validateChatMessages([
    { role: 'user', content: 'Hello' },
    { role: 'assistant', content: 'Hi!' },
  ]);
  assert.equal(trailingAssistant.ok, false);
});
