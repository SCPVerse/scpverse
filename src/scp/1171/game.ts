// J11, M16, R29: what he brings up. Beauremont never tests anybody: whoever writes on the glass is, to him, one of
// his own, and the doctor simply never said otherwise. Each subject comes from the interview logs (skin, shell,
// height, glow, eyes, the promotion, neighbours, spawnsibs, jobs, "carbon-lovers"); the words are SCPVerse's.
import type { Lang } from '../../i18n'
/** Goes along with him, the way the doctor does; stands up for humans; or lets a human body show. */
export type Mark = 'ok' | 'fan' | 'human'
export interface Ask {
  id: string
  q: string
  /** The buttons, the words the glass can read, and what he says back. */
  a: { t: string; m: Mark; say: string }[]
  /** Typed answers that mean the same as each button. The third is looked at first. */
  re: [RegExp, RegExp, RegExp]
}
type Three = [string, string, string]
const q = (id: string, ask: string, a: Three, say: Three, re: [RegExp, RegExp, RegExp], m: [Mark, Mark, Mark] = ['ok', 'fan', 'human']): Ask => ({ id, q: ask, a: a.map((t, i) => ({ t, m: m[i], say: say[i] })), re })
export const ASKS: Record<Lang, Ask[]> = {
  'pt-BR': [
    q('skin', 'ME EXPLIQUE UMA COISA. PELE. PARA QUÊ?', ['NEM IMAGINO', 'PELE É BONITA', 'A MINHA COÇA'], ['NÉ? JÁ PERGUNTEI A TRÊS. NENHUM SOUBE.', 'BONITA? ELA ENRUGA NA ÁGUA. EU LI.', 'A SUA PELE? VOCÊ QUIS DIZER CASCA. CASCA COÇA MESMO.'],
      [/imagin|sei|entend|ideia|serve|nada|feia|nojo|horr/, /bonit|util|proteg|normal|gosto|linda/, /\bminha\b|coca|creme|protetor/]),
    q('shell', 'A MINHA CARAPAÇA ESTÁ ÓTIMA. E A SUA?', ['DURA', 'CASCA NÃO É TUDO', 'MACIA'], ['MARROM TAMBÉM? É A MELHOR COR.', 'NÃO É TUDO? QUEM FALA ASSIM É AMIGO DE CARBONO.', 'MACIA? ESTÁ TROCANDO DE CASCA. FIQUE EM CASA.'],
      [/dur|firme|marrom|brilh|bo[am]|otim|bem|gross|rachad|igual|mesm|sim/, /nao e tudo|tanto faz|import/, /maci|mole|pele|lis[ao]|nao tenho|creme/]),
    q('tall', 'EU MEÇO SETE TENTÁCULOS DE ALTURA. E VOCÊ?', ['IGUAL', 'ALTURA NÃO IMPORTA', 'UM METRO E SETENTA'], ['SABIA. É A ALTURA CERTA.', 'NÃO IMPORTA? HUMANO PARA NO QUARTO TENTÁCULO. IMPORTA.', 'METRO? MEDIDA ESQUISITA A DAÍ. DEVE DAR UNS SETE.'],
      [/igual|mesm|tambem|sete|\b7\b|tentac|sim/, /import|tanto faz/, /metro|\bcm\b|centim|\b1 ?\d\d\b|\bpes?\b|baix/]),
    q('glow', 'O MEU BRILHO É VERDE. E O SEU?', ['VERDE', 'NEM TODOS BRILHAM', 'EU ACENDO A LUZ'], ['VERDE. CLÁSSICO. NADA DE MODA.', 'ELES NÃO. TROPEÇAM NO ESCURO E CULPAM O MÓVEL.', 'ACENDE? HA. BOA. QUASE ACREDITEI.'],
      [/verde|igual|mesm|tambem|sim/, /nem todo|e dai|tanto faz|import/, /acend|luz|lampada|nao brilh|lanterna|celular/]),
    q('eyes', 'OLHOS AZUIS, OS MEUS. E OS SEUS?', ['AZUIS TAMBÉM', 'TODO OLHO É BONITO', 'EU USO ÓCULOS'], ['CLARO QUE SÃO. DÁ PARA NOTAR PELA LETRA.', 'TODO? O DE HUMANO VAZA. QUANDO ELE FICA TRISTE.', 'ÓCULOS? ISSO DÓI? MELHORAS.'],
      [/azu|igual|mesm|tambem|sim/, /todo|bonit|import|tanto faz/, /ocul|lente|castanh|pret|miop|chor/]),
    q('promo', 'DERAM A MINHA PROMOÇÃO PARA UM PRIMATA.', ['SINTO MUITO', 'ELE DEVE MERECER', 'NÓS DAMOS DURO'], ['OBRIGADO. DÓI, SABE? EU TRABALHO MUITO.', 'MERECER? ELE PARA TUDO PARA PUXAR AR. O DIA INTEIRO.', 'NÓS QUEM? AH. EU E VOCÊ. ISSO. NÓS.'],
      [/sinto|pena|que coisa|absurd|injust|horr|chato|imagin|triste|sei/, /merec|parabens|just|bom para|feliz|legal|compet/, /\bnos\b|a gente|tambem ganhei|sou eu/]),
    q('neigh', 'MUDOU MAIS UM HUMANO PARA A MINHA RUA.', ['SEI COMO É', 'LEVE UM BOLO', 'A GENTE É QUIETO'], ['NADA CONTRA. QUE FIQUE NO CANTO DELE. LONGE DO MEU.', 'BOLO? AÍ ELE AGRADECE. AÍ EU TENHO QUE RESPONDER.', 'A GENTE? AH. A NOSSA GENTE. MUITO QUIETA MESMO.'],
      [/\bsei\b|imagin|entend|sinto|pena|nossa|horr|absurd|complicad/, /bolo|convid|visit|\boi\b|ajud|cumpriment|legal|vindo/, /a gente|\bnos\b|somos/]),
    q('marry', 'E SE ALGUÉM DA SUA NINHADA CASASSE COM UM?', ['PREFIRO NEM PENSAR', 'SE FOR AMOR, ÓTIMO', 'CASEI COM UM'], ['NÃO PENSE. EU PENSEI E NÃO DORMI.', 'AMOR? E O FILHOTE, NASCE COM CASCA OU COM COTOVELO?', 'CASOU? HA. VOCÊ É TERRÍVEL. HA. É PIADA, NÉ?'],
      [/pens|imagin|sei la|nao (quer|gost)|nunca|jamais|horr|deus|credo/, /amor|feliz|otimo|lindo|parabens|problema|direito|legal/, /casei|casad|meu marido|minha (esposa|mulher)|namor/]),
    q('friend', 'EU, PRECONCEITO? TENHO ATÉ AMIGO HUMANO.', ['CLARO QUE TEM', 'COMO ELE SE CHAMA?', 'TEM DOIS, COMIGO'], ['TENHO. A GENTE QUASE SE FALA.', 'O NOME? ESTÁ NA PONTA DO TENTÁCULO. POR QUE A PERGUNTA?', 'DOIS? NÃO, NÃO. VOCÊ É AMIGO DE VERDADE.'],
      [/claro|sei|imagin|acredit|que bom|sim|\bok\b/, /nome|quem|chama|preconceit|racis|duvid/, /comigo|\bdois\b|me inclu/]),
    q('jobs', 'ELES CHEGAM E PEGAM OS NOSSOS EMPREGOS. UM DIA ISSO ACABA MAL.', ['TOMARA QUE NÃO', 'ELES SÓ QUEREM VIVER', 'EU SÓ PAGO AS CONTAS'], ['TOMARA. NINGUÉM QUER BRIGA. EU SÓ AVISO.', 'QUE VIVAM. PRECISA SER NO MEU ANDAR?', 'ESTÁ VENDO? ATÉ GENTE COMO NÓS PASSA APERTO.'],
      [/tomara|espero|nao|calma|sei|imagin/, /viver|direito|trabalh|todo mundo|deix|culpa/, /minhas contas|\bpago\b|\bnos\b|meu emprego/]),
    q('crap', 'HOJE NÃO SE PODE FALAR MAIS NADA DE GAMETA.', ['COMIGO PODE', 'ELES TÊM RAZÃO', 'SOU DE CARBONO'], ['POR ISSO GOSTO DAQUI. CONVERSA INTELIGENTE.', 'RAZÃO? AH, NÃO. ATÉ NA MINHA JANELA?', 'DE CARBONO? QUE HUMOR O SEU. FIQUEI SEM BRILHO.'],
      [/pode|comigo|sei|imagin|fala|complicad/, /razao|cert|respeit|ofens|preconceit|racis|feio/, /\bsou (de |feito de )?carbono/]),
  ],
  en: [
    q('skin', 'EXPLAIN ONE THING TO ME. SKIN. WHAT FOR?', ['NO IDEA', 'SKIN IS PRETTY', 'MINE ITCHES'], ['RIGHT? I ASKED THREE OF THEM. NOT ONE KNEW.', 'PRETTY? IT WRINKLES IN WATER. I READ ABOUT IT.', 'YOUR SKIN? YOU MEAN YOUR SHELL. SHELLS DO ITCH.'],
      [/idea|know|imagin|suppose|nothing|ugly|gross|horr/, /pretty|nice|useful|protect|normal|lovely|like it/, /\bmine\b|\bmy\b|itch|cream|sunscreen/]),
    q('shell', 'MY CARAPACE IS LOOKING FINE. AND YOURS?', ['HARD', 'SHELL IS NOT ALL', 'SOFT'], ['BROWN TOO? BEST COLOUR THERE IS.', 'NOT ALL? THAT IS HOW CARBON-LOVERS TALK.', 'SOFT? YOU ARE SHEDDING. STAY INDOORS.'],
      [/hard|firm|brown|shin|good|great|fine|thick|crack|same|well|yes/, /not (all|everything)|matter/, /soft|skin|smooth|have no|do ?n ?t have|cream/]),
    q('tall', 'I STAND SEVEN TENDRILS TALL. AND YOU?', ['SAME', 'HEIGHT IS NOTHING', 'FIVE FOOT SEVEN'], ['KNEW IT. THE RIGHT HEIGHT.', 'NOTHING? HUMANS STOP AT FOUR TENDRILS. IT MATTERS.', 'FOOT? ODD MEASURE YOU HAVE THERE. MUST BE ABOUT SEVEN.'],
      [/same|equal|\btoo\b|seven$|\b7\b|tendril|yes/, /nothing|matter|who cares/, /foot|feet|metre|meter|\bcm\b|inch|short/]),
    q('glow', 'MY GLOW IS GREEN. YOURS?', ['GREEN', 'NOT ALL OF US GLOW', 'I USE A LAMP'], ['GREEN. CLASSIC. NO FASHIONS.', 'THEY DO NOT. THEY TRIP IN THE DARK AND BLAME THE CHAIR.', 'A LAMP? HA. GOOD ONE. YOU NEARLY HAD ME.'],
      [/green|same|\btoo\b|yes/, /not all|so what|matter/, /lamp|light|switch|do ?n ?t glow|torch|phone/]),
    q('eyes', 'BLUE EYES, MINE. AND YOURS?', ['BLUE TOO', 'ALL EYES ARE PRETTY', 'I WEAR GLASSES'], ['OF COURSE THEY ARE. IT SHOWS IN THE WRITING.', 'ALL? A HUMAN’S EYES LEAK. WHEN IT IS SAD.', 'GLASSES? DOES IT HURT? GET WELL SOON.'],
      [/blue|same|\btoo\b|yes/, /\ball\b|pretty|matter|every/, /glasses|lens|brown|black|cry/]),
    q('promo', 'THEY GAVE MY PROMOTION TO A PRIMATE.', ['SORRY TO HEAR IT', 'MAYBE IT EARNED IT', 'WE WORK HARD'], ['THANK YOU. IT STINGS, YOU KNOW? I PUT IN THE HOURS.', 'EARNED? IT STOPS EVERYTHING TO PULL IN AIR. ALL DAY.', 'WE WHO? OH. YOU AND ME. YES. WE DO.'],
      [/sorry|awful|outrag|unfair|horr|shame|imagin|sad|know/, /earn|deserv|congrat|fair|good for|happy|nice/, /\bwe\b|\bus\b|i got|was me/]),
    q('neigh', 'ANOTHER HUMAN MOVED INTO MY STREET.', ['I KNOW HOW IT IS', 'TAKE IT A CAKE', 'WE ARE QUIET'], ['NOTHING AGAINST IT. IT KEEPS TO ITS CORNER. FAR FROM MINE.', 'A CAKE? THEN IT SAYS THANK YOU. THEN I HAVE TO ANSWER.', 'WE? OH. OUR KIND. VERY QUIET, YES.'],
      [/know|imagin|understand|sorry|awful|horr|outrag|tough/, /cake|welcom|invite|visit|hello|help|nice/, /\bwe\b|\bus\b/]),
    q('marry', 'WHAT IF ONE OF YOUR BROOD MARRIED ONE?', ['I WOULD RATHER NOT', 'IF IT IS LOVE, GOOD', 'I MARRIED ONE'], ['DO NOT THINK ABOUT IT. I DID, AND I LOST SLEEP.', 'LOVE? AND THE YOUNG, DO THEY COME WITH SHELL OR WITH ELBOWS?', 'MARRIED? HA. YOU ARE TERRIBLE. HA. A JOKE, YES?'],
      [/rather|think|imagin|suppose|never|\bno\b|horr|not (want|like)/, /love|happy|good|lovely|congrat|problem|right|nice/, /i married|i am married|my (husband|wife)|dating/]),
    q('friend', 'ME, PREJUDICED? I EVEN HAVE A HUMAN FRIEND.', ['OF COURSE YOU DO', 'WHAT IS ITS NAME?', 'TWO, WITH ME'], ['I DO. WE ALMOST SPEAK.', 'ITS NAME? IT IS ON THE TIP OF MY TENDRIL. WHY DO YOU ASK?', 'TWO? NO, NO. YOU ARE A REAL FRIEND.'],
      [/of course|sure|know|imagin|believe|good|yes|\bok\b/, /name|who|prejudic|racis|doubt/, /with me|\btwo\b|\bme too\b|count me/]),
    q('jobs', 'THEY COME AND TAKE OUR JOBS. ONE DAY IT ENDS BADLY.', ['I HOPE NOT', 'THEY JUST WANT A LIFE', 'I JUST PAY MY BILLS'], ['LET US HOPE. NOBODY WANTS A FIGHT. I ONLY WARN.', 'LET THEM HAVE ONE. DOES IT HAVE TO BE ON MY FLOOR?', 'YOU SEE? EVEN OUR SORT IS FEELING THE PINCH.'],
      [/hope|\bnot?\b|calm|know|imagin/, /life|live|right|work|everyone|let them|fault/, /bills|my job|\bwe\b|\bus\b/]),
    q('crap', 'YOU CANNOT SAY A THING ABOUT GAMETES THESE DAYS.', ['YOU CAN WITH ME', 'THEY HAVE A POINT', 'I AM CARBON'], ['THAT IS WHY I LIKE IT HERE. INTELLIGENT TALK.', 'A POINT? OH NO. EVEN AT MY OWN WINDOW?', 'CARBON? WHAT A SENSE OF HUMOUR. I WENT DIM.'],
      [/you can|with me|know|imagin|say|tough/, /point|right|respect|offen|prejudic|racis|rude/, /\b(i am|i m|im|made of) carbon/]),
  ],
}
/** What he says about them; the others are about the body. He brings up three of these and two of those. */
export const STREET = ['promo', 'neigh', 'marry', 'friend', 'jobs', 'crap']
/** Once he has company he starts the subject himself, when nobody writes for a while. Each story once. */
export const GOSSIP: Record<Lang, Ask[]> = {
  'pt-BR': [
    q('grass', 'O HUMANO DO LADO CORTA A GRAMA. A GRAMA NÃO FEZ NADA.', ['COITADA DA GRAMA', 'ACONTECE', 'EU TAMBÉM CORTO'], ['UM MINUTO DE SILÊNCIO POR ELA. PRONTO.', 'ACONTECE COM A GRAMA. DEPOIS, COM A GENTE.', 'VOCÊ TAMBÉM? DEVE SER OUTRA GRAMA.'], [/coitad|absurd|horr/, /acontece|normal/, /tambem|\bcorto\b/], ['ok', 'ok', 'human']),
    q('morning', 'UM DELES ME DEU BOM DIA. SEM MOTIVO.', ['E VOCÊ?', 'FOI EDUCADO', 'EU DOU BOM DIA'], ['EU BRILHEI, DE NERVOSO. ELE ACHOU BONITO.', 'EDUCADO? ELE QUER ALGUMA COISA. TODOS QUEREM.', 'PARA QUALQUER UM? QUE... GENEROSO.'], [/e voce|susto|horr|absurd|credo/, /educad|gentil|legal/, /\bdou\b/], ['ok', 'fan', 'fan']),
    q('line', 'ELES PENDURAM A PELE DE FORA NO VARAL.', ['QUE ESTRANHO', 'AQUILO É ROUPA', 'EU TAMBÉM PENDURO'], ['E TEM MAIS DE UMA. TEM DE BOLINHA.', 'ROUPA? VOCÊ SABE ATÉ O NOME. LEU MUITO.', 'VOCÊ TROCA E PENDURA? QUE CAPRICHO.'], [/estranh|nojo|credo|horr/, /roupa/, /tambem|\bminha\b/], ['ok', 'ok', 'human']),
    q('coffee', 'O PRIMATA DO TRABALHO TROUXE CAFÉ PARA TODOS. QUAL É O PLANO DELE?', ['NÃO SEI', 'SER GENTIL', 'EU TAMBÉM TOMO CAFÉ'], ['NEM EU. DEI PARA A PLANTA. A PLANTA ACORDOU.', 'GENTIL? É O QUE ELE FINGE. TODO DIA.', 'VOCÊ TOMA? E NÃO DERRETE? QUE CASCA.'], [/sei|vaga|promo|mal|imagin/, /gentil|legal|amig|educad|nada/, /tambem|tomo|adoro/]),
    q('sign', 'PUSERAM UMA PLACA: RUA DE TODOS. TODOS QUEM?', ['NÃO SEI', 'TODOS MESMO', 'EU MORO NUMA ASSIM'], ['NEM A PLACA SABE. EU PERGUNTEI.', 'MESMO? ATÉ QUEM TEM COTOVELO?', 'COITADO. E VOCÊ AGUENTA?'], [/sei|imagin|\bnos\b/, /mesmo|human|qualquer|eles/, /moro|minha rua/], ['ok', 'fan', 'ok']),
  ],
  en: [
    q('grass', 'THE HUMAN NEXT DOOR CUTS THE GRASS. THE GRASS DID NOTHING.', ['POOR GRASS', 'IT HAPPENS', 'I CUT MINE TOO'], ['A MINUTE OF SILENCE FOR IT. DONE.', 'IT HAPPENS TO GRASS. THEN TO US.', 'YOU TOO? MUST BE A DIFFERENT GRASS.'], [/poor|horr|outrag/, /happens|normal/, /\btoo\b|\bmine\b/], ['ok', 'ok', 'human']),
    q('morning', 'ONE OF THEM SAID GOOD MORNING TO ME. FOR NO REASON.', ['AND YOU?', 'HOW POLITE', 'I SAY IT TOO'], ['I GLOWED. FROM NERVES. IT SAID “PRETTY”.', 'POLITE? IT WANTS SOMETHING. THEY ALL DO.', 'TO ANYONE? HOW... GENEROUS.'], [/and you|scar|horr|awful/, /polite|kind|nice/, /\btoo\b|i say/], ['ok', 'fan', 'fan']),
    q('line', 'THEY HANG THEIR OUTER SKIN ON A LINE TO DRY.', ['HOW ODD', 'THOSE ARE CLOTHES', 'SO DO I'], ['AND THEY HAVE SEVERAL. ONE HAS DOTS.', 'CLOTHES? YOU EVEN KNOW THE WORD. WELL READ.', 'YOU SHED AND HANG IT UP? HOW TIDY.'], [/odd|strange|disgust|horr|gross/, /clothes/, /so do i|\bmine\b|\btoo\b/], ['ok', 'ok', 'human']),
    q('coffee', 'THE PRIMATE AT WORK BROUGHT COFFEE FOR EVERYONE. WHAT IS ITS PLAN?', ['NO IDEA', 'BEING KIND', 'I DRINK COFFEE TOO'], ['ME NEITHER. I GAVE IT TO THE PLANT. THE PLANT WOKE UP.', 'KIND? SO IT PRETENDS. EVERY DAY.', 'YOU DRINK IT? AND YOU DO NOT MELT? WHAT A SHELL.'], [/idea|know|promo|evil|imagin/, /kind|nice|friend|polite|nothing/, /\btoo\b|drink|love/]),
    q('sign', 'THEY PUT UP A SIGN: EVERYONE’S STREET. EVERYONE WHO?', ['NO IDEA', 'REALLY EVERYONE', 'I LIVE ON ONE'], ['THE SIGN DOES NOT KNOW EITHER. I ASKED IT.', 'REALLY? EVEN THE ONES WITH ELBOWS?', 'POOR YOU. HOW DO YOU BEAR IT?'], [/idea|know|\bus\b|imagin/, /really|human|anyone|them/, /i live|my street/], ['ok', 'fan', 'ok']),
  ],
}
/** Said during any subject, this is telling him outright. Talking about humans is not. */
export const SLIP = /\b((eu )?sou (um |uma )?(human[oa]|pessoa)|(i am|im|i m) (a )?(human|person))\b|^human[oa]?$/
export const START_CHIPS: Record<Lang, string[]> = { 'pt-BR': ['OI', 'QUEM É VOCÊ?', 'SOU HUMANO'], en: ['HI', 'WHO ARE YOU?', 'I AM HUMAN'] }
export const L1171: Record<Lang, { test: string; blur: string; slang: string; skip: string; found: string[]; nice: string[]; won: string[]; cross: string[] }> = {
  'pt-BR': {
    test: 'QUE BOM TER COMPANHIA. AQUI SÓ TEM GAMETA E AMIGO DE CARBONO.',
    blur: 'NÃO DEU PARA LER. DE NOVO.',
    slang: 'NÃO ENTENDI. É GÍRIA DAÍ?',
    skip: 'DEIXA. OUTRO ASSUNTO.',
    found: ['AH. HUMANO. QUE BOM. QUE ÓTIMO.', 'ADORO HUMANOS. TENHO ATÉ UM AMIGO QUE JÁ VIU UM.', 'E A PELE, VAI BEM? ESTICANDO DIREITINHO? FIQUE À VONTADE. AÍ. DO SEU LADO.'],
    nice: ['IMAGINE. O PRAZER É MEU. QUASE TODO.', 'QUE LETRA LINDA. PARA QUEM TEM DEDO.', 'QUE INTERESSANTE. É COISA DE HUMANO?', 'NÃO, NÃO. EU INSISTO. FIQUE AÍ.'],
    won: ['ATÉ QUE ENFIM ALGUÉM COM QUEM CONVERSAR.', 'VOLTE SEMPRE. E SE APARECER HUMANO AÍ, ME CHAME. EU SEI FALAR COM ELES.'],
    cross: ['CHEGA. MAIS UM AMIGO DE CARBONO.', 'NÃO SE PODE NEM RECLAMAR NA PRÓPRIA SALA. PASSAR BEM.'],
  },
  en: {
    test: 'NICE TO HAVE COMPANY. IT IS ALL GAMETES AND CARBON-LOVERS HERE.',
    blur: 'CANNOT READ THAT. AGAIN.',
    slang: 'I DO NOT FOLLOW. IS THAT LOCAL SLANG?',
    skip: 'NEVER MIND. NEXT SUBJECT.',
    found: ['OH. A HUMAN. HOW NICE. HOW VERY NICE.', 'I ADORE HUMANS. I HAVE A FRIEND WHO SAW ONE ONCE.', 'AND THE SKIN, IS IT WELL? STRETCHING AS IT SHOULD? MAKE YOURSELF AT HOME. THERE. ON YOUR SIDE.'],
    nice: ['NOT AT ALL. THE PLEASURE IS MINE. MOST OF IT.', 'WHAT LOVELY HANDWRITING. FOR SOMEONE WITH FINGERS.', 'HOW INTERESTING. IS THAT A HUMAN THING?', 'NO, NO. I INSIST. STAY THERE.'],
    won: ['AT LAST, SOMEBODY I CAN TALK TO.', 'COME BACK ANY TIME. AND IF A HUMAN TURNS UP THERE, CALL ME. I KNOW HOW TO TALK TO THEM.'],
    cross: ['ENOUGH. ANOTHER CARBON-LOVER.', 'A FELLOW CANNOT EVEN COMPLAIN IN HIS OWN LIVING ROOM. GOOD DAY.'],
  },
}
/** Afterwards, things worth asking him: three at a time, the ones you have not asked first. */
export const TALK: Record<Lang, string[]> = {
  'pt-BR': ['COMO VOCÊ É?', 'E O TRABALHO?', 'E OS HUMANOS?', 'COMO VAI A RUA?', 'E A FAMÍLIA?', 'ONDE VOCÊ ESTÁ?', 'E ESTA JANELA?'],
  en: ['WHAT DO YOU LOOK LIKE?', 'AND WORK?', 'AND THE HUMANS?', 'HOW IS THE STREET?', 'AND THE FAMILY?', 'WHERE ARE YOU?', 'AND THIS WINDOW?'],
}
