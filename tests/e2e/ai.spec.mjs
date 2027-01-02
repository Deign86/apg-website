// The AI on the screen: a visitor answered by Claude in the chat, and HR reading Claude's score of an application. The
// page's requests go to the PHP server with the AI on, which asks the stand-in for Keystone's server (support/claude.mjs).
import { SUMMARY } from '../support/claude.mjs';
import { API_AI } from '../support/env.mjs';
import { as, uid } from '../support/http.mjs';
import { expect, signIn, skipCookieBanner, test, waitForFormTimer, watchPage } from './helpers.mjs';

test.beforeEach(async ({ context }) => { await skipCookieBanner(context); });

/** Sends these requests of the page to the server with the AI on. */
const withAi = (page, pattern) => page.route(pattern, (route) => {
  const { pathname, search } = new URL(route.request().url());
  return route.continue({ url: `${API_AI}${pathname}${search}` });
});

test('chat: Claude answers a visitor, the FAQ does when it is away, and a team member is called when one is asked for', async ({ page }) => {
  const problems = watchPage(page);
  await withAi(page, '**/api/chat/**');
  await page.goto('/', { waitUntil: 'networkidle' });
  await page.getByRole('button', { name: 'Open Concierge Chat' }).click();
  const input = page.getByRole('textbox', { name: 'Ask Alpha Premier Group...' });
  const say = async (message) => {
    await input.fill(message);
    await page.getByRole('button', { name: 'Send message' }).click();
  };

  await say('Do you have a warehouse in Pasig?');
  await expect(page.getByText('Claude read: Do you have a warehouse in Pasig?')).toBeVisible({ timeout: 15000 });

  await say('AWAY: what virtual office packages do you have?');
  await expect(page.getByText(/₱\s?\d/).last()).toBeVisible({ timeout: 15000 });
  await expect(page.getByText('Claude read: AWAY')).toHaveCount(0);

  await say('PERSON please');
  await expect(page.getByText(/team member|our team|agent/i).last()).toBeVisible({ timeout: 15000 });
  expect(problems).toEqual([]);
});

test('chat: a listing named earlier is still given to Claude when the visitor asks about it again', async ({ page }) => {
  const problems = watchPage(page);
  await withAi(page, '**/api/chat/**');
  await page.goto('/', { waitUntil: 'networkidle' });
  await page.getByRole('button', { name: 'Open Concierge Chat' }).click();
  const input = page.getByRole('textbox', { name: 'Ask Alpha Premier Group...' });
  await input.fill('LISTINGS: do you have a warehouse in Marikina?');
  await page.getByRole('button', { name: 'Send message' }).click();
  await expect(page.getByText(/\[APR-[0-9A-F]{6}\] QA listing/)).toHaveCount(2, { timeout: 15000 });

  // None of these words is in the warehouses' lines, and 70 offices match them: more than one answer is given.
  await input.fill('RECALL: how much is the second one, or an office in Makati instead?');
  await page.getByRole('button', { name: 'Send message' }).click();
  await expect(page.getByText('Of 2 named, given again: 2')).toBeVisible({ timeout: 15000 });
  expect(problems).toEqual([]);
});

test('chat: the website works out a monthly total, not Claude', async ({ page }) => {
  const problems = watchPage(page);
  await withAi(page, '**/api/chat/**');
  await page.goto('/', { waitUntil: 'networkidle' });
  await page.getByRole('button', { name: 'Open Concierge Chat' }).click();
  await page.getByRole('textbox', { name: 'Ask Alpha Premier Group...' }).fill('TOTAL: how much is it per month with VAT and dues?');
  await page.getByRole('button', { name: 'Send message' }).click();
  // The last one is no sum, so no number is made up for it.
  await expect(page.getByText('In all ₱51,153.10 a month, or ₱172,200; parking is an amount our team will confirm.')).toBeVisible({ timeout: 15000 });
  expect(problems).toEqual([]);
});

test('chat: the office hours are the ones on the Virtual Office page, from Claude and from the FAQ', async ({ page }) => {
  await page.goto('/virtual-office', { waitUntil: 'networkidle' });
  await expect(page.getByText('Monday – Friday, 8:00 AM – 5:00 PM')).toHaveCount(1);

  await withAi(page, '**/api/chat/**');
  await page.goto('/', { waitUntil: 'networkidle' });
  await page.getByRole('button', { name: 'Open Concierge Chat' }).click();
  const input = page.getByRole('textbox', { name: 'Ask Alpha Premier Group...' });
  await input.fill('HOURS: when are you open?');
  await page.getByRole('button', { name: 'Send message' }).click();
  await expect(page.getByText('Given: Monday to Friday, 8:00 AM to 5:00 PM. Closed on Saturday and Sunday.')).toBeVisible({ timeout: 15000 });

  await input.fill('AWAY: what are your office hours?');
  await page.getByRole('button', { name: 'Send message' }).click();
  await expect(page.getByText(/open Monday to Friday, 8:00 AM to 5:00 PM, and closed on weekends/)).toBeVisible({ timeout: 15000 });
});

test('careers: HR reads Claude\'s score and reasons on an application', async ({ page }) => {
  const sa = await as('superadmin');
  const job = await sa.post('/api/admin/careers.php', { json: {
    title: `QA Screened Intern ${uid()}`, enterprise_slug: 'realty', type: 'Internship', tag: 'Marketing', location: 'Ortigas Center, Pasig City',
    description: 'Social media content and listing copywriting.', requirements: ['Marketing student'],
  } });
  expect(job.status, job.text).toBe(201);
  const email = `${uid('screened')}@apg.test`;
  // Letters only, and its own in each run: HR finds the applicant by name.
  const name = `Liza ${uid().replace(/[^a-z0-9]/gi, '').replace(/\d/g, (d) => 'abcdefghij'[d])}`;
  try {
    await withAi(page, '**/api/applicants.php*');
    await page.goto(`/careers/apply?job=${job.data.id}`, { waitUntil: 'networkidle' });
    const opened = Date.now();
    const form = page.getByRole('main');
    await form.getByRole('textbox', { name: /full name/i }).fill(name);
    await form.getByRole('textbox', { name: /email address/i }).fill(email);
    await form.getByRole('textbox', { name: /mobile number/i }).fill('0917 555 0101');
    await form.locator('input[name="resume"]').setInputFiles({ name: 'cv.pdf', mimeType: 'application/pdf', buffer: Buffer.from('%PDF-1.4\n%%EOF\n') });
    await form.getByRole('textbox', { name: /cover note/i }).fill('Marketing student with social media content experience.');
    await waitForFormTimer(opened);
    await page.getByRole('button', { name: 'SUBMIT APPLICATION' }).click();
    await expect(page.getByRole('heading', { name: 'Application Received!' })).toBeVisible({ timeout: 30000 });

    await signIn(page, 'recruiter');
    await page.goto('/admin/applicants', { waitUntil: 'networkidle' });
    await page.getByRole('button', { name: `Review ${name}` }).click();
    await expect(page.getByText(SUMMARY)).toBeVisible();
    await expect(page.getByText('91/100').first()).toBeVisible();
    await expect(page.getByText('No listing experience')).toBeVisible();
  } finally {
    const rows = (await sa.get(`/api/admin/applicants.php?search=${encodeURIComponent(email)}`)).data.data;
    for (const row of rows) await sa.delete(`/api/admin/applicants.php?id=${row.id}`);
    await sa.delete(`/api/admin/careers.php?id=${job.data.id}`);
  }
});
