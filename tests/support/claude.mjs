// A stand-in for Google's sign-in and for Keystone's server, which asks Claude for this site (api/lib/Claude.php). The
// stack starts it, so neither real one is reached and no test needs a key. It answers by what it is asked, the same each
// time, so tests running side by side don't disturb each other:
//   a chat message      "Claude read: <the message>"; one with PERSON in it asks for a team member
//   a job application   a score of 91 and the summary below
//   anything with AWAY  Keystone's refusal, as when the month's limit is used up
import { generateKeyPairSync, randomUUID } from 'node:crypto';
import { createServer } from 'node:http';
import { PORTS } from './env.mjs';

const HOME = `http://127.0.0.1:${PORTS.claude}`;
const TOKEN = randomUUID();
export const SUMMARY = 'Claude finds the application a close match for the opening.';

/** What the PHP server with the AI on is given: a made-up service account, and the stand-in's address. */
export function aiEnv() {
  const { privateKey } = generateKeyPairSync('rsa', { modulusLength: 2048 });
  const account = { client_email: 'site@apg.test', private_key: privateKey.export({ type: 'pkcs8', format: 'pem' }), token_uri: `${HOME}/token` };
  return { GOOGLE_SA_KEY_B64: Buffer.from(JSON.stringify(account)).toString('base64'), CLAUDE_URL: `${HOME}/claudeForSystems`, CLAUDE_MODEL: '', ATS_USE_AI: '1' };
}

const textOf = (content) => (Array.isArray(content) ? content.map((part) => part.text ?? '').join('\n') : content);

function answerTo(body) {
  const asked = textOf(body.messages.at(-1).content);
  if (asked.includes('AWAY')) return null;
  if (body.output_config.format.schema.properties.score) {
    return { score: 91, summary: SUMMARY, strengths: ['Social media content'], gaps: ['No listing experience'], recommendation: 'shortlist' };
  }
  return { reply: `Claude read: ${asked}`, needs_human: asked.includes('PERSON'), reason: 'Asked for a person', business: 'corporate' };
}

export async function startClaude() {
  const server = createServer(async (req, res) => {
    let raw = '';
    for await (const chunk of req) raw += chunk;
    const send = (status, body) => res.writeHead(status, { 'Content-Type': 'application/json' }).end(JSON.stringify(body));
    if (req.url === '/token') return send(200, { id_token: TOKEN });
    // Keystone answers a system that is signed in, at this one address.
    if (req.url !== '/claudeForSystems/v1/messages') return send(404, { type: 'error' });
    if (req.headers.authorization !== `Bearer ${TOKEN}`) return send(401, { type: 'error' });
    const answer = answerTo(JSON.parse(raw));
    if (!answer) return send(403, { type: 'error', error: { type: 'permission_error', message: 'The website has used this month\'s $20 of Claude in Keystone.' } });
    return send(200, { stop_reason: 'end_turn', content: [{ type: 'text', text: JSON.stringify(answer) }] });
  });
  await new Promise((resolve, reject) => server.once('error', reject).listen(PORTS.claude, '127.0.0.1', resolve));
  return { close: () => { server.close(); server.closeAllConnections(); } };
}
