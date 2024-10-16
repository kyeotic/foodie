import { urlNanoid } from '../db/store'

export const defaultTagColor = '#ffffff'

export interface Tag {
  id: string
  name: string
  description: string
  color: string
}

export function init(item: Partial<Tag> & { name: string }): Tag {
  return {
    id: item.id ?? urlNanoid(),
    name: item.name ?? '',
    description: item.description ?? '',
    color: item.color ?? defaultTagColor,
  }
}
