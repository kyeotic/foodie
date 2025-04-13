import { withRollback } from '../util/functions'
import { Tag } from './tag'
import { SignalStore } from '../data/signalStore'
import { TrpcAppClient } from '../data/trpc'
import { keyBy, values } from 'lodash'
import { produce } from 'solid-js/store'

interface TagSignalStore {
  tags: Record<string, Tag>
  isLoading: boolean
}

export class TagStore extends SignalStore<TagSignalStore> {
  constructor(
    private trpc: TrpcAppClient,
    init?: Promise<Tag[]>,
  ) {
    super({
      tags: {},
      isLoading: false,
    } as TagSignalStore)

    if (init) {
      this.setStore('isLoading', true)
      init.then((tags) => {
        this.setStore({
          isLoading: false,
          tags: keyBy(tags, 'id'),
        })
      })
    } else {
      this.load().catch(() => console.error('tag store init failed'))
    }
  }

  async load(): Promise<void> {
    // UNUSED WITH INIT
    // this.setStore('isLoading', true)
    // let pageIndex = 0
    // try {
    //   const page = await this.db.getPage(pageIndex)
    //   batch(() => {
    //     this.setStore('isLoading', false)
    //     page.forEach((c) => this.store.tags.set(c.id, c))
    //   })
    // } catch (e: any) {
    //   this.setStore('isLoading', false)
    //   console.error('tag page failed', pageIndex, e)
    // }
  }

  get tags() {
    return values(this.store.tags)
  }

  get isLoading() {
    return this.store.isLoading
  }

  get(tagId: string): Tag | null {
    return this.store.tags[tagId] ?? null
  }

  getByName(name: string): Tag | null {
    return (
      this.tags.find(
        (r) => r.name.toLocaleLowerCase() === name.toLocaleLowerCase(),
      ) ?? null
    )
  }

  namesById(ids: string[]): string[] {
    return ids.map((id) => this.store.tags[id]?.name ?? '').filter((n) => !!n)
  }

  getTeamTags(teamId: string): Tag[] {
    return this.tags.filter((t) => t.teamId === teamId)
  }

  create(tag: Tag): Tag {
    this.setStore('tags', tag.id, tag)

    this.trpc.tags.put.mutate(tag)
    return tag
  }

  update(tag: Tag, onRollback?: () => void): void {
    const current = this.store.tags[tag.id]
    if (!current) {
      throw Error('tag not found, cannot update')
    }

    this.setStore('tags', tag.id, tag)

    withRollback(
      async () => {
        await this.trpc.tags.put.mutate(tag)
      },
      async () => {
        this.setStore('tags', tag.id, current)
        onRollback?.()
      },
    )
  }

  delete(tagId: string): void {
    const current = this.store.tags[tagId]
    if (!current) {
      throw Error('tag not found, cannot update')
    }

    withRollback(
      async () => {
        this.setStore(
          produce((store) => {
            delete store.tags[tagId]
          }),
        )
        await this.trpc.tags.delete.mutate({
          tagId,
          teamId: current.teamId,
        })
      },
      async () => {
        this.setStore('tags', tagId, current)
      },
    )
  }
}
