export function makeKey(...parts: string[]): string {
  return parts.join(':')
}

export async function listAllValues<T>(kv: KVNamespace, prefix: string): Promise<T[]> {
  const list = await kv.list({ prefix })
  const values = await Promise.all(list.keys.map((k) => kv.get<T>(k.name, 'json')))
  return values.filter((v): v is T => v !== null)
}

export async function batchGet<T>(kv: KVNamespace, keys: string[]): Promise<T[]> {
  const values = await Promise.all(keys.map((k) => kv.get<T>(k, 'json')))
  return values.filter((v): v is T => v !== null)
}

export async function kvCreate<T>(kv: KVNamespace, key: string, value: T): Promise<T> {
  const existing = await kv.get(key)
  if (existing !== null) throw new Error(`Record already exists: ${key}`)
  await kv.put(key, JSON.stringify(value))
  return value
}

export async function kvPut<T>(kv: KVNamespace, key: string, value: T): Promise<T> {
  await kv.put(key, JSON.stringify(value))
  return value
}

export async function kvUpdate<T>(kv: KVNamespace, key: string, value: T): Promise<T> {
  const existing = await kv.get(key)
  if (existing === null) throw new Error(`Record not found: ${key}`)
  await kv.put(key, JSON.stringify(value))
  return value
}

export async function kvDelete(kv: KVNamespace, key: string): Promise<void> {
  await kv.delete(key)
}
