import { customAlphabet } from 'nanoid'

const urlAlphabet =
  '0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ'
const urlNano = customAlphabet(urlAlphabet)

export function urlNanoid(): string {
  return urlNano(20)
}
