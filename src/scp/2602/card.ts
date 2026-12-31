// SCP-2602: what its cover and its page show of it: the class, the button, the colour.
import type { Card } from '../kinds'

const x = (en: string, pt: string) => ({ en, 'pt-BR': pt })

export const card: Card = {
  acs: { id: '2602', origin: 'file', contain: { name: x('Former', 'Ex'), say: x('This file has no object class. In its place there is only this line.', 'Esta ficha não tem classe de objeto. No lugar dela há só esta linha.') }, fields: [{ name: x('Library class', 'Classe de biblioteca'), value: x('Former', 'Ex') }] },
  button: 'f:M1.500 8L12 1.500 22.500 8zM4 10h3v8.500H4zM10.500 10h3v8.500h-3zM17 10h3v8.500h-3zM2 20h20v2.500H2z',
  ink: '#9c3f2c',
}
