import { urlNanoid } from '../data/ids'
import { Team, TeamMember } from '../../server/teams/types'

export { type Team, type TeamMember }

export function init(team: Omit<Team, 'id'> & { id?: string }): Team {
  return {
    ...team,
    id: team.id ?? urlNanoid(),
  }
}
