import { after, before, beforeEach, describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { generateKeyPairSync, verify } from 'node:crypto';
import { createServer } from 'node:http';
import { once } from 'node:events';
import { fileURLToPath } from 'node:url';

// api/lib/Claude.php against a stand-in for Google's sign-in and Keystone's server on this machine; neither real one is reached.
const library = fileURLToPath(new URL('../../api/lib/Claude.php', import.meta.url));
const { publicKey, privateKey } = generateKeyPairSync('rsa', { modulusLength: 2048 });
const SCHEMA = `['type' => 'OBJECT', 'properties' => ['score' => ['type' => 'INTEGER'], 'tags' => ['type' => 'ARRAY', 'items' => ['type' => 'STRING']]], 'required' => ['score']]`;
const answered = (text, stop_reason = 'end_turn') => ({ status: 200, body: { stop_reason, content: [{ type: 'thinking', thinking: '' }, { type: 'text', text }] } });

let server;
let home;
let answer;
let asked;
let assertion;

before(async () => {
  server = createServer(async (req, res) => {
    let body = '';
    for await (const chunk of req) body += chunk;
    if (req.url === '/token') {
      assertion = new URLSearchParams(body).get('assertion');
      res.end(JSON.stringify({ id_token: 'made-up-token' }));
      return;
    }
    asked.push({ url: req.url, authorization: req.headers.authorization, body: JSON.parse(body) });
    res.statusCode = answer.status;
    res.end(JSON.stringify(answer.body));
  }).listen(0, '127.0.0.1');
  await once(server, 'listening');
  home = `http://127.0.0.1:${server.address().port}`;
});
after(() => server.close());
beforeEach(() => { asked = []; answer = answered('Hello'); });

async function php(code, env = {}) {
  const account = { client_email: 'site@apg.test', private_key: privateKey.export({ type: 'pkcs8', format: 'pem' }), token_uri: `${home}/token` };
  const run = spawn('php', ['-d', 'display_errors=stderr'], {
    env: { ...process.env, CLAUDE_MODEL: '', GEMINI_API_KEY: '', CLAUDE_URL: `${home}/claudeForSystems`, GOOGLE_SA_KEY_B64: Buffer.from(JSON.stringify(account)).toString('base64'), ...env },
  });
  let out = '';
  run.stdout.on('data', (chunk) => { out += chunk; });
  run.stdin.end(`<?php require ${JSON.stringify(library)}; echo json_encode(${code});`);
  await once(run, 'close');
  return JSON.parse(out);
}

describe('Claude through Keystone (api/lib/Claude.php)', () => {
  it('signs in as the service account, for Keystone\'s address alone', async () => {
    assert.equal(await php(`aiGenerate('Be kind.', [['text' => 'Hi']])`), 'Hello');
    const [head, claims, signature] = assertion.split('.');
    const told = JSON.parse(Buffer.from(claims, 'base64url'));
    assert.equal(told.iss, 'site@apg.test');
    assert.equal(told.target_audience, `${home}/claudeForSystems`);
    assert.equal(told.scope, undefined);
    assert.ok(verify('RSA-SHA256', `${head}.${claims}`, publicKey, Buffer.from(signature, 'base64url')));
    assert.equal(asked[0].url, '/claudeForSystems/v1/messages');
    assert.equal(asked[0].authorization, 'Bearer made-up-token');
  });

  it('sends the conversation, the resume and the schema as Claude takes them, and only what Keystone passes on', async () => {
    answer = answered('{"score":80}');
    const parts = `[['text' => 'RESUME'], ['inline_data' => ['mime_type' => 'application/pdf', 'data' => 'JVBERg==']]]`;
    const history = `[['role' => 'user', 'text' => 'one'], ['role' => 'model', 'text' => 'two']]`;
    assert.deepEqual(await php(`aiGenerate('Score it.', ${parts}, ${SCHEMA}, ${history})`), { score: 80 });
    assert.deepEqual(asked[0].body, {
      model: 'claude-haiku-5-5',
      max_tokens: 4096,
      system: 'Score it.',
      messages: [
        { role: 'user', content: 'one' },
        { role: 'assistant', content: 'two' },
        { role: 'user', content: [
          { type: 'text', text: 'RESUME' },
          { type: 'document', source: { type: 'base64', media_type: 'application/pdf', data: 'JVBERg==' } },
        ] },
      ],
      output_config: { effort: 'low', format: { type: 'json_schema', schema: {
        type: 'object',
        properties: { score: { type: 'integer' }, tags: { type: 'array', items: { type: 'string' } } },
        required: ['score'],
        additionalProperties: false,
      } } },
    });
  });

  it('gives no answer, so the site falls back, when Keystone refuses or Claude stops early', async () => {
    for (const bad of [
      { status: 401, body: { type: 'error' } },
      { status: 403, body: { type: 'error' } },
      answered('I', 'refusal'),
      answered('{"score":', 'max_tokens'),
    ]) {
      answer = bad;
      assert.equal(await php(`aiGenerate('Score it.', [['text' => 'Hi']], ${SCHEMA})`), null);
    }
  });

  it('is off without the service account, and asks nobody', async () => {
    assert.deepEqual(await php(`[aiEnabled(), aiGenerate('Hi', [['text' => 'Hi']])]`, { GOOGLE_SA_KEY_B64: '' }), [false, null]);
    assert.equal(asked.length, 0);
  });
});
