import { randomBytes } from 'node:crypto'
import { readFileSync, writeFileSync, existsSync } from 'node:fs'
if (existsSync('.env.local') || existsSync('.env')) {
  throw new Error('Existing .env or .env.local found. No files overwritten.')
}
const config = readFileSync('.env.example', 'utf8').replace(
  /^(PAYLOAD_SECRET|CRON_SECRET|PREVIEW_SECRET)=$/gm,
  (_, key) => key + '=' + randomBytes(32).toString('hex'),
)
writeFileSync('.env', config, { flag: 'wx', mode: 0o600 })
console.log('Created private .env for local SQLite. Outbound mail is disabled.')
