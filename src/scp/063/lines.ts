// SCP-063: every word on the page, in both languages. The doctor is on the wrong side of his own bathroom wall.
import type { Text } from '../../ui/scp-page'
export const x = (en: string, pt: string): Text => ({ en, 'pt-BR': pt })

export const HERE: Text[] = [
  x('Brush a way through the bathroom wall to the doctor on the other side, then brush his teeth. Watch what goes and what stays.', 'Abra caminho com a escova pela parede do banheiro até o doutor, do outro lado, e depois escove os dentes dele. Repare no que some e no que fica.'),
  x('Hold and rub. Each stroke takes one layer, and changing direction starts another. On a keyboard, Enter picks up the brush, the arrows brush, and Shift with the arrows moves it without touching.', 'Segure e esfregue. Cada passada tira uma camada, e mudar de direção começa outra. No teclado, Enter pega a escova, as setas escovam, e Shift com as setas leva a escova sem encostar.'),
]

export const DOC = x('The doctor', 'O doutor')
export const SAY = {
  hello: x('Is somebody in there? The door has warped and I’m stuck outside. Get my toothbrush, the blue one.', 'Tem alguém aí dentro? A porta empenou e eu fiquei do lado de fora. Pega a minha escova, a azul.'),
  again: x('I forgot again, and the door warped again. You know where the brush is.', 'Esqueci de novo, e a porta empenou de novo. Você já sabe onde fica a escova.'),
  wall: x('Now brush the mirror. I’m right behind it.', 'Agora escova o espelho. Eu estou bem atrás dele.'),
  patch: x('Brush where the plaster is. I’m right behind it.', 'Escova onde está o gesso. Eu estou bem atrás.'),
  more: x('That was the mirror. Keep going, back and forth. One layer at a time.', 'Esse era o espelho. Continua, vai e volta. Sai uma camada por vez.'),
  sweets: x('Have you got to a safe? Leave the sweets.', 'Apareceu um cofre? Os doces você deixa.'),
  sweetsGone: x('Those were my sweets.', 'Eram os meus doces.'),
  plant: x('Did you catch the plant? No harm done. The brush only takes what isn’t alive.', 'Pegou na planta? Não faz mal. A escova só leva o que não está vivo.'),
  hole: x('There you are. Make it bigger, I need to get my face in.', 'Achei você. Abre mais, para caber o meu rosto.'),
  face: x('Now brush my face. I’m alive, so it won’t hurt. Get this foam off.', 'Agora escova o meu rosto. Eu estou vivo, não machuca. Tira essa espuma.'),
  foam: x('The foam went and the skin stayed. You see?', 'A espuma foi, a pele ficou. Viu?'),
  glasses: x('My glasses. Well, they were never alive.', 'Meus óculos. É, vivos eles nunca foram.'),
  wig: x('The moustache is mine. The hair, as you can see, was not.', 'O bigode é meu. O cabelo, como você viu, não era.'),
  teeth: x('Now what a toothbrush wants every day: teeth. Use mine. If you brushed your own, that brush would pull out your fillings.', 'Agora, o que toda escova pede todo dia: dente. Usa os meus. Se você escovar os seus, essa escova arranca a obturação.'),
  block: x('There’s still some wall in front of my mouth.', 'Ainda tem parede na frente da minha boca.'),
  done: x('They have never been this clean. And the dust has stopped falling.', 'Nunca ficaram tão limpos. E parou de cair pó.'),
  give: x('Hand me the brush. Bristles up, or it goes through the floor.', 'Me dá a escova. Cerdas para cima, senão ela atravessa o chão.'),
  list: x('Good. Now take this down for Maintenance.', 'Ótimo. Agora anota aí para a manutenção.'),
} satisfies Record<string, Text>
export type SayId = keyof typeof SAY

