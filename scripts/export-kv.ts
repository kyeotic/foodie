#!/usr/bin/env deno run -A --unstable-kv
/**
 * Export all Deno KV entries to a JSON file compatible with
 * `wrangler kv bulk put`.
 *
 * Run BEFORE deleting deno.json:
 *   deno run -A --unstable-kv scripts/export-kv.ts
 *
 * Then import into Cloudflare KV:
 *   npx wrangler kv bulk put kv-export.json --binding FOODIE_KV --preview false
 */

const PREFIXES = [
  'USERS',
  'USERNAMES',
  'EX_ID',
  'TEAMS',
  'TEAM_MEMBERS',
  'USER_TEAMS',
  'CITIES',
  'TAGS',
  'PLACES',
  'PLACE_TAGS',
  'CITY_PLACES',
]

function arrayKeyToString(key: Deno.KvKey): string {
  return (key as string[]).join(':')
}

const kvUrl = Deno.env.get('DENO_KV_URL')
if (!kvUrl) throw new Error('DENO_KV_URL env var is required')
const kv = await Deno.openKv(kvUrl)

const entries: Array<{ key: string; value: string }> = []

for (const prefix of PREFIXES) {
  console.log(`Exporting prefix: ${prefix}`)
  const iter = kv.list({ prefix: [prefix] })
  for await (const entry of iter) {
    const cfKey = arrayKeyToString(entry.key)
    const cfValue = JSON.stringify(entry.value)
    entries.push({ key: cfKey, value: cfValue })
  }
}

await Deno.writeTextFile('kv-export.json', JSON.stringify(entries, null, 2))
console.log(`Exported ${entries.length} entries to kv-export.json`)

kv.close()
