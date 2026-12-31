// SCP-018: what the archive knows of it: the words people search by and the notes written by hand.
import type { Archive } from '../kinds'

const x = (en: string, pt: string) => ({ en, pt })

export const archive: Archive = {
  nick: 'bola borracha vermelha pula quica bounce ball red',
  notes: {
    2: x('We drop it from ten centimetres. The form has a space for “height, in whole metres” that I have never been able to fill in.', 'A gente solta de dez centímetros. No formulário tem um campo “altura, em metros inteiros”, e eu nunca consegui preencher.'),
    3: x('A company was hired to empty an old toy warehouse and found it there. It crossed a city, and stopped only when it fell into a lake.', 'Uma empresa foi contratada para esvaziar um depósito antigo de brinquedos e a encontrou lá. Ela atravessou uma cidade e só parou quando caiu num lago.'),
  },
}