export const T = {
  // the stencil, wrong in both languages
  h: x('The World’s Best TothBrush', 'A Melhor Escova de Dete do Mundo'),
  stage: x('A small bathroom, seen from the front: a mirror, a sink, a potted plant and a pale blue toothbrush in a cup. Everything near the cup is bent. Arrows brush, Shift and arrows move without touching.', 'Um banheiro pequeno, visto de frente: espelho, pia, uma planta no vaso e uma escova azul-clara no copo. Tudo perto do copo está torto. As setas escovam, Shift com as setas move sem encostar.'),
  take: x('Pick up the toothbrush', 'Pegar a escova'),
  give: x('Hand back the brush', 'Devolver a escova'),
  again: x('Come back tomorrow night', 'Voltar amanhã à noite'),
  slip: x('For Maintenance, Site-19', 'Para a manutenção, Site-19'),
  sheet: [x('Daily use', 'Uso diário'), x('on teeth', 'em dentes')],
  item: {
    mirror: x('a mirror', 'um espelho'),
    wall: x('a piece of wall', 'um pedaço de parede'),
    door: x('a door', 'uma porta'),
    safe: x('a small safe', 'um cofre pequeno'),
    sweets: x('a bag of sweets', 'um saco de doces'),
    pot: x('a flowerpot, the plant is fine', 'um vaso, a planta está bem'),
    cup: x('a cup', 'um copo'),
    tap: x('a tap', 'uma torneira'),
    towel: x('a towel', 'uma toalha'),
    glasses: x('my glasses', 'os meus óculos'),
    wig: x('hair', 'cabelo'),
  },
  // for ears that cannot see it
  held: x('The brush is in your hand, in front of the mirror.', 'A escova está na sua mão, na frente do espelho.'),
  layer: [
    x('What was on the wall is gone, with no crumbs.', 'O que estava na parede sumiu, sem migalha.'),
    x('The front of the wall is gone here. Behind it, bricks and the inside of a cabinet.', 'A frente da parede sumiu aqui. Atrás aparecem tijolo e o interior de um armário.'),
    x('Another layer gone.', 'Mais uma camada sumiu.'),
    x('You are through. There is warm light on the other side.', 'Atravessou. Do outro lado tem uma luz quente.'),
  ],
  near: x('His face fills the hole: shaving foam, glasses, a moustache.', 'O rosto dele enche o buraco: espuma de barbear, óculos, bigode.'),
  smile: x('He opens his mouth wide. The teeth are brown with coffee.', 'Ele abre bem a boca. Os dentes estão marrons de café.'),
  still: x('The dust stops. The tiles stay bent.', 'O pó para de cair. Os azulejos continuam tortos.'),
  capBrush: x('bristles, and nothing falling', 'cerdas, e nada caindo'),
}

export const ABOUT: Text[] = [
  x('A pale blue toothbrush made of ordinary plastic. Its own name is stencilled along the side with a letter missing, and nobody knows whether that was a mistake.', 'Uma escova de dentes azul-clara, de plástico comum. O nome vem estampado de lado com uma letra a menos, e não se sabe se foi erro.'),
  x('Whatever is dead or was never alive stops existing where the bristles pass. There is no cut and nothing left over. People who brushed with it swear by how clean their teeth were afterwards.', 'O que está morto ou nunca viveu deixa de existir por onde as cerdas passam. A matéria some sem corte e sem resto. Quem já usou garante que nunca teve dentes tão limpos.'),
  x('It was found on a thief in St. Petersburg, who used it on safes. He said he had simply come across it one day.', 'Foi achada com um ladrão em São Petersburgo, que a usava em cofres. Ele disse que topou com ela um dia, e só.'),
]
export const CONTAIN: Text[] = [
  x('It lives in the private bathroom of one of the doctors, in the staff quarters of Site-19.', 'Fica no banheiro particular de um dos doutores, no alojamento do Site-19.'),
  x('Somebody has to brush with it at least once every 24 hours. If a day goes by, it gives off a radiation that slowly bends everything within 60 centimetres and then turns it to fine dust. What that does to living things was never studied.', 'Alguém precisa escovar os dentes com ela ao menos uma vez a cada 24 horas. Se passar um dia, ela solta uma radiação que aos poucos entorta tudo num raio de 60 centímetros e depois desfaz em pó fino. O efeito disso em seres vivos não foi estudado.'),
]
export const WARN = x('The original mentions a suicide.', 'O original menciona um suicídio.')
export const OURS = x('SCPVerse made up the warped door, the doctor and his voice, the shaving, the glasses, the wig, the cabinet with its safe of sweets, the plant, the plaster and the repair slip. The file says dead or inorganic matter; that hair and teeth count as part of a living body, and fillings do not, is our reading. That brushing again stops the radiation is our reading too.', 'São do SCPVerse a porta empenada, o doutor e a voz dele, a barba, os óculos, a peruca, o armário com o cofre de doces, a planta, o gesso e o pedido de conserto. A ficha fala em matéria morta ou inorgânica; que cabelo e dente contam como parte de um corpo vivo, e obturação não, é leitura nossa. Que escovar de novo faz a radiação parar também é leitura nossa.')
