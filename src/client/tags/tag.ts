import { Tag } from '../../server/tags/types'
import { urlNanoid } from '../data/ids'

export { type Tag }

export const defaultTagColor = '#ffffff'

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
