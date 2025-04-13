import { put, listAllValues, makeSet } from '@kyeotic/server/kv'
import { Tag } from './types.ts'

const TAGS = makeSet('TAGS')

export default class TagStore {
  constructor(private readonly kv: Deno.Kv) {}

  async getByTeam(teamId: string): Promise<Tag[]> {
    return await listAllValues(this.kv, TAGS(teamId))
  }

  async put(tag: Tag): Promise<Tag> {
    return await put(this.kv, TAGS(tag.teamId, tag.id), tag)
  }

  async delete(teamId: string, tagId: string): Promise<void> {
    await this.kv.delete(TAGS(teamId, tagId))
  }
}
