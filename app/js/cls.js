// Famille d'un champion dans un rôle, déduite des objets qu'on lui achète vraiment : elle choisit les conseils d'achat.
const T = {
  mage: [4645, 6655, 4646, 2503, 3100, 3118, 3152, 6657, 4633, 3115, 3137, 3116, 3089, 3157, 3135, 6653, 4628, 3040, 3146, 2522, 2510, 4629, 3102, 8010, 3041],
  tir: [3031, 3085, 6675, 2523, 3094, 3046, 3032, 6672, 3124, 3302, 3091, 3087, 3153, 3036, 3033, 6673, 3508, 3072, 2512, 3139],
  assassin: [6699, 6694, 6696, 6698, 3179, 2520, 6697, 3142, 6676, 3814, 6695, 6701, 3042],
  combattant: [6333, 3053, 3071, 3156, 3078, 3161, 6631, 2517, 3748, 6692, 3074, 3073, 6610, 6609, 3181, 2501, 3153],
  tank: [3742, 3065, 3075, 3143, 3110, 2504, 4401, 6665, 3068, 3084, 2502, 2525, 6662, 6664, 3083, 3026, 8020, 3121],
  soutien: [2524, 3107, 6617, 3050, 4005, 2065, 6621, 3504, 6620, 6616, 2530, 3222, 3190, 3109, 3002],
};
export const NOMS = { mage: 'mage', tir: 'tireur', assassin: 'assassin', combattant: 'combattant', tank: 'tank', soutien: 'soutien' };
export function classOf(m) {
  const s = Object.fromEntries(Object.keys(T).map(k => [k, 0])), put = (i, w) => { for (const k in T) if (T[k].includes(i)) s[k] += w; };
  m.core?.[0].forEach((i, n) => put(i, 3 - n * .5)); m.late.forEach(l => l && l[0].forEach(i => put(i, .8)));
  return Object.keys(s).sort((a, b) => s[b] - s[a])[0];
}
