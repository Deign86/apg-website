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
  it('finishes when the next minute\'s cron job empties the script while it runs', () => {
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
      // Stands in for the download, and for the cron job that empties the script during it.
      stub('curl', `: > "${script}"\nwhile [ "$1" != "-o" ]; do shift; done\ncp "${home}/bundle.tar.gz" "$2"`);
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
