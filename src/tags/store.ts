import {
  createStore,
  Store,
  unwrap,
  type SetStoreFunction,
} from 'solid-js/store'
import { batch, untrack } from 'solid-js'
import { ReactiveMap } from '@solid-primitives/map'

import { withRollback } from '../db/store'
import { TagDb } from './db'
import { Tag } from './tag'

interface TagSignalStore {
  tags: ReactiveMap<string, Tag>
  isLoading: boolean
}

export class TagStore {
  private store: Store<TagSignalStore>
  private setStore: SetStoreFunction<TagSignalStore>

  constructor(private db: TagDb) {
    this.db = db

    const [store, setStore] = createStore({
      tags: new ReactiveMap<string, Tag>(),
      isLoading: false,
    } as TagSignalStore)

    this.store = store
    this.setStore = setStore
    this.load().catch(() => console.error('tag store init failed'))
  }

  async load(): Promise<void> {
    this.setStore('isLoading', true)
    let pageIndex = 0
    try {
      const page = await this.db.getPage(pageIndex)
      batch(() => {
        this.setStore('isLoading', false)
        page.forEach((c) => this.store.tags.set(c.id, c))
      })
    } catch (e: any) {
      this.setStore('isLoading', false)
      console.error('tag page failed', pageIndex, e)
    }
  }

  get tags() {
    return Array.from(this.store.tags.values()) as Tag[]
  }

  get isLoading() {
    return this.store.isLoading
  }

  get(tagId: string): Tag | null {
    return this.store.tags.get(tagId) ?? null
  }

  getByName(name: string): Tag | null {
    return (
      this.tags.find(
        (r) => r.name.toLocaleLowerCase() === name.toLocaleLowerCase(),
      ) ?? null
    )
  }

  namesById(ids: string[]): string[] {
    return ids
      .map((id) => this.store.tags.get(id)?.name ?? '')
      .filter((n) => !!n)
  }

  getTeamTags(teamId: string): Tag[] {
    return this.tags.filter((t) => t.teamId === teamId)
  }

  create(tag: Tag): Tag {
    this.store.tags.set(tag.id, tag)

    this.db.create(tag).catch((e) => {
      console.error('create tag error', e)
      this.store.tags.delete(tag.id)
    })

    return tag
  }

  update(tag: Tag, onRollback?: () => void): void {
    const current = untrack(() => unwrap(this.store.tags.get(tag.id)))
    if (!current) {
      throw Error('tag not found, cannot update')
    }

    this.store.tags.set(tag.id, tag)

    withRollback(
      async () => {
        await this.db.update(tag)
      },
      async () => {
        this.store.tags.set(tag.id, current)
        onRollback?.()
      },
    )
  }

  delete(tagId: string): void {
    const current = this.store.tags.get(tagId)
    if (!current) {
      throw Error('tag not found, cannot update')
    }

    this.store.tags.delete(tagId)

    withRollback(
      async () => {
        await this.db.delete(tagId)
      },
      async () => {
        this.store.tags.set(tagId, current)
      },
    )
  }
}
