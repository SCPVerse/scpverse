// The age mark of the Brazilian rating, in the "A" form a work gives to itself: rounded square, white edge, the colour the
// guide sets for each age, never smaller than 70 pixels, never turned or see-through.
import { getLang } from '../i18n'
import { RATING } from '../data/legal'
export const rating = (): string => {
  const say = getLang() === 'en' ? `Self-rated: not recommended for people under ${RATING}. Fear, violence, death` : `Autoclassificação: não recomendado para menores de ${RATING} anos. Medo, violência, morte`
  return `<span class="rt"><b aria-hidden="true">A${RATING}</b><span>${say}</span></span>`
}
