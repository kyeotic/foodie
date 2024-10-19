import { urlNanoid } from '../db/store'

export interface Team {
  id: string
  name: string
  ownerId: string
  ownerUsername?: string
}

export interface SerializableTeam {
  id: string
  name: string
  ownerId: string
}

export interface TeamMember {
  teamId: string
  teamName: string
  userId: string
  username: string
}

export function init(team: Omit<Team, 'id'> & { id?: string }): Team {
  return {
    ...team,
    id: team.id ?? urlNanoid(),
  }
}
