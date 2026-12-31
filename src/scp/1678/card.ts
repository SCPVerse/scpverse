// SCP-1678: what its cover and its page show of it: the class, the button, the colour.
import type { Card } from '../kinds'

const x = (en: string, pt: string) => ({ en, 'pt-BR': pt })

export const card: Card = {
  acs: { id: '1678', contain: 'euclid', disrupt: 'keneq', risk: 'danger', origin: 'ours', why: { disrupt: x('It is as large as London and lies right under it. The recording promises that one day it will rise; so far it has not.', 'Tem o tamanho de Londres e fica bem embaixo dela. A gravação promete que um dia a cidade sobe; até agora, não subiu.'), risk: x('Its guards attack Foundation staff on sight, and only heavy weapons stop them.', 'Os guardas atacam o pessoal da Fundação assim que o veem, e só armas pesadas os param.') } },
  button: 's:M12 22.500V11M8 22.500h8M7 4.500h10M12 4.500V1.500;f#f3c94b:M8 5h8l-1.500 6.500h-5z',
  ink: '#8fa35a',
}
