import csv from 'npm:neat-csv@latest'
import { createContext } from '../context.ts'
import { listAllValues, deleteEntireDb } from '@kyeotic/server/kv'

const ctx = await createContext()
const kv = (ctx as any).kv as Deno.Kv

// await deleteEntireDb(kv)

const supabaseToAuth0Map = new Map<string, { id: string; username: string }>()
// kyeotic
supabaseToAuth0Map.set('f54d10ea-1ac7-47f4-b397-e88ad810591b', {
  id: 'Nf8ZMxkwBJd0I8lNHDxe_',
  username: 'Kyeotic',
})
// babyfawn
supabaseToAuth0Map.set('1a6439e2-32d4-42ef-836f-271e8a23392e', {
  id: '2F4WmEt1cgPELX9t40wzb',
  username: 'babyfawn',
})

async function createUsers() {
  console.log('users')
  await ctx.stores.users.create({
    id: 'Nf8ZMxkwBJd0I8lNHDxe_',
    profile: {
      username: 'Kyeotic',
      email: 'tim@kye.dev',
      defaultTeamId: null,
      defaultCityId: null,
    },
    externalIds: [
      { source: 'auth0-kyeotek', id: 'auth0|67da202a9ae3ba0e60ed8d9b' },
    ],
  })
  await ctx.stores.users.create({
    id: '2F4WmEt1cgPELX9t40wzb',
    profile: {
      username: 'babyfawn',
      email: 'kate@kye.dev',
      defaultTeamId: null,
      defaultCityId: null,
    },
    externalIds: [
      { source: 'auth0-kyeotek', id: 'auth0|67dcd0fb90e14f35d52102d8' },
    ],
  })
}

async function createTeams() {
  console.log('teams')
  const teamFile = Deno.readTextFileSync(
    '/home/kyeotic/dev/foodie/data-migration/teams_rows.csv',
  )
  const teamData = await csv(teamFile)
  // console.log(teamData)

  for (const team of teamData) {
    const owner = supabaseToAuth0Map.get(team.owner_id)!
    await ctx.stores.teams.create({
      id: team.id,
      name: team.name.trim(),
      ownerId: owner.id,
      ownerUsername: owner.username,
    })
  }

  const teamMemberFile = Deno.readTextFileSync(
    '/home/kyeotic/dev/foodie/data-migration/team_members_rows.csv',
  )
  const teamMemberData = await csv(teamMemberFile)
  // console.log(teamMemberData)
  console.log('team members')
  for (const teamMember of teamMemberData) {
    const team = await ctx.stores.teams.get(teamMember.team_id)
    if (!team) {
      console.error(`Team ${teamMember.team_id} not found`)
      continue
    }
    const user = supabaseToAuth0Map.get(teamMember.user_id)!
    if (!user) {
      console.error(`User ${teamMember.user_id} not found`)
      continue
    }
    await ctx.stores.teams.addMember({
      teamId: teamMember.team_id,
      userId: user.id,
      username: user.username,
      teamName: team.name,
    })
  }
}

async function createTags() {
  console.log('tags')
  const tagFile = Deno.readTextFileSync(
    '/home/kyeotic/dev/foodie/data-migration/tags_rows.csv',
  )
  const tagData = await csv(tagFile)
  // console.log(tagData)

  for (const tag of tagData) {
    const tagMeta = JSON.parse(tag.data)
    await ctx.stores.tags.put({
      id: tag.id,
      name: tagMeta.name,
      description: tagMeta.description,
      color: tagMeta.color,
      teamId: tag.team_id,
    })
  }
}

async function createPlaces() {
  console.log('places')
  const placeFile = Deno.readTextFileSync(
    '/home/kyeotic/dev/foodie/data-migration/places_rows.csv',
  )
  const placeData = await csv(placeFile)

  for (const place of placeData) {
    const placeMeta = JSON.parse(place.data)
    await ctx.stores.places.put(placeMeta)
  }
}

async function createCities() {
  console.log('cities')
  const cityFile = Deno.readTextFileSync(
    '/home/kyeotic/dev/foodie/data-migration/cities_rows.csv',
  )
  const cityData = await csv(cityFile)

  for (const city of cityData) {
    const cityMeta = JSON.parse(city.data)
    await ctx.stores.cities.put(cityMeta)
  }
}

await createUsers()
await createTeams()
await createTags()
await createPlaces()
await createCities()

// const all = await listAllValues(kv, [])
const all = await listAllValues(kv, ['CITIES'])

console.log('all', all)
