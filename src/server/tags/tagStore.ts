import { makeKey, listAllValues, kvPut } from '../util/kv'
import { Tag } from './types'

export default class TagStore {
  constructor(private readonly kv: KVNamespace) {}

  async getByTeam(teamId: string): Promise<Tag[]> {
    return await listAllValues<Tag>(this.kv, makeKey('TAGS', teamId) + ':')
  }

  async put(tag: Tag): Promise<Tag> {
    return await kvPut(this.kv, makeKey('TAGS', tag.teamId, tag.id), tag)
  }

  async delete(teamId: string, tagId: string): Promise<void> {
    await this.kv.delete(makeKey('TAGS', teamId, tagId))
  }
}
