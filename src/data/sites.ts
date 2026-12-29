// Sites on the monitor. The SCP Wiki gives no coordinates: every lat/lon here is
// chosen by SCPVerse. `wiki` is the location as the wiki's facility list words it
// (in-universe), or null when the wiki keeps it undisclosed.
import type { Lang } from '../i18n'

type Text = Record<Lang, string>

export interface Site {
  id: string
  name: Text
  /** main: the SCP Wiki's own Sites · lus: the Lusophone Foundation (S23) */
  group: 'main' | 'lus'
  lat: number
  lon: number
  wiki: Text | null
  /** What the facility does, summed up from the Lusophone branch's list. */
  about?: Text
  /** What people outside think it is. */
  front?: Text
  /** Route of its cutaway drawing. */
  plan?: string
  /** Gallery id of the insignia (src/data/insignias.ts). The Sites of the main wiki: `site-` and the number, unless it is written. */
  insignia?: string
  /** Second position: the marker blinks between the two (only Site-PT1). */
  alt?: [number, number]
}

const same = (s: string): Text => ({ en: s, 'pt-BR': s })
// The Portuguese names are the branch's. The English ones follow its insignia files (Site-PT1.svg, Area-PT2.svg).
const lus = (n: number, lat: number, lon: number, wiki: Text, about: Text, extra: Partial<Site> = {}): Site => ({
  id: `pt${n}`,
  name: { en: `Site-PT${n}`, 'pt-BR': `Sítio PT${n}` },
  group: 'lus',
  insignia: `site-pt${n}`,
  lat,
  lon,
  wiki,
  about,
  ...extra,
})
const area = (n: number): Partial<Site> => ({ id: `apt${n}`, name: { en: `Area-PT${n}`, 'pt-BR': `Área PT${n}` }, insignia: `area-pt${n}` })

// S22: facility entries of the main wiki, read again on 24/12/2026 and summed up in our own words.
const main = (id: string, n: string, lat: number, lon: number, wiki: Text | null, front: Text | null, about: Text, extra: Partial<Site> = {}): Site => ({ id, name: same(n), group: 'main', insignia: n.toLowerCase(), lat, lon, wiki, about, ...(front ? { front } : {}), ...extra })
const x = (en: string, pt: string): Text => ({ en, 'pt-BR': pt })
export const MAIN_PAGE = 'https://scp-wiki.wikidot.com/secure-facilities-locations'

export const LUS_PAGE = 'https://scp-pt-br.wikidot.com/instalacoes-seguras'

