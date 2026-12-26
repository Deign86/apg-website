// Stands in for sendmail in the test PHP servers (sendmail_path, set by stack.mjs): keeps each message as
// MAIL_SINK_DIR/<timestamp>-<pid>.eml, or drops it when MAIL_SINK_DIR is unset. Delivers nothing.
import fs from 'node:fs';
import path from 'node:path';

const message = fs.readFileSync(0);
const dir = process.env.MAIL_SINK_DIR;
if (dir) {
  const file = path.join(dir, `${new Date().toISOString().replace(/[-:.TZ]/g, '')}-${process.pid}`);
  // Renamed when complete, so a reader never sees half a message.
  fs.writeFileSync(`${file}.tmp`, message);
  fs.renameSync(`${file}.tmp`, `${file}.eml`);
}
