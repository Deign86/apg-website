---
name: e2e
description: Writes, runs and debugs this website's end-to-end browser tests (Playwright, tests/e2e) against its isolated PHP, MySQL and Vite stack. Use when adding or changing a page, form or admin screen, when asked for end-to-end or browser tests, to check a change the way a visitor or an admin uses it, or when a browser run or the Browser E2E step in CI fails.
---

# End-to-end tests of the website

One runner here: Playwright, in `tests/e2e`. Do not add a second one. `tests/README.md` has the setup, the
isolation and the layout; read it before a first run.

## Pick the job

| When you are | Do |
| --- | --- |
| Running for the first time | `tests/README.md` › What you need |
| Adding a test | Workflow: writing a test |
| Looking at a failure | Workflow: fixing a failed test |
| Changing how a page looks on purpose | `tests/README.md` › Visual baselines |

Which file: every public route is in `routes.mjs`, and being there gives it the smoke and overflow tests. A
visitor's flow goes in `flows.spec.mjs`, `hiring.spec.mjs`, `jobs.spec.mjs` or `blogs.spec.mjs`; an admin's in
`admin.spec.mjs`; an address on a company's subdomain in `subdomain.spec.mjs`.

## Run

```bash
npm run test:e2e                                          # everything
npx playwright test flows -g "reservation" --project=desktop   # one test, while you work on it
npx playwright show-report test-results/e2e-report
```

Every run builds the site and makes the database `apg_test` again, about 20 seconds before the first test. Run
only one at a time: they share ports. `APG_TEST_OFFLINE=1` blocks other hosts, as CI does; use it when a failure
says `ERR_TUNNEL_CONNECTION_FAILED` or names a third party.

## Workflow: writing a test

1. Open the page's component and take the names people see from it: roles, labels, button text.
2. Start on the screen the test covers. Make the data it needs through the API (`as('admin')`, `Client` in
   `tests/support/http.mjs`), with `uid()` in every name, and delete it at the end.
3. Do what a person does, then check two things: what the page says, and that it is true. After a form, read the
   record back from the admin API, and the email with `waitForMail` when `mailEnabled`. A success message alone
   proves nothing: the Virtual Office reservation form showed one while it saved nothing.
4. Call `watchPage(page)` first and end with `expect(problems).toEqual([])`, so a console error or a failed request
   fails the test.
5. Public forms refuse anything sent within 3 seconds of opening: `waitForFormTimer(openedAt)`.
6. Break the thing on purpose once and see the test fail. Then put it back and see it pass.

## Workflow: fixing a failed test

1. Read the failing line, then `test-results/e2e/<test>/error-context.md`: the page as it was, node by node.
   The server's side is in `test-results/php-8001.log`. For the steps, `npx playwright show-trace <trace.zip>`.
2. Decide which is wrong, the site or the test. When the site is, fix the site. When the page changed on purpose,
   change the test to what a person now sees.
3. Check the lines after the failing one against the same page, so one rerun settles them all.
4. Rerun that one test, then its whole file.
5. Still failing after three tries: stop, and say what you tried and what you doubt.

## Rules

- Locators by role, label or text. A control without an accessible name gets one in the component.
- No `waitForTimeout`, no skipped test, no retry to get green. `expect` already waits; use `expect.poll` for the API.
- A bug you find and do not fix: write its test as `test.fail` with a comment saying what is wrong. It goes red
  when someone fixes the bug, and `.fail` comes off.
- Never point the suite at the live site, the live database or a real inbox. Its people and listings are made up.
- An admin test that changes something shared (a price, a title) puts it back in `finally`.
- A form, page or admin screen that changes gets its test in the same pull request.
