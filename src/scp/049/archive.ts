// SCP-049: what the archive knows of it: the words people search by and the notes written by hand.
import type { Archive } from '../kinds'

const x = (en: string, pt: string) => ({ en, pt })

export const archive: Archive = {
  nick: 'medico peste doutor mascara bico passaro plague doctor pestilencia pestilence cirurgia',
  notes: {
    2: x('He thanked me for the lavender. Then he asked how long I had been coughing. I had not coughed.', 'Ele agradeceu a lavanda. Depois perguntou desde quando eu estava com tosse. Eu não tinha tossido.'),
    3: x('It was in Montauban, in the south of France, during a search for missing people. He watched the agents work, took notes, and went with them when he was asked.', 'Foi em Montauban, no sul da França, numa investigação de desaparecimentos. Ele ficou olhando os agentes trabalharem, anotou tudo e foi junto quando pediram.'),
    4: x('No more surgical instruments as birthday presents. He does not have a birthday.', 'Chega de dar instrumento cirúrgico de aniversário. Ele não tem aniversário.'),
  },
}
