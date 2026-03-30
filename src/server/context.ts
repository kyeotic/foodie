import { createRemoteJWKSet, jwtVerify, type JWTPayload } from 'jose'

import UserStore from './users/userStore'
import CityStore from './cities/cityStore'
import TeamStore from './teams/teamStore'
import TagStore from './tags/tagStore'
import PlaceStore from './places/placeStore'
import { authConfig } from './config'
import type { WorkerEnv } from './types'

export function createJwtVerifier(domain: string) {
  const JWKS = createRemoteJWKSet(new URL(`https://${domain}/.well-known/jwks.json`))
  return async (authHeader: string): Promise<JWTPayload> => {
    const token = authHeader.replace(/^Bearer\s+/i, '')
    const { payload } = await jwtVerify(token, JWKS, {
      issuer: `https://${domain}/`,
      audience: authConfig.audience,
    })
    return payload
  }
}

export function createAppContext(env: WorkerEnv, req: Request) {
  const kv = env.FOODIE_KV
  const users = new UserStore(kv)
  const cities = new CityStore(kv)
  const teams = new TeamStore(kv, users)
  const tags = new TagStore(kv)
  const places = new PlaceStore(kv)
  return {
    req,
    stores: { users, cities, teams, tags, places },
    verifyJwt: createJwtVerifier(env.AUTH0_DOMAIN),
  }
}

export type Context = ReturnType<typeof createAppContext>
