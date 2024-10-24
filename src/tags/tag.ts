import { urlNanoid } from '../db/store'

export const defaultTagColor = '#ffffff'

export interface Tag {
  id: string
  name: string
  description: string
  color: string
  teamId: string
}

export function init(
  item: Partial<Tag> & { name: string; teamId: string },
): Tag {
  return {
    id: item.id ?? urlNanoid(),
    name: item.name ?? '',
    description: item.description ?? '',
    teamId: item.teamId,
    color: item.color ?? defaultTagColor,
  }
}