export const sites: Site[] = [
  main('s19', 'Site-19', 39.2, -97.4, null, null, x('The largest one. Hundreds of Safe and Euclid anomalies in one place, and staff known for treating the low-risk ones casually.', 'O maior de todos. Centenas de anomalias Safe e Euclid no mesmo lugar, e uma equipe conhecida por relaxar com as de baixo risco.')),
  main('s11', 'Site-11', 42.73, -84.55, x('Lansing, Michigan', 'Lansing, Michigan'), x('part of the city, with homes, shops and factories', 'um pedaço da cidade, com casas, lojas e fábricas'), x('People really do live, shop and work there, above a large underground base. Everybody in it is tracked, so the Foundation sends there staff who need protection.', 'Tem gente morando, comprando e trabalhando ali de verdade, em cima de uma grande base subterrânea. Todo mundo ali é rastreado, e por isso a Fundação manda para lá funcionários que precisam de proteção.')),
  main('s07', 'Site-7', 63.9, -162.2, x('Norton Sound, Alaska', 'Norton Sound, Alasca'), x('nine oil rigs', 'nove plataformas de petróleo'), x('Home of RAISA, the archives: almost 400 people looking after the files, the servers and the global surveillance.', 'Casa da RAISA, os arquivos: quase 400 pessoas cuidando das fichas, dos servidores e da vigilância do mundo.')),
  main('s063', 'Site-06-3', 48.7, 6.18, x('Lorraine, France', 'Lorena, França'), null, x('For low-risk people, some of them former Foundation staff. It is the third Site-06: the ones in the USA and Germany were demolished.', 'Para pessoas de baixo risco, algumas delas ex-funcionárias da Fundação. É o terceiro Site-06: os dos Estados Unidos e da Alemanha foram demolidos.'), { insignia: 'site-06' }),
  main('s12', 'Site-12', 50.4, -3.84, x('Under Avon Dam, Devon, England', 'Embaixo da barragem de Avon, Devon, Inglaterra'), x('a dam in a national park', 'uma barragem num parque nacional'), x('The biggest library of anomalous history the Foundation has. The Department of History lives there.', 'A maior biblioteca de história anômala da Fundação. O Departamento de História mora lá.')),
  main('s15', 'Site-15', 37.35, -121.96, x('Santa Clara Valley, California', 'Vale de Santa Clara, Califórnia'), x('one more Silicon Valley company', 'mais uma empresa do Vale do Silício'), x('Electronic and computer anomalies, isolated from every signal. SCP-079 is there.', 'Anomalias eletrônicas e de computador, isoladas de qualquer sinal. O SCP-079 está lá.')),
  main('s28', 'Site-28', 40.72, -74.0, x('SoHo, New York', 'SoHo, Nova York'), x('an old apartment building with shops on the ground floor', 'um prédio antigo de apartamentos, com lojas no térreo'), x('Anomalous art. It also watches the Backdoor Soho, a free port outside our dimension, and houses the City Slickers task force.', 'Arte anômala. Também vigia o Backdoor Soho, um porto livre fora da nossa dimensão, e abriga a força-tarefa City Slickers.')),
  main('s36', 'Site-36', 24.2, 72.0, x('Banaskantha, Gujarat, India', 'Banaskantha, Gujarat, Índia'), x('a military base', 'uma base militar'), x('Built around SCP-1135. Anomalies of faith, and the command of operations in India.', 'Construído em volta do SCP-1135. Anomalias de fé, e o comando das operações na Índia.')),
  main('s41', 'Site-41', 39.0, -105.6, x('Central Colorado', 'Centro do Colorado'), null, x('Headquarters of the Antimemetics Division, for what nobody can remember. The Site is often forgotten too, and its number was given to other places by mistake.', 'Sede da Divisão de Antimemética, para o que ninguém consegue lembrar. O Sítio também é esquecido com frequência, e já deram o número dele a outros lugares por engano.')),
  main('s43', 'Site-43', 43.22, -81.98, x('Under Ipperwash, Lake Huron, Ontario', 'Embaixo de Ipperwash, lago Huron, Ontário'), x('a water company', 'uma companhia de água'), x('A kilometre below sea level. Its researchers are organised as in a university, and its refineries clean the strange waste that contained SCPs produce.', 'Um quilômetro abaixo do nível do mar. Os pesquisadores se organizam como numa universidade, e as refinarias limpam os resíduos estranhos que os SCPs contidos produzem.'), { plan: '/site/43' }),
  main('s44', 'Site-44', 51.6, 0.92, x('Foulness Island, Essex, England', 'Ilha Foulness, Essex, Inglaterra'), x('land of the Ministry of Defence', 'terreno do Ministério da Defesa'), x('Leads the operations in Britain. Headquarters of the Cryptozoology Division.', 'Coordena as operações na Grã-Bretanha. Sede da Divisão de Criptozoologia.')),
  main('s45o', 'Site-45', -20.6, 114.2, x('Off Western Australia', 'Na costa da Austrália Ocidental'), x('an oil rig', 'uma plataforma de petróleo'), x('Under the Indian Ocean, armed, far from everybody. The Deep Feeders leave from here. There is another Site-45, in Las Vegas.', 'Embaixo do oceano Índico, armado, longe de todo mundo. É de onde saem os Deep Feeders. Existe outro Site-45, em Las Vegas.')),
  main('s45v', 'Site-45', 36.27, -115.3, x('Las Vegas, Nevada', 'Las Vegas, Nevada'), x('an office building and a private clinic', 'um prédio de escritórios e uma clínica particular'), x('It was going to be temporary. Religion and mythology, in three connected buildings. Yes, the number is repeated: the other Site-45 is in Australia.', 'Era para ser provisório. Religião e mitologia, em três prédios ligados. Sim, o número é repetido: o outro Site-45 fica na Austrália.'), { insignia: 'site-45-ph' }),
  main('s50', 'Site-50', 35.68, 139.74, x('Under the National Diet, Tokyo, Japan', 'Embaixo do Parlamento, Tóquio, Japão'), x('the Japanese parliament', 'o parlamento japonês'), x('It belonged to the empire’s agency for anomalies; the Foundation took it over in 1946. More than fifty departments, and records on anomalies from all over Japan.', 'Era da agência imperial de anomalias; a Fundação assumiu em 1946. Mais de cinquenta departamentos e registros sobre anomalias do Japão inteiro.')),
  main('s64', 'Site-64', 45.57, -122.77, x('Forest Park, Portland, Oregon', 'Forest Park, Portland, Oregon'), x('maintenance stations of the city parks', 'postos de manutenção dos parques da cidade'), x('Half a kilometre underground: art and machines taken from groups in Oregon. It works with the FBI and with a wildlife shelter.', 'Meio quilômetro embaixo da terra: arte e máquinas apreendidas de grupos do Oregon. Trabalha com o FBI e com um abrigo de animais.')),
  main('s65', 'Site-65', 52.6, -106.7, x('Saskatchewan, Canada', 'Saskatchewan, Canadá'), x('a cement factory', 'uma fábrica de cimento'), x('Chosen for being isolated, on wide, flat prairie north of Saskatoon.', 'Escolhido por ser isolado, numa pradaria larga e plana ao norte de Saskatoon.')),
  main('s77', 'Site-77', 42.35, 13.4, x('L’Aquila, Italy', 'L’Aquila, Itália'), null, x('One of the biggest warehouses. Built in 1924 by the Italians, bombed in the war, destroyed by a breach, rebuilt by the Foundation in 1944.', 'Um dos maiores depósitos. Feito em 1924 pelos italianos, bombardeado na guerra, destruído por uma quebra de contenção e reconstruído pela Fundação em 1944.')),
  main('s80', 'Site-80', 58.72, 14.6, x('Tiveden, Sweden', 'Tiveden, Suécia'), x('a national park, with rangers and visitors', 'um parque nacional, com guardas e visitantes'), x('An archive of religious and mythological texts, founded in 1909 and almost all underground. Staff pose as rangers and as visitors, and other staff go there to spend their leave.', 'Um arquivo de textos religiosos e mitológicos, fundado em 1909 e quase todo embaixo da terra. Funcionários se passam por guardas e por visitantes, e outros vão lá para descansar nas folgas.')),
  main('s81', 'Site-81', 39.06, -86.45, x('Under Lake Monroe, Indiana', 'Embaixo do lago Monroe, Indiana'), x('the water treatment plant of Bloomington', 'a estação de tratamento de água de Bloomington'), x('The main base for anomalies of the American Midwest. The committee that decides the class of each SCP works here.', 'A base principal para as anomalias do Meio-Oeste americano. O comitê que decide a classe de cada SCP trabalha aqui.')),
  main('s84', 'Site-84', -23.9, 133.4, x('Near Alice Springs, Australia', 'Perto de Alice Springs, Austrália'), null, x('Anomalous animals, in the middle of the desert. Underground chambers copy milder climates.', 'Animais anômalos, no meio do deserto. Câmaras subterrâneas imitam climas mais amenos.')),
  main('s87', 'Site-87', 46.4, -91.9, x('Sloth’s Pit, Wisconsin', 'Sloth’s Pit, Wisconsin'), x('S & C Plastics', 'S & C Plastics, uma fábrica de plásticos'), x('It watches a town of 17,291 people where strange things never stop happening. The residents know that someone is watching.', 'Vigia uma cidade de 17.291 habitantes onde coisa estranha não para de acontecer. Os moradores sabem que tem alguém vigiando.')),
  main('s107', 'Site-107', 29.95, 30.9, x('West of Giza, Egypt', 'Oeste de Gizé, Egito'), null, x('Opened in July 2023 together with the Egyptian government, after too many reports in the region.', 'Aberto em julho de 2023 com o governo egípcio, depois de relatos demais na região.')),
  main('s120', 'Site-120', 50.81, 19.12, x('Częstochowa, Poland', 'Częstochowa, Polônia'), null, x('On top of SCP-5292. Magic and faith, and one of the few Sites that like to use the anomalous to contain the anomalous.', 'Em cima do SCP-5292. Magia e fé, e um dos poucos Sítios que gostam de usar o anômalo para conter o anômalo.')),
  main('s184', 'Site-184', 44.6, -63.5, x('Nova Scotia, Canada', 'Nova Escócia, Canadá'), x('a shipyard', 'um estaleiro'), x('The Foundation’s fleet in the North Atlantic. It does rescue and salvage at sea and contains aquatic anomalies. There is also a wing for anomalous art.', 'A frota da Fundação no Atlântico Norte. Faz resgate e salvatagem no mar e contém anomalias aquáticas. Também tem uma ala de arte anômala.')),
  main('s188', 'Site-188', -35.31, 149.12, x('Under Parliament House, Canberra, Australia', 'Embaixo do Parlamento, Camberra, Austrália'), x('the Australian parliament', 'o parlamento australiano'), x('A survey of the land chosen for the parliament found a spatial anomaly. After five weeks of talks with the government, the parliament and the Site were built at the same time.', 'O estudo do terreno escolhido para o parlamento achou uma anomalia espacial. Depois de cinco semanas de conversa com o governo, o parlamento e o Sítio foram construídos ao mesmo tempo.')),
  main('s228', 'Site-228', 47.2, 19.4, x('Hungary', 'Hungria'), null, x('One of the first in Hungary. For beings that think, human or not.', 'Um dos primeiros da Hungria. Para seres que pensam, humanos ou não.')),
  main('s666', 'Site-666', 35.95, -114.7, x('Las Vegas, Nevada', 'Las Vegas, Nevada'), x('a hotel and casino', 'um hotel com cassino'), x('It lies inside Undervegas, an anomalous area, and keeps the Las Vegas Strip anchored to our reality. Some anomalies have a job there.', 'Fica dentro de Undervegas, uma área anômala, e mantém a avenida dos cassinos presa à nossa realidade. Algumas anomalias trabalham lá.')),

  // S23: every facility on the Lusophone branch's list (LUS_PAGE), 10 Sites and 2 Areas.
  lus(1, -23.55, -46.63, { en: 'São Paulo, Brazil, or Lisbon, Portugal', 'pt-BR': 'São Paulo, Brasil, ou Lisboa, Portugal' }, {
    en: 'Headquarters of the Lusophone Foundation, in a space that may or may not lie between Brazil and Portugal. Its Council of Directors sits here.',
    'pt-BR': 'Matriz da Fundação Lusófona, num espaço que fica (ou não) entre o Brasil e Portugal. Abriga o Conselho Lusófono de Diretores.',
  }, { alt: [38.72, -9.14] }),
  lus(4, 38.57, -7.91, { en: 'Évora, Portugal', 'pt-BR': 'Évora, Portugal' }, {
    en: 'Paratechnology academic centre, in the oldest buildings the Lusophone Foundation owns. Keeps over 80 million archive items.',
    'pt-BR': 'Centro acadêmico de paratecnologia, no complexo mais antigo da Fundação Lusófona. Guarda mais de 80 milhões de itens de arquivo.',
  }),
  lus(5, -11.9, -55.5, { en: 'Mato Grosso, Brazil', 'pt-BR': 'Mato Grosso, Brasil' }, {
    en: 'Central logistics. Also stores low-risk Safe objects: anything that can sit in a container with little supervision.',
    'pt-BR': 'Central de logística. Também armazena objetos Safe de baixo risco: o que pode ficar num contêiner com pouca supervisão.',
  }),
  lus(7, -15.8, -47.9, { en: 'Federal District, Brazil', 'pt-BR': 'Distrito Federal, Brasil' }, {
    en: 'The largest archive of anomalous books and papers in Latin America, with over 90 million items.',
    'pt-BR': 'O maior arquivo bibliográfico anômalo da América Latina, com mais de 90 milhões de itens.',
  }),
  lus(10, -3.1, -60.0, { en: 'Amazonas, Brazil', 'pt-BR': 'Amazonas, Brasil' }, {
    en: 'Biological research, with specialised habitats and zones for containing animals.',
    'pt-BR': 'Pesquisa biológica, com habitats especializados e zonas de contenção zoológica.',
  }),
  lus(13, -30.0, -51.2, { en: 'Rio Grande do Sul, Brazil', 'pt-BR': 'Rio Grande do Sul, Brasil' }, {
    en: 'Information technology. Electromagnetically isolated, to hold digital and electronic objects.',
    'pt-BR': 'Tecnologia da informação. Isolado eletromagneticamente para conter objetos digitais e eletrônicos.',
  }),
  lus(17, -16.0, -57.7, { en: 'Mato Grosso, Brazil', 'pt-BR': 'Mato Grosso, Brasil' }, {
    en: 'Hospital for staff and for low and medium risk anomalies with human-like minds, with rehabilitation as the goal.',
    'pt-BR': 'Hospital para funcionários e para anomalias de baixo e médio risco com mente parecida com a humana, com foco em reabilitar.',
  }),
  lus(19, -17.9, 36.9, { en: 'Zambezia, Mozambique', 'pt-BR': 'Zambézia, Moçambique' }, {
    en: 'Large military complex. Sealed in 1988 because of conflicts in the region, reopened in 2005.',
    'pt-BR': 'Complexo militar de grande escala. Selado em 1988 por conflitos na região, reativado em 2005.',
  }),
  lus(20, -12.97, -38.5, { en: 'Salvador, Bahia, Brazil', 'pt-BR': 'Salvador, Bahia, Brasil' }, {
    en: 'Archaeology and history. Restores and digitises artefacts, and runs its own dig zones.',
    'pt-BR': 'Arqueologia e história. Restaura e digitaliza artefatos e cuida das próprias zonas de escavação.',
  }),
  lus(33, -18.85, -41.95, { en: 'Governador Valadares, Minas Gerais, Brazil', 'pt-BR': 'Governador Valadares, Minas Gerais, Brasil' }, {
    en: 'Nicknamed “Baluarte” (bulwark). Develops security paratechnology and is the safest facility of the Lusophone Foundation.',
    'pt-BR': 'Apelidado de “Baluarte”. Desenvolve paratecnologia de segurança e é a instalação mais segura da Fundação Lusófona.',
  }),
  lus(2, -2.4, -44.4, { en: 'Alcântara, Maranhão, Brazil', 'pt-BR': 'Alcântara, Maranhão, Brasil' }, {
    en: 'Air and space centre of over 600 km², close to the Equator. Launches rockets and satellites.',
    'pt-BR': 'Central aeronáutica e espacial de mais de 600 km², perto da Linha do Equador. Lança foguetes e satélites.',
  }, area(2)),
  lus(9, 22.19, 113.54, { en: 'Macau Peninsula', 'pt-BR': 'Península de Macau' }, {
    en: 'Forward base for maritime operations, split between the surface and underwater modules.',
    'pt-BR': 'Base avançada de operações marítimas, dividida entre a superfície e módulos subaquáticos.',
  }, area(9)),
]

/** Unnamed relay nodes: pure decoration of the sensor grid, placed by SCPVerse. */
export const relays: [number, number][] = [
  [-22.9, -43.2], [-34.6, -58.4], [4.7, -74.1], [19.4, -99.1], [51.5, -0.1], [40.4, -3.7],
  [59.3, 18.1], [55.8, 37.6], [30.0, 31.2], [-1.3, 36.8], [-26.2, 28.0], [6.5, 3.4],
  [25.2, 55.3], [28.6, 77.2], [13.7, 100.5], [1.35, 103.8], [39.9, 116.4], [35.7, 139.7],
  [37.6, 127.0], [-33.9, 151.2], [-37.8, 145.0], [-41.3, 174.8], [64.1, -21.9], [61.2, -149.9],
  [49.3, -123.1], [45.5, -73.6], [21.3, -157.9], [-12.0, -77.0], [-8.05, -34.9], [14.6, 121.0],
]
