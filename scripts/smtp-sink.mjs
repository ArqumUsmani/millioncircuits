#!/usr/bin/env node
// A local SMTP sink for testing the quote form end to end, without a real
// mailbox. It accepts any login and appends every message to a JSON-lines file.
//
//   node scripts/smtp-sink.mjs [--port 2525] [--out <file>]
//   SMTP_HOST=127.0.0.1 SMTP_PORT=2525 SMTP_SECURE=false SMTP_USER=test SMTP_PASSWORD=test \
//     QUOTE_TO_EMAIL=quote@example.test npx next start -p 3100
//   node scripts/pixel-check.mjs --mail-log <file>
import { appendFileSync, writeFileSync } from "node:fs";
import { SMTPServer } from "smtp-server";

const arg = (k, d) => {
  const i = process.argv.indexOf(k);
  return i > 0 ? process.argv[i + 1] : d;
};
const port = Number(arg("--port", 2525));
const out = arg("--out", "smtp-sink.jsonl");
writeFileSync(out, "");

const server = new SMTPServer({
  secure: false,
  authOptional: false,
  allowInsecureAuth: true,
  disabledCommands: ["STARTTLS"],
  onAuth: (auth, _session, cb) => cb(null, { user: auth.username }),
  onData(stream, session, cb) {
    let raw = "";
    stream.on("data", (c) => (raw += c));
    stream.on("end", () => {
      appendFileSync(out, JSON.stringify({ from: session.envelope.mailFrom?.address, to: session.envelope.rcptTo.map((r) => r.address), raw }) + "\n");
      cb();
    });
  },
});
server.listen(port, "127.0.0.1", () => console.log(`smtp sink on 127.0.0.1:${port} → ${out}`));
