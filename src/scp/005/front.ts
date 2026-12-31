import './front.css'
import type { Front } from '../../ui/front'

const x = (en: string, pt: string) => ({ en, 'pt-BR': pt })

export const front: Front = {
  what: x('A key that opens almost any lock, even a digital one. When the person holding it does not see that something is a lock, it fails about half the time.', 'Uma chave que abre quase qualquer fechadura, até as digitais. Quando a pessoa não percebe que aquilo é uma fechadura, ela falha cerca de metade das vezes.'),
  ours: x('The test room, the supervisor, the locks and how the key behaves here are SCPVerse creations. One point differs from the file.', 'A sala de testes, a supervisora, as fechaduras e o jeito da chave aqui são criação do SCPVerse. Um ponto é diferente da ficha.'),
  lay: 'side',
}
