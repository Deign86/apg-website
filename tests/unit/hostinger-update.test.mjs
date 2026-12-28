import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { copyFileSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { delimiter, join } from 'node:path';
import { classifyLog } from '../../tools/hostinger-release-deploy.mjs';

const TAG = 'deploy-test-1';

// The update script runs on the server (Linux); Windows has no flock or mysqldump to stand in for.
describe('hostinger-update.sh', { skip: process.platform === 'win32' }, () => {
  it('finishes when cron empties the script while it runs and the download breaks once', () => {
    const home = mkdtempSync(join(tmpdir(), 'apg-update-'));
    try {
      const site = join(home, 'domains/alphapremiergroup.com');
      const live = join(site, 'public_html');
      const bundle = join(home, 'bundle');
      const bin = join(home, 'bin');
      for (const dir of [join(live, 'api'), join(live, 'uploads'), join(bundle, 'api/cron'), bin]) mkdirSync(dir, { recursive: true });
      writeFileSync(join(live, '.env'), 'DB_USER=u\nDB_PASS=p\nDB_HOST=h\nDB_PORT=1\nDB_NAME=n\n');
      writeFileSync(join(live, 'index.html'), 'old');
      writeFileSync(join(live, 'uploads/photo.txt'), 'kept');
      writeFileSync(join(bundle, 'index.html'), 'new');
      writeFileSync(join(bundle, '.htaccess'), '');
      writeFileSync(join(bundle, 'api/config.php'), '');
      execFileSync('tar', ['-czf', join(home, 'bundle.tar.gz'), '-C', bundle, '.']);

      const script = join(home, 'hostinger-update.sh');
      copyFileSync(new URL('../../tools/hostinger-update.sh', import.meta.url), script);
      const stub = (name, body) => writeFileSync(join(bin, name), `#!/bin/bash\n${body}\n`, { mode: 0o755 });
      // Stands in for the cron job that empties the script during the download, and for a download that
      // breaks halfway the first time, as curl's error 92 did on Dec 28, 2026.
      stub('curl', [
        `: > "${script}"`,
        `[[ " $* " == *" -C - "* ]] || exit 2`,
        'while [ "$1" != "-o" ]; do shift; done',
        `size=$(stat -c %s "${home}/bundle.tar.gz"); have=$(stat -c %s "$2" 2>/dev/null || echo 0)`,
        `if [ "$have" = 0 ]; then head -c $((size / 2)) "${home}/bundle.tar.gz" > "$2"; exit 92; fi`,
        `tail -c +$((have + 1)) "${home}/bundle.tar.gz" >> "$2"`,
      ].join('\n'));
      stub('sleep', 'true');
      stub('mysqldump', 'echo dump');
      stub('php', 'true');

      execFileSync('bash', [script, TAG], { env: { HOME: home, PATH: `${bin}${delimiter}${process.env.PATH}` } });

      assert.equal(classifyLog(readFileSync(join(live, '.deploy.log'), 'utf8'), TAG).state, 'done');
      assert.equal(readFileSync(join(live, 'index.html'), 'utf8'), 'new');
      assert.equal(readFileSync(join(live, 'uploads/photo.txt'), 'utf8'), 'kept');
      assert.ok(existsSync(join(site, `releases/${TAG}.done`)));
    } finally {
      rmSync(home, { recursive: true, force: true });
    }
  });
});
