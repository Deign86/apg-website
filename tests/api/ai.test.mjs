// What the site does with Claude's answers, asked through Keystone's server: the chatbot (api/chat/message.php) and the
// screening of a job application (api/lib/Ats.php), on the PHP server with the AI on and the stand-in for Keystone
// (tests/support/claude.mjs). That the AI off still answers is chat.test.mjs and ats-pipeline.test.mjs.
import { after, before, describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { API_AI } from '../support/env.mjs';
import { SUMMARY } from '../support/claude.mjs';
import { Client, as, formStartedAt, multipart, qaEmail, uid, uidName, PDF_BYTES } from '../support/http.mjs';

const web = new Client(API_AI);
let sa;
before(async () => { sa = await as('superadmin'); });

describe('the chatbot with Claude', () => {
  async function say(message) {
    const { session } = (await web.post('/api/chat/start.php', { json: { enterprise_slug: 'corporate', visitor_name: 'QA Visitor' } })).data;
    const res = await web.post('/api/chat/message.php', { json: { session_token: session.session_token, message } });
    assert.equal(res.status, 200, res.text);
    return res.data;
  }

  it('answers a visitor in Claude\'s words', async () => {
    const told = await say('Do you have a warehouse in Pasig?');
    assert.equal(told.reply, 'Claude read: Do you have a warehouse in Pasig?');
    assert.equal(told.handoff, false);
  });

  it('calls a team member when Claude says one is needed', async () => {
    assert.equal((await say('PERSON please')).handoff, true);
  });

  it('answers from the FAQ when Keystone refuses, and never shows the refusal', async () => {
    const { reply } = await say('AWAY: what virtual office packages do you offer?');
    assert.match(reply, /₱/);
    assert.doesNotMatch(reply, /Claude|Keystone|limit/);
  });
});

describe('a job application with Claude', () => {
  let job;
  const applicants = [];
  before(async () => {
    const res = await sa.post('/api/admin/careers.php', { json: {
      title: `QA Role ${uid()}`, enterprise_slug: 'realty', location: 'Pasig', type: 'Internship', tag: 'Marketing',
      description: 'Social media content and listing copywriting.', requirements: ['Marketing student'],
    } });
    assert.equal(res.status, 201, res.text);
    job = res.data;
  });
  after(async () => {
    for (const id of applicants) await sa.delete(`/api/admin/applicants.php?id=${id}`);
    await sa.delete(`/api/admin/careers.php?id=${job.id}`);
  });

  async function screened(coverLetter) {
    const res = await web.post('/api/applicants.php', { form: multipart({
      fullName: uidName('QA Applicant'), email: qaEmail('ai'), phone: '0917 555 0101', jobTitle: 'QA Role', jobId: String(job.id),
      enterprise: 'realty', website: '', form_started_at: formStartedAt(), coverLetter,
    }, { resume: { name: 'cv.pdf', type: 'application/pdf', data: PDF_BYTES } }) });
    assert.equal(res.status, 200, res.text);
    applicants.push(res.data.applicant_id);
    return (await sa.get(`/api/admin/applicants.php?id=${res.data.applicant_id}`)).data.data;
  }

  it('is scored by Claude, with its reasons for HR', async () => {
    const row = await screened('Marketing student with social media content experience.');
    assert.equal(Number(row.ats_score), 91);
    assert.equal(row.ats_details.method, 'ai');
    assert.equal(row.ats_details.summary, SUMMARY);
    assert.deepEqual(row.ats_details.gaps, ['No listing experience']);
  });

  it('is still scored, by its keywords, when Keystone refuses', async () => {
    const row = await screened('AWAY. Marketing student with social media content experience.');
    assert.notEqual(row.ats_details.method, 'ai');
    assert.ok(Number(row.ats_score) >= 0 && row.ats_details.summary, JSON.stringify(row.ats_details));
  });
});
