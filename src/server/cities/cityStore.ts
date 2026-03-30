import { makeKey, listAllValues, kvPut } from '../util/kv'
import { City } from './types'

export default class CityStore {
  constructor(private readonly kv: KVNamespace) {}

  async getByTeam(teamId: string): Promise<City[]> {
    return await listAllValues<City>(this.kv, makeKey('CITIES', teamId) + ':')
  }

  async put(city: City): Promise<City> {
    return await kvPut(this.kv, makeKey('CITIES', city.teamId, city.id), city)
  }

  async delete(teamId: string, cityId: string): Promise<void> {
    await this.kv.delete(makeKey('CITIES', teamId, cityId))
  }
}
