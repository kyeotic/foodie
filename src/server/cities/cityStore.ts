import { listAllValues, makeSet, put } from '@kyeotic/server/kv'
import { City } from './types.ts'

const CITIES = makeSet('CITIES')

export default class CityStore {
  constructor(private readonly kv: Deno.Kv) {}

  async getByTeam(teamId: string): Promise<City[]> {
    return await listAllValues(this.kv, CITIES(teamId))
  }

  async put(city: City): Promise<City> {
    return await put(this.kv, CITIES(city.teamId, city.id), city)
  }

  async delete(teamId: string, cityId: string): Promise<void> {
    await this.kv.delete(CITIES(teamId, cityId))
  }
}
