// SCP-2950: seven people seen from behind. They are the ones who decide, so they answer with the head.
const HAIR = [
  'M57 74Q52 20 100 18Q148 20 143 74Q146 96 134 108H66Q54 96 57 74z', // short
  'M56 70Q52 18 100 16Q148 18 144 70Q152 120 146 164Q100 178 54 164Q48 120 56 70z', // long
  'M60 76Q50 60 58 44Q56 26 76 24Q88 8 106 16Q126 10 134 28Q150 36 144 56Q150 72 140 84Q142 104 126 106H74Q58 104 60 76z', // curls
  'M59 72Q56 24 100 22Q144 24 141 72Q142 92 132 102H68Q58 92 59 72zM82 20Q80 -8 102 -8Q124 -6 120 20Q100 30 82 20z', // bun
  'M60 66Q58 26 100 24Q142 26 140 66Q140 78 136 84Q100 74 64 84Q60 78 60 66z', // going bald
  'M56 72Q52 20 100 18Q148 20 144 72Q144 92 132 100H112Q122 146 108 184Q98 190 90 182Q98 140 88 100H68Q56 92 56 72z', // tail
  'M55 80Q48 20 100 16Q152 20 145 80Q150 124 130 132Q100 140 70 132Q50 124 55 80z', // bob
]
const EARS = 'M57 74q-9 -4 -8 8q1 14 11 16zM143 74q9 -4 8 8q-1 14 -11 16z'
const SKULL = 'M60 70Q58 24 100 22Q142 24 140 70Q140 106 122 118V150H78V118Q60 106 60 70z'
const COAT = ['#2d2a26', '#272b2c', '#302824', '#2a2c25', '#1f1d1b', '#22211d', '#1d1f21']
const one = (i: number) => {
  const coat = `M-6 300V214Q0 176 48 164Q76 156 80 140H120Q124 156 152 164Q200 176 206 214V300z`
  const head = `${SKULL}${EARS}`
  return `<div class="ch-p" data-w="${i}"><svg viewBox="-12 -14 224 300"><path class="ch-e" d="${coat}"/><path d="${coat}" fill="${COAT[i]}"/><g class="ch-h"><path class="ch-e" d="${head}"/><path class="ch-e" d="${HAIR[i]}"/><path d="${head}" fill="#3a2f27"/><path d="${HAIR[i]}" fill="${['#17130f', '#2a1c12', '#15110e', '#241711', '#2b2723', '#1a120d', '#120f0d'][i]}"/></g></svg></div>`
}
export const people = () => `<div class="ch-c" aria-hidden="true">${[0, 1, 2, 3, 4, 5, 6].map(one).join('')}<i class="ch-g"></i></div>`
